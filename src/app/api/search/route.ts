import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding, cosineSimilarity } from '@/lib/recommendations';
import { fetchArxivPapers } from '@/lib/arxiv-api';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { query, maxResults = 20 } = body;

        if (!query || typeof query !== 'string') {
            return NextResponse.json(
                { success: false, error: 'Query string is required' },
                { status: 400 }
            );
        }

        // Get embedding for the search query
        const queryEmbedding = await getEmbedding(query);

        // Fetch recent papers (in production, this would search a vector DB)
        const papers = await fetchArxivPapers(
            'cat:cs.LG OR cat:cs.CL OR cat:cs.AI OR cat:cs.CV',
            0,
            50
        );

        // Score papers against query
        const scoredPapers = await Promise.all(
            papers.map(async (paper) => {
                const paperText = `${paper.title} ${paper.abstract}`;
                const paperEmbedding = await getEmbedding(paperText);
                const similarity = cosineSimilarity(queryEmbedding, paperEmbedding);
                const score = Math.round(Math.max(0, Math.min(100, (similarity + 1) * 50)));

                return {
                    ...paper,
                    match_score: score,
                };
            })
        );

        // Sort by score and take top results
        const topResults = scoredPapers
            .sort((a, b) => b.match_score - a.match_score)
            .slice(0, maxResults);

        return NextResponse.json({
            success: true,
            query,
            papers: topResults,
            count: topResults.length,
        });
    } catch (error) {
        console.error('Semantic search error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to perform semantic search' },
            { status: 500 }
        );
    }
}
