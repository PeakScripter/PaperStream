import { NextRequest, NextResponse } from 'next/server';
import { scorePapersForUser } from '@/lib/recommendations';
import { fetchArxivPapers } from '@/lib/arxiv-api';
import type { Paper } from '@/lib/types';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { papers, interests, userEmbedding } = body;

        if (!papers || !Array.isArray(papers)) {
            return NextResponse.json(
                { success: false, error: 'Papers array is required' },
                { status: 400 }
            );
        }

        if (!interests || !Array.isArray(interests) || interests.length === 0) {
            return NextResponse.json(
                { success: false, error: 'User interests array is required' },
                { status: 400 }
            );
        }

        const scoredPapers = await scorePapersForUser(
            papers as Paper[],
            interests,
            userEmbedding
        );

        return NextResponse.json({
            success: true,
            papers: scoredPapers,
            count: scoredPapers.length,
        });
    } catch (error) {
        console.error('Recommendation error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate recommendations' },
            { status: 500 }
        );
    }
}

// GET: Generate personalized feed for demo (with mock interests)
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const interests = searchParams.get('interests')?.split(',').filter(Boolean) || [
        'machine learning',
        'transformers',
        'natural language processing',
    ];

    try {
        // Fetch recent papers
        const papers = await fetchArxivPapers(
            'cat:cs.LG OR cat:cs.CL OR cat:cs.AI',
            0,
            20
        );

        // Score them based on interests
        const scoredPapers = await scorePapersForUser(papers, interests);

        return NextResponse.json({
            success: true,
            papers: scoredPapers,
            count: scoredPapers.length,
            interests,
        });
    } catch (error) {
        console.error('Recommendation error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate recommendations' },
            { status: 500 }
        );
    }
}
