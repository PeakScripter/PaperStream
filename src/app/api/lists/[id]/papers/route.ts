
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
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

    const listId = params.id;
    const body = await request.json();
    const { paper } = body;

    if (!paper || !paper.id) {
        return NextResponse.json({ error: 'Paper data is required' }, { status: 400 });
    }

    // 1. Ensure user owns the list
    const { data: list, error: listError } = await supabase
        .from('reading_lists')
        .select('id')
        .eq('id', listId)
        .eq('user_id', user.id)
        .single();

    if (listError || !list) {
        return NextResponse.json({ error: 'List not found or unauthorized' }, { status: 404 });
    }

    // 2. Ensure paper exists in 'papers' table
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
        return NextResponse.json({ error: 'Failed to save paper metadata' }, { status: 500 });
    }

    // 3. Add to reading_list_papers
    const { error: addError } = await supabase
        .from('reading_list_papers')
        .upsert({
            reading_list_id: listId,
            paper_id: paper.id,
        }, { onConflict: 'reading_list_id,paper_id' });

    if (addError) {
        return NextResponse.json({ error: addError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
    const params = await props.params;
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

    const listId = params.id;
    const { searchParams } = new URL(request.url);
    const paperId = searchParams.get('paper_id');

    if (!paperId) {
        return NextResponse.json({ error: 'Paper ID is required' }, { status: 400 });
    }

    // Check ownership of list via RLS implicitly or explicit check
    // Easier to let RLS handle it if we have policies set up correctly, 
    // but explicit check is safer for API responses.

    const { data: list, error: listError } = await supabase
        .from('reading_lists')
        .select('id')
        .eq('id', listId)
        .eq('user_id', user.id)
        .single();

    if (listError || !list) {
        return NextResponse.json({ error: 'List not found or unauthorized' }, { status: 404 });
    }

    const { error } = await supabase
        .from('reading_list_papers')
        .delete()
        .eq('reading_list_id', listId)
        .eq('paper_id', paperId);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
