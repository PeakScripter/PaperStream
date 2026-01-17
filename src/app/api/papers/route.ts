import { NextRequest, NextResponse } from 'next/server';
import { fetchArxivPapers, fetchPapersByCategory } from '@/lib/arxiv-api';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');
    const categories = searchParams.get('categories')?.split(',').filter(Boolean);
    const maxResults = parseInt(searchParams.get('maxResults') || '20', 10);

    try {
        let papers;

        if (query) {
            papers = await fetchArxivPapers(query, 0, maxResults);
        } else if (categories && categories.length > 0) {
            papers = await fetchPapersByCategory(categories, maxResults);
        } else {
            // Default: fetch recent ML papers
            papers = await fetchPapersByCategory(['cs.LG', 'cs.AI', 'cs.CL'], maxResults);
        }

        return NextResponse.json({
            success: true,
            papers,
            count: papers.length,
        });
    } catch (error) {
        console.error('ArXiv API error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch papers from ArXiv' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { query, categories, keywords, maxResults = 50 } = body;

        let papers;

        if (query) {
            papers = await fetchArxivPapers(query, 0, maxResults);
        } else if (categories && categories.length > 0) {
            papers = await fetchPapersByCategory(categories, maxResults);
        } else if (keywords && keywords.length > 0) {
            const keywordQuery = keywords.map((kw: string) => `all:${kw}`).join(' OR ');
            papers = await fetchArxivPapers(keywordQuery, 0, maxResults);
        } else {
            return NextResponse.json(
                { success: false, error: 'Please provide query, categories, or keywords' },
                { status: 400 }
            );
        }

        return NextResponse.json({
            success: true,
            papers,
            count: papers.length,
        });
    } catch (error) {
        console.error('ArXiv API error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch papers from ArXiv' },
            { status: 500 }
        );
    }
}
