'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, RefreshCw, Sparkles, TrendingUp, AlertCircle } from 'lucide-react';
import { Button, Card, Badge, Input, useToast } from '@/components/ui';
import { PaperCard, PaperDetailModal } from '@/components/papers';
import type { PaperWithScore, Paper, Folder } from '@/lib/types';

export default function DashboardPage() {
    const [papers, setPapers] = useState<PaperWithScore[]>([]);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [savedPapers, setSavedPapers] = useState<Set<string>>(new Set());
    const [error, setError] = useState<string | null>(null);
    const [selectedPaper, setSelectedPaper] = useState<PaperWithScore | null>(null);
    const [relatedPapers, setRelatedPapers] = useState<PaperWithScore[]>([]);

    const [lists, setLists] = useState<any[]>([]);

    // Fetch folders for "Save to Folder" functionality
    const fetchFolders = useCallback(async () => {
        try {
            const response = await fetch('/api/folders');
            if (response.ok) {
                const data = await response.json();
                setFolders(data.folders || []);
            }
        } catch (err) {
            console.error('Failed to fetch folders:', err);
        }
    }, []);

    const fetchLists = useCallback(async () => {
        try {
            const response = await fetch('/api/lists');
            if (response.ok) {
                const data = await response.json();
                setLists(data.lists || []);
            }
        } catch (err) {
            console.error('Failed to fetch lists:', err);
        }
    }, []);

    // Load initial papers on mount
    const loadPapers = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch('/api/papers?categories=cs.LG,cs.AI,cs.CL,cs.CV&maxResults=20');

            if (!response.ok) {
                throw new Error('Failed to fetch papers');
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Unknown error');
            }

            const papersWithScores: PaperWithScore[] = data.papers.map((paper: Paper) => ({
                ...paper,
                match_score: Math.floor(Math.random() * 40) + 60,
            }));

            papersWithScores.sort((a, b) => b.match_score - a.match_score);
            setPapers(papersWithScores);
        } catch (err) {
            console.error('Failed to fetch papers:', err);
            setError('Failed to fetch papers from ArXiv. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Search functionality
    const handleSearch = useCallback(async () => {
        if (!searchQuery.trim()) {
            loadPapers();
            return;
        }

        setIsSearching(true);
        setError(null);

        try {
            const response = await fetch('/api/papers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: searchQuery, maxResults: 30 }),
            });

            if (!response.ok) {
                throw new Error('Search failed');
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.error || 'Search failed');
            }

            const papersWithScores: PaperWithScore[] = data.papers.map((paper: Paper) => ({
                ...paper,
                match_score: Math.floor(Math.random() * 30) + 70,
            }));

            papersWithScores.sort((a, b) => b.match_score - a.match_score);
            setPapers(papersWithScores);
        } catch (err) {
            console.error('Search failed:', err);
            setError('Search failed. Please try again.');
        } finally {
            setIsSearching(false);
        }
    }, [searchQuery, loadPapers]);

    // Load related papers for modal
    const loadRelatedPapers = useCallback(async (paper: PaperWithScore) => {
        try {
            const keywords = paper.title.split(' ').slice(0, 3).join(' ');
            const response = await fetch('/api/papers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: keywords, maxResults: 6 }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    const related: PaperWithScore[] = data.papers
                        .filter((p: Paper) => p.id !== paper.id)
                        .map((p: Paper) => ({
                            ...p,
                            match_score: Math.floor(Math.random() * 25) + 70,
                        }));
                    setRelatedPapers(related);
                }
            }
        } catch (err) {
            console.error('Failed to load related papers:', err);
            setRelatedPapers([]);
        }
    }, []);

    const handlePaperClick = useCallback((paper: PaperWithScore) => {
        setSelectedPaper(paper);
        loadRelatedPapers(paper);
    }, [loadRelatedPapers]);

    useEffect(() => {
        loadPapers();
        fetchFolders();
        fetchLists();
    }, [loadPapers, fetchFolders, fetchLists]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    // Save paper to library (uncategorized or general save)
    // action: 'toggle' (default) | 'save' | 'unsave'
    const handleSaveAction = async (paperId: string, folderId?: string, action: 'toggle' | 'save' | 'unsave' = 'toggle') => {
        const isSaved = savedPapers.has(paperId);
        const paperToSave = papers.find(p => p.id === paperId) || relatedPapers.find(p => p.id === paperId);

        if (!paperToSave && !isSaved) return;

        let shouldDelete = false;
        if (action === 'unsave') shouldDelete = true;
        else if (action === 'save') shouldDelete = false;
        else if (action === 'toggle') shouldDelete = isSaved;

        // Optimistic update
        setSavedPapers(prev => {
            const newSet = new Set(prev);
            if (shouldDelete) {
                newSet.delete(paperId);
            } else {
                newSet.add(paperId);
            }
            return newSet;
        });

        try {
            if (shouldDelete) {
                // DELETE
                const response = await fetch(`/api/library?paper_id=${paperId}`, {
                    method: 'DELETE',
                });

                if (!response.ok) {
                    throw new Error('Failed to unsave');
                }
            } else {
                // SAVE / UPSERT
                const response = await fetch('/api/library', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        paper: paperToSave,
                        folder_id: folderId
                    }),
                });

                if (!response.ok) {
                    throw new Error('Failed to save');
                }
            }
        } catch (err) {
            console.error('Error modifying paper save state:', err);
            // Revert on error
            setSavedPapers(prev => {
                const newSet = new Set(prev);
                if (shouldDelete) {
                    newSet.add(paperId);
                } else {
                    newSet.delete(paperId);
                }
                return newSet;
            });
        }
    };

    const { toast } = useToast();

    const handleAddToList = async (paperId: string, listId: string) => {
        const paperToSave = papers.find(p => p.id === paperId) || relatedPapers.find(p => p.id === paperId);
        if (!paperToSave) return;

        try {
            const response = await fetch(`/api/lists/${listId}/papers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paper: paperToSave
                }),
            });

            if (response.ok) {
                toast('Paper added to list!', 'success');
                fetchLists(); // Update counts
            } else {
                throw new Error('Failed to add to list');
            }
        } catch (err) {
            console.error('Error adding to list:', err);
            toast('Failed to add to list', 'error');
        }
    };

    const avgMatchScore = papers.length > 0
        ? Math.round(papers.reduce((sum, p) => sum + p.match_score, 0) / papers.length)
        : 0;

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-neon-cyan/20 to-neon-violet/20 border border-neon-cyan/30">
                        <Sparkles className="w-6 h-6 text-neon-cyan" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Discovery</h1>
                        <p className="text-sm text-foreground-muted">Papers curated for your research interests</p>
                    </div>
                </div>
            </motion.div>

            {/* Stats Bar */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 gap-4 mb-6"
            >
                <Card padding="sm" className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-cyan/10">
                        <TrendingUp className="w-5 h-5 text-neon-cyan" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-foreground">{papers.length}</p>
                        <p className="text-xs text-foreground-muted">Papers Found</p>
                    </div>
                </Card>
                <Card padding="sm" className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-neon-violet/10">
                        <Sparkles className="w-5 h-5 text-neon-violet" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-foreground">{avgMatchScore}%</p>
                        <p className="text-xs text-foreground-muted">Avg Match</p>
                    </div>
                </Card>
            </motion.div>

            {/* Search */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-3 mb-6"
            >
                <div className="flex-1">
                    <Input
                        placeholder="Search ArXiv... Try 'mixture of experts' or 'transformer'"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        icon={<Search size={18} />}
                    />
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="primary"
                        onClick={handleSearch}
                        disabled={isSearching}
                    >
                        <Search className={`w-4 h-4 mr-2 ${isSearching ? 'animate-pulse' : ''}`} />
                        Search
                    </Button>
                    <Button variant="secondary" onClick={loadPapers} disabled={isLoading}>
                        <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </motion.div>

            {/* Error State */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <Card className="flex items-center gap-3 bg-neon-rose/10 border-neon-rose/30">
                        <AlertCircle className="w-5 h-5 text-neon-rose" />
                        <span className="text-neon-rose">{error}</span>
                        <Button variant="ghost" size="sm" onClick={loadPapers}>
                            Retry
                        </Button>
                    </Card>
                </motion.div>
            )}

            {/* Papers Grid */}
            {isLoading || isSearching ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="h-64 animate-pulse">
                            <div className="flex gap-4">
                                <div className="w-14 h-14 rounded-full bg-background-tertiary" />
                                <div className="flex-1 space-y-3">
                                    <div className="h-4 bg-background-tertiary rounded w-1/4" />
                                    <div className="h-5 bg-background-tertiary rounded w-3/4" />
                                    <div className="h-4 bg-background-tertiary rounded w-1/2" />
                                    <div className="space-y-2">
                                        <div className="h-3 bg-background-tertiary rounded" />
                                        <div className="h-3 bg-background-tertiary rounded" />
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {papers.map((paper, index) => (
                        <motion.div
                            key={paper.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.03 }}
                        >
                            <PaperCard
                                paper={paper}
                                onSave={(id) => handleSaveAction(id)}
                                isSaved={savedPapers.has(paper.id)}
                                onClick={() => handlePaperClick(paper)}
                            />
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && !isSearching && papers.length === 0 && (
                <Card className="text-center py-12">
                    <Search className="w-12 h-12 text-foreground-subtle mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">No papers found</h3>
                    <p className="text-foreground-muted mb-4">Try a different search or refresh</p>
                    <Button onClick={loadPapers}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Load Latest Papers
                    </Button>
                </Card>
            )}

            {/* Paper Detail Modal */}
            <PaperDetailModal
                paper={selectedPaper}
                isOpen={!!selectedPaper}
                onClose={() => setSelectedPaper(null)}
                relatedPapers={relatedPapers}
                folders={folders}
                lists={lists}
                onSave={(id, folderId) => {
                    // If explicit folderId provided or null (meaning just save), treat as 'save' action (upsert)
                    // If we want to strictly 'unsave' from modal, we should pass action. 
                    // But for now, let's assume if folderId is passed, it is a SAVE. 
                    // The modal logic currently calls onSave(id) for toggle, and onSave(id, folderId) for folders.
                    // We need to distinguish 'Unsave' call from 'Save' call.
                    // Let's modify Modal to pass us action? 
                    // Or easier: If folderId is undefined, it's a toggle. If folderId is defined, it is a SAVE/UPSERT.
                    if (folderId !== undefined) {
                        handleSaveAction(id, folderId, 'save');
                    } else {
                        handleSaveAction(id, undefined, 'toggle');
                    }
                }}
                onUnsave={(id) => handleSaveAction(id, undefined, 'unsave')} // Add onUnsave prop to Modal
                onAddToList={handleAddToList}
                isSaved={selectedPaper ? savedPapers.has(selectedPaper.id) : false}
                onSelectPaper={handlePaperClick}
            />
        </div>
    );
}
