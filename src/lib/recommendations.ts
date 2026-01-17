// Recommendation engine with semantic similarity

import type { Paper, PaperWithScore } from './types';

// HuggingFace Inference API for embeddings
const HF_API_URL = 'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2';

export async function getEmbedding(text: string): Promise<number[]> {
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
        // Fallback: return mock embedding for development
        console.warn('No HuggingFace API key, using mock embeddings');
        return generateMockEmbedding(text);
    }

    try {
        const response = await fetch(HF_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ inputs: text }),
        });

        if (!response.ok) {
            throw new Error(`HuggingFace API error: ${response.statusText}`);
        }

        const embedding = await response.json();
        return Array.isArray(embedding) ? embedding : embedding[0];
    } catch (error) {
        console.error('Embedding error:', error);
        return generateMockEmbedding(text);
    }
}

// Generate deterministic mock embedding based on text hash
function generateMockEmbedding(text: string): number[] {
    const dimension = 384; // all-MiniLM-L6-v2 dimension
    const embedding = new Array(dimension);

    // Simple hash-based mock
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) - hash) + text.charCodeAt(i);
        hash = hash & hash;
    }

    for (let i = 0; i < dimension; i++) {
        const seed = hash + i;
        embedding[i] = (Math.sin(seed) + Math.cos(seed * 2)) / 2;
    }

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
}

// Cosine similarity between two vectors
export function cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
        throw new Error('Vectors must have same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    return magnitude === 0 ? 0 : dotProduct / magnitude;
}

// Score papers against user interests
export async function scorePapersForUser(
    papers: Paper[],
    userInterests: string[],
    userEmbedding?: number[]
): Promise<PaperWithScore[]> {
    // Generate user interest embedding if not provided
    const interestText = userInterests.join(' ');
    const userVector = userEmbedding || await getEmbedding(interestText);

    // Score each paper
    const scoredPapers = await Promise.all(
        papers.map(async (paper) => {
            // Combine title and abstract for paper embedding
            const paperText = `${paper.title} ${paper.abstract}`;
            const paperVector = await getEmbedding(paperText);

            // Calculate similarity
            const similarity = cosineSimilarity(userVector, paperVector);

            // Convert to 0-100 score
            const matchScore = Math.round(Math.max(0, Math.min(100, (similarity + 1) * 50)));

            return {
                ...paper,
                match_score: matchScore,
            };
        })
    );

    // Sort by match score descending
    return scoredPapers.sort((a, b) => b.match_score - a.match_score);
}

// Update user interest vector based on interaction
export async function updateUserInterestVector(
    currentVector: number[],
    interactedPaperText: string,
    interactionWeight: number = 0.1
): Promise<number[]> {
    const paperVector = await getEmbedding(interactedPaperText);

    // Weighted average: new_vector = (1 - weight) * current + weight * paper
    const updatedVector = currentVector.map((val, i) =>
        (1 - interactionWeight) * val + interactionWeight * paperVector[i]
    );

    // Normalize
    const magnitude = Math.sqrt(updatedVector.reduce((sum, val) => sum + val * val, 0));
    return updatedVector.map(val => val / magnitude);
}
