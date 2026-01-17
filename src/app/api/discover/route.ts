
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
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

    // Fetch public lists
    const { data: lists, error } = await supabase
        .from('reading_lists')
        .select(`
            *,
            owner:user_profiles(display_name),
            papers:reading_list_papers(count)
        `)
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(50);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Format count
    const formattedLists = lists.map(list => ({
        ...list,
        paper_count: list.papers?.[0]?.count || 0,
        papers: undefined // remove raw count object
    }));

    return NextResponse.json({ lists: formattedLists });
}
