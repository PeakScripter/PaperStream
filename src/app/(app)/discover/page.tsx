'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Globe, TrendingUp, Search } from 'lucide-react';
import { Button, Card, Input, Badge } from '@/components/ui';

interface ReadingList {
    id: string;
    title: string;
    description: string;
    paper_count: number;
    owner: { display_name: string };
    created_at: string;
}

export default function DiscoverPage() {
    const [lists, setLists] = useState<ReadingList[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLists = async () => {
            try {
                const response = await fetch('/api/discover');
                if (response.ok) {
                    const data = await response.json();
                    setLists(data.lists);
                }
            } catch (error) {
                console.error('Failed to fetch public lists');
            } finally {
                setIsLoading(false);
            }
        };
        fetchLists();
    }, []);

    return (
        <div className="max-w-6xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-neon-purple/20 to-neon-rose/20 border border-neon-purple/30">
                        <Globe className="w-6 h-6 text-neon-purple" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Community Lists</h1>
                        <p className="text-sm text-foreground-muted">Discover curated collections from other researchers</p>
                    </div>
                </div>
            </motion.div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <Card key={i} className="h-40 animate-pulse bg-background-tertiary" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {lists.length === 0 ? (
                        <div className="col-span-full text-center py-12 text-foreground-muted">
                            No public lists found. Be the first to share one!
                        </div>
                    ) : (
                        lists.map((list, index) => (
                            <motion.div
                                key={list.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <Link href={`/lists/${list.id}`}>
                                    <Card variant="interactive" className="h-full flex flex-col hover:border-neon-purple/50 transition-colors">
                                        <div className="flex items-start justify-between mb-3">
                                            <h3 className="font-bold text-lg text-foreground line-clamp-2">{list.title}</h3>
                                            <Badge variant="violet" size="sm">{list.paper_count} papers</Badge>
                                        </div>

                                        <p className="text-foreground-muted text-sm line-clamp-2 mb-4 flex-1">
                                            {list.description || 'No description provided.'}
                                        </p>

                                        <div className="flex items-center justify-between text-xs text-foreground-subtle pt-3 border-t border-glass-border">
                                            <span className="flex items-center gap-1">
                                                <div className="w-5 h-5 rounded-full bg-neon-cyan/20 flex items-center justify-center text-[10px] font-bold text-neon-cyan">
                                                    {list.owner?.display_name?.[0] || 'U'}
                                                </div>
                                                {list.owner?.display_name || 'Anonymous'}
                                            </span>
                                            <span>
                                                {new Date(list.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </Card>
                                </Link>
                            </motion.div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
