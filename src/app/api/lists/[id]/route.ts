
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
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
    const listId = params.id;

    // Fetch list details
    // We need to check if it's public OR if the user owns it
    const { data: list, error } = await supabase
        .from('reading_lists')
        .select(`
            *,
            owner:user_profiles(display_name),
            papers:reading_list_papers(
                position,
                added_at,
                paper:papers(*)
            )
        `)
        .eq('id', listId)
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 404 });
    }

    const isOwner = user?.id === list.user_id;

    if (!list.is_public && !isOwner) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Sort papers by position or added_at
    if (list.papers) {
        list.papers.sort((a: any, b: any) => (a.position - b.position) || (new Date(b.added_at).getTime() - new Date(a.added_at).getTime()));
    }

    return NextResponse.json({ list, isOwner });
}

export async function PUT(request: Request, props: { params: Promise<{ id: string }> }) {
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
    const { title, description, is_public } = body;

    const { data, error } = await supabase
        .from('reading_lists')
        .update({
            title,
            description,
            is_public
        })
        .eq('id', listId)
        .eq('user_id', user.id) // Ensure ownership
        .select()
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ list: data });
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

    const { error } = await supabase
        .from('reading_lists')
        .delete()
        .eq('id', listId)
        .eq('user_id', user.id); // Ensure ownership

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
