'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Folder, Globe, Lock, MoreHorizontal, Trash2 } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui';

interface ReadingList {
    id: string;
    title: string;
    description: string;
    is_public: boolean;
    created_at: string;
    paper_count: number;
}

export default function ListsPage() {
    const [lists, setLists] = useState<ReadingList[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newListName, setNewListName] = useState('');
    const [newListDesc, setNewListDesc] = useState('');
    const [newListPublic, setNewListPublic] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchLists();
    }, []);

    const fetchLists = async () => {
        try {
            const response = await fetch('/api/lists');
            if (response.ok) {
                const data = await response.json();
                setLists(data.lists);
            }
        } catch (error) {
            console.error('Failed to fetch lists:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateList = async () => {
        if (!newListName.trim()) return;

        setIsCreating(true);
        try {
            const response = await fetch('/api/lists', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newListName,
                    description: newListDesc,
                    is_public: newListPublic
                }),
            });

            if (response.ok) {
                const data = await response.json();
                setLists([data.list, ...lists]);
                setShowCreateModal(false);
                setNewListName('');
                setNewListDesc('');
                setNewListPublic(false);
            }
        } catch (error) {
            console.error('Failed to create list:', error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteList = async (e: React.MouseEvent, id: string) => {
        e.preventDefault(); // Prevent navigation
        if (!confirm('Are you sure you want to delete this list?')) return;

        try {
            const response = await fetch(`/api/lists/${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setLists(lists.filter(l => l.id !== id));
            }
        } catch (error) {
            console.error('Failed to delete list:', error);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Reading Lists</h1>
                    <p className="text-foreground-muted">Organize and share your research collections</p>
                </div>
                <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    New List
                </Button>
            </div>

            {/* Create Modal - Simplified inline for now, ideally use a Dialog component */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="w-full max-w-md" padding="lg">
                        <h2 className="text-xl font-bold text-foreground mb-4">Create New List</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-foreground-muted mb-1 block">Name</label>
                                <Input
                                    value={newListName}
                                    onChange={e => setNewListName(e.target.value)}
                                    placeholder="e.g. Transformers Research"
                                />
                            </div>
                            <div>
                                <label className="text-sm text-foreground-muted mb-1 block">Description (Optional)</label>
                                <Input
                                    value={newListDesc}
                                    onChange={e => setNewListDesc(e.target.value)}
                                    placeholder="Papers about..."
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isPublic"
                                    checked={newListPublic}
                                    onChange={e => setNewListPublic(e.target.checked)}
                                    className="rounded border-glass-border bg-background-tertiary"
                                />
                                <label htmlFor="isPublic" className="text-sm text-foreground">Make this list public</label>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button variant="ghost" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                            <Button onClick={handleCreateList} disabled={isCreating || !newListName.trim()}>
                                {isCreating ? 'Creating...' : 'Create List'}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {isLoading ? (
                <div className="text-center py-12 text-foreground-muted">Loading lists...</div>
            ) : (
                <div className="grid gap-4">
                    {lists.length === 0 ? (
                        <Card className="text-center py-12">
                            <Folder className="w-12 h-12 text-foreground-subtle mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">No lists yet</h3>
                            <p className="text-foreground-muted mb-4">Create your first reading list to start organizing papers</p>
                            <Button onClick={() => setShowCreateModal(true)}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create List
                            </Button>
                        </Card>
                    ) : (
                        lists.map(list => (
                            <Link href={`/lists/${list.id}`} key={list.id}>
                                <Card variant="interactive" className="flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-xl ${list.is_public ? 'bg-neon-cyan/10 text-neon-cyan' : 'bg-background-tertiary text-foreground-muted'}`}>
                                            {list.is_public ? <Globe className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-foreground">{list.title}</h3>
                                            <div className="flex items-center gap-2 text-sm text-foreground-muted">
                                                <span>{list.paper_count} papers</span>
                                                <span>•</span>
                                                <span>{new Date(list.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-400 hover:bg-red-400/10"
                                        onClick={(e) => handleDeleteList(e, list.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </Card>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
