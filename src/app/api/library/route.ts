
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        // Return mock data for demo if not logged in or dev mode
        if (process.env.NODE_ENV === 'development') {
            return NextResponse.json({ papers: [] });
        }
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const folderId = searchParams.get('folder_id');

    let query = supabase
        .from('saved_papers')
        .select(`
            id,
            folder_id,
            saved_at,
            paper:papers (
                id,
                title,
                abstract,
                authors,
                categories,
                published_at,
                pdf_url,
                arxiv_url
            )
        `)
        .eq('user_id', user.id);

    if (folderId) {
        query = query.eq('folder_id', folderId);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Format for frontend
    const papers = data.map((item: any) => ({
        ...item.paper,
        saved_id: item.id,
        folder_id: item.folder_id,
        match_score: 95, // Placeholder score
    }));

    return NextResponse.json({ papers });
}

export async function POST(request: Request) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Ensure user profile exists (to satisfy Foreign Key constraint)
    await supabase
        .from('user_profiles')
        .upsert({ id: user.id }, { onConflict: 'id', ignoreDuplicates: true });

    const body = await request.json();
    const { paper, folder_id } = body;

    if (!paper || !paper.id) {
        return NextResponse.json({ error: 'Paper data is required' }, { status: 400 });
    }

    // 1. Ensure paper exists in 'papers' table
    const { error: paperError } = await supabase
        .from('papers')
        .upsert({
            id: paper.id,
            title: paper.title,
            abstract: paper.abstract,
            authors: paper.authors,
            categories: paper.categories,
            published_at: paper.published_at,
            pdf_url: paper.pdf_url,
            arxiv_url: paper.arxiv_url,
            updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });

    if (paperError) {
        console.error('SERVER ERROR: Error upserting paper:', JSON.stringify(paperError));
        return NextResponse.json({ error: 'Failed to save paper metadata: ' + paperError.message }, { status: 500 });
    }

    // 2. Save to 'saved_papers'
    const { data: saved, error: saveError } = await supabase
        .from('saved_papers')
        .upsert({
            user_id: user.id,
            paper_id: paper.id,
            folder_id: folder_id || null,
        }, { onConflict: 'user_id,paper_id' })
        .select()
        .single();

    if (saveError) {
        console.error('SERVER ERROR: Error saving paper to library:', JSON.stringify(saveError));
        return NextResponse.json({ error: 'Failed to save paper to library: ' + saveError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, saved });
}

export async function DELETE(request: Request) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const paperId = searchParams.get('paper_id');

    if (!paperId) {
        return NextResponse.json({ error: 'Paper ID is required' }, { status: 400 });
    }

    const { error } = await supabase
        .from('saved_papers')
        .delete()
        .eq('paper_id', paperId)
        .eq('user_id', user.id);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
