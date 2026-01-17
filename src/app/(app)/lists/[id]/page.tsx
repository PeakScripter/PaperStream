'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { motion } from 'framer-motion';
import { Share2, Lock, Globe, ArrowLeft, Trash2, Edit2 } from 'lucide-react';
import { Button, Card, Badge, MatchScore } from '@/components/ui';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Paper {
    id: string;
    title: string;
    authors: string[];
    published_at: string;
    abstract: string;
    arxiv_url: string;
    pdf_url: string;
    categories: string[];
}

interface ListDetails {
    id: string;
    title: string;
    description: string;
    is_public: boolean;
    share_slug: string;
    owner: { display_name: string };
    papers: {
        paper: Paper;
        added_at: string;
    }[];
}

export default function ListDetailsPage(props: { params: Promise<{ id: string }> }) {
    const params = use(props.params);
    const [list, setList] = useState<ListDetails | null>(null);
    const [isOwner, setIsOwner] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        fetchList();
    }, [params.id]);

    const fetchList = async () => {
        try {
            const response = await fetch(`/api/lists/${params.id}`);
            if (response.ok) {
                const data = await response.json();
                setList(data.list);
                setIsOwner(data.isOwner);
            } else {
                setError('List not found or private');
            }
        } catch (error) {
            setError('Failed to load list');
        } finally {
            setIsLoading(false);
        }
    };

    const handleShare = () => {
        if (!list) return;
        // In a real app we might use the share_slug for a prettier URL
        // const url = `${window.location.origin}/lists/shared/${list.share_slug}`;
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert('Link copied to clipboard!');
    };

    const handleRemovePaper = async (paperId: string) => {
        if (!isOwner) return;
        if (!confirm('Remove this paper from the list?')) return;

        // Optimistic update
        setList(prev => prev ? {
            ...prev,
            papers: prev.papers.filter(p => p.paper.id !== paperId)
        } : null);

        try {
            await fetch(`/api/lists/${params.id}/papers?paper_id=${paperId}`, {
                method: 'DELETE',
            });
        } catch (error) {
            console.error('Failed to remove paper');
            fetchList(); // Revert
        }
    };

    const handleTogglePublic = async () => {
        if (!isOwner || !list) return;

        const newStatus = !list.is_public;
        // Optimistic
        setList(prev => prev ? { ...prev, is_public: newStatus } : null);

        try {
            await fetch(`/api/lists/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: list.title,
                    description: list.description,
                    is_public: newStatus
                })
            });
        } catch (error) {
            console.error('Failed to update list');
            fetchList();
        }
    };

    if (isLoading) return <div className="p-8 text-center text-foreground-muted">Loading...</div>;
    if (error || !list) return <div className="p-8 text-center text-neon-rose">{error}</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <Link href="/lists" className="text-sm text-foreground-muted hover:text-foreground flex items-center mb-4">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Lists
                </Link>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-foreground">{list.title}</h1>
                            {list.is_public ? (
                                <Badge variant="cyan" size="sm" className="flex items-center gap-1">
                                    <Globe className="w-3 h-3" /> Public
                                </Badge>
                            ) : (
                                <Badge variant="violet" size="sm" className="flex items-center gap-1">
                                    <Lock className="w-3 h-3" /> Private
                                </Badge>
                            )}
                        </div>
                        {list.description && (
                            <p className="text-foreground-muted mb-2">{list.description}</p>
                        )}
                        <p className="text-xs text-foreground-subtle">
                            Curated by {list.owner.display_name || 'User'} • {list.papers.length} papers
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isOwner && (
                            <Button variant="secondary" onClick={handleTogglePublic}>
                                {list.is_public ? 'Make Private' : 'Make Public'}
                            </Button>
                        )}
                        <Button variant="primary" onClick={handleShare}>
                            <Share2 className="w-4 h-4 mr-2" />
                            Share
                        </Button>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                {list.papers.length === 0 ? (
                    <Card className="text-center py-12">
                        <p className="text-foreground-muted">No papers in this list yet.</p>
                    </Card>
                ) : (
                    list.papers.map(({ paper }) => (
                        <Card key={paper.id} variant="default" className="flex gap-4">
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg text-foreground mb-1">
                                    <a href={paper.arxiv_url} target="_blank" rel="noopener noreferrer" className="hover:text-neon-cyan transition-colors">
                                        {paper.title}
                                    </a>
                                </h3>
                                <p className="text-foreground-muted text-sm mb-2">{paper.authors.slice(0, 5).join(', ')}</p>
                                <p className="text-foreground-subtle text-sm line-clamp-2 mb-3">{paper.abstract}</p>
                                <div className="flex gap-2">
                                    {paper.categories?.slice(0, 3).map(cat => (
                                        <Badge key={cat} variant="cyan" size="sm">{cat}</Badge>
                                    ))}
                                </div>
                            </div>
                            {isOwner && (
                                <div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-foreground-muted hover:text-red-400"
                                        onClick={() => handleRemovePaper(paper.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            )}
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
