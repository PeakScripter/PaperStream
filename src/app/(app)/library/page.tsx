'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
    Library as LibraryIcon,
    FolderPlus,
    Grid,
    List,
    Trash2,
    Edit2,
    Share2,
    Link,
    Check,
    X,
    Folder as FolderIcon
} from 'lucide-react';
import { Card, Button, Badge, Input, Modal } from '@/components/ui';
import { PaperCard, PaperDetailModal } from '@/components/papers';
import type { Folder, PaperWithScore } from '@/lib/types';
import { clsx } from 'clsx';

const FOLDER_COLORS = ['#22d3ee', '#a78bfa', '#34d399', '#fb7185', '#fbbf24', '#f97316'];

export default function LibraryPage() {
    const [folders, setFolders] = useState<Folder[]>([]);
    const [papers, setPapers] = useState<PaperWithScore[]>([]);
    const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isLoading, setIsLoading] = useState(true);

    // Modal states
    const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
    const [isManageFoldersOpen, setIsManageFoldersOpen] = useState(false);
    const [isCreateListOpen, setIsCreateListOpen] = useState(false);
    const [selectedPaper, setSelectedPaper] = useState<PaperWithScore | null>(null);
    const [relatedPapers, setRelatedPapers] = useState<PaperWithScore[]>([]);

    // Form states
    const [newFolderName, setNewFolderName] = useState('');
    const [newFolderColor, setNewFolderColor] = useState(FOLDER_COLORS[0]);
    const [editingFolder, setEditingFolder] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');

    // Public list states
    const [listName, setListName] = useState('');
    const [listDescription, setListDescription] = useState('');
    const [publicListUrl, setPublicListUrl] = useState<string | null>(null);

    // Fetch data
    const fetchFolders = useCallback(async () => {
        try {
            const res = await fetch('/api/folders');
            if (res.ok) {
                const data = await res.json();
                setFolders(data.folders || []);
            }
        } catch (error) {
            console.error('Failed to fetch folders', error);
        }
    }, []);

    const fetchPapers = useCallback(async () => {
        setIsLoading(true);
        try {
            const url = selectedFolder
                ? `/api/library?folder_id=${selectedFolder}`
                : '/api/library';
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setPapers(data.papers || []);
            }
        } catch (error) {
            console.error('Failed to fetch papers', error);
        } finally {
            setIsLoading(false);
        }
    }, [selectedFolder]);

    useEffect(() => {
        fetchFolders();
    }, [fetchFolders]);

    useEffect(() => {
        fetchPapers();
    }, [fetchPapers]);

    const handleCreateFolder = async () => {
        if (!newFolderName.trim()) return;

        try {
            const res = await fetch('/api/folders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: newFolderName,
                    color: newFolderColor
                }),
            });

            if (res.ok) {
                setNewFolderName('');
                setNewFolderColor(FOLDER_COLORS[0]);
                setIsNewFolderOpen(false);
                fetchFolders();
            }
        } catch (error) {
            console.error('Failed to create folder', error);
        }
    };

    const handleDeleteFolder = async (folderId: string) => {
        try {
            const res = await fetch(`/api/folders?id=${folderId}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                if (selectedFolder === folderId) {
                    setSelectedFolder(null);
                }
                fetchFolders();
            }
        } catch (error) {
            console.error('Failed to delete folder', error);
        }
    };

    const handleCreatePublicList = () => {
        if (!listName.trim()) return;

        // Mock implementation for now as requested API was only for persistence
        const slug = listName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now().toString(36);
        setPublicListUrl(`${window.location.origin}/list/${slug}`);
    };

    const handleCopyLink = () => {
        if (publicListUrl) {
            navigator.clipboard.writeText(publicListUrl);
        }
    };

    const resetListModal = () => {
        setListName('');
        setListDescription('');
        setPublicListUrl(null);
        setIsCreateListOpen(false);
    };

    const handlePaperClick = async (paper: PaperWithScore) => {
        setSelectedPaper(paper);
        // Fetch related papers
        try {
            const keywords = paper.title.split(' ').slice(0, 3).join(' ');
            const response = await fetch('/api/papers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: keywords, maxResults: 4 }),
            });
            if (response.ok) {
                const data = await response.json();
                setRelatedPapers(data.papers.filter((p: any) => p.id !== paper.id) || []);
            }
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-neon-violet/20 to-neon-rose/20 border border-neon-violet/30">
                        <LibraryIcon className="w-6 h-6 text-neon-violet" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Library</h1>
                        <p className="text-sm text-foreground-muted">Your saved papers organized by folders</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center bg-background-secondary rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={clsx(
                                'p-2 rounded-md transition-colors',
                                viewMode === 'grid' ? 'bg-background-tertiary text-foreground' : 'text-foreground-muted hover:text-foreground'
                            )}
                        >
                            <Grid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={clsx(
                                'p-2 rounded-md transition-colors',
                                viewMode === 'list' ? 'bg-background-tertiary text-foreground' : 'text-foreground-muted hover:text-foreground'
                            )}
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                    <Button onClick={() => setIsNewFolderOpen(true)}>
                        <FolderPlus className="w-4 h-4 mr-2" />
                        New Folder
                    </Button>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Folders Sidebar */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-1"
                >
                    <Card padding="sm">
                        <h3 className="text-sm font-semibold text-foreground-muted mb-3 px-2">Folders</h3>
                        <div className="space-y-1">
                            <button
                                onClick={() => setSelectedFolder(null)}
                                className={clsx(
                                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left',
                                    selectedFolder === null
                                        ? 'bg-neon-cyan/10 text-neon-cyan'
                                        : 'text-foreground-muted hover:text-foreground hover:bg-white/5'
                                )}
                            >
                                <LibraryIcon className="w-4 h-4" />
                                <span className="flex-1">All Papers</span>
                            </button>

                            {folders.map((folder) => (
                                <button
                                    key={folder.id}
                                    onClick={() => setSelectedFolder(folder.id)}
                                    className={clsx(
                                        'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-left group',
                                        selectedFolder === folder.id
                                            ? 'bg-white/10 text-foreground'
                                            : 'text-foreground-muted hover:text-foreground hover:bg-white/5'
                                    )}
                                >
                                    <div
                                        className="w-3 h-3 rounded-sm"
                                        style={{ backgroundColor: folder.color }}
                                    />
                                    <span className="flex-1 truncate">{folder.name}</span>
                                    <span className="text-xs text-foreground-subtle">{folder.paper_count}</span>
                                </button>
                            ))}
                        </div>
                    </Card>

                    {/* Quick Actions */}
                    <Card padding="sm" className="mt-4">
                        <h3 className="text-sm font-semibold text-foreground-muted mb-3 px-2">Quick Actions</h3>
                        <div className="space-y-1">
                            <button
                                onClick={() => setIsCreateListOpen(true)}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-white/5 transition-colors text-left"
                            >
                                <Share2 className="w-4 h-4" />
                                <span>Create Public List</span>
                            </button>
                            <button
                                onClick={() => setIsManageFoldersOpen(true)}
                                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-white/5 transition-colors text-left"
                            >
                                <Edit2 className="w-4 h-4" />
                                <span>Manage Folders</span>
                            </button>
                        </div>
                    </Card>
                </motion.div>

                {/* Papers Grid */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-3"
                >
                    {isLoading ? (
                        <div className="text-center py-12 text-foreground-muted">Loading papers...</div>
                    ) : papers.length > 0 ? (
                        <div className={clsx(
                            viewMode === 'grid'
                                ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                                : 'space-y-4'
                        )}>
                            {papers.map((paper, index) => (
                                <motion.div
                                    key={paper.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <PaperCard
                                        paper={paper}
                                        isSaved
                                        onClick={() => handlePaperClick(paper)}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <Card className="text-center py-16">
                            <LibraryIcon className="w-16 h-16 text-foreground-subtle mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-foreground mb-2">No saved papers yet</h3>
                            <p className="text-foreground-muted mb-6">
                                Start saving papers from the Discovery page to build your library
                            </p>
                            <Button variant="secondary" onClick={() => window.location.href = '/dashboard'}>
                                Go to Discovery
                            </Button>
                        </Card>
                    )}
                </motion.div>
            </div>

            {/* New Folder Modal */}
            <Modal
                isOpen={isNewFolderOpen}
                onClose={() => setIsNewFolderOpen(false)}
                title="Create New Folder"
                description="Organize your saved papers into custom folders"
            >
                <div className="space-y-4">
                    <Input
                        label="Folder Name"
                        placeholder="e.g., Thesis Research"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                    />
                    <div>
                        <label className="text-sm font-medium text-foreground mb-2 block">Folder Color</label>
                        <div className="flex gap-2">
                            {FOLDER_COLORS.map((color) => (
                                <button
                                    key={color}
                                    onClick={() => setNewFolderColor(color)}
                                    className={clsx(
                                        'w-8 h-8 rounded-lg transition-all',
                                        newFolderColor === color ? 'ring-2 ring-white ring-offset-2 ring-offset-background-secondary' : ''
                                    )}
                                    style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-3 justify-end">
                        <Button variant="secondary" onClick={() => setIsNewFolderOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateFolder}>
                            Create Folder
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Manage Folders Modal */}
            <Modal
                isOpen={isManageFoldersOpen}
                onClose={() => {
                    setIsManageFoldersOpen(false);
                    setEditingFolder(null);
                }}
                title="Manage Folders"
                description="Edit or delete your folders"
            >
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {folders.length === 0 ? (
                        <p className="text-foreground-muted text-center py-8">No folders yet. Create your first folder.</p>
                    ) : (
                        folders.map((folder) => (
                            <div key={folder.id} className="flex items-center gap-3 p-3 rounded-lg bg-background-tertiary">
                                <div
                                    className="w-4 h-4 rounded-sm flex-shrink-0"
                                    style={{ backgroundColor: folder.color }}
                                />
                                <span className="flex-1 text-foreground">{folder.name}</span>
                                <span className="text-xs text-foreground-subtle">{folder.paper_count} papers</span>
                                <Button size="sm" variant="ghost" onClick={() => handleDeleteFolder(folder.id)}>
                                    <Trash2 className="w-4 h-4 text-neon-rose" />
                                </Button>
                            </div>
                        ))
                    )}
                </div>
                <div className="flex justify-end mt-4">
                    <Button variant="secondary" onClick={() => setIsManageFoldersOpen(false)}>
                        Done
                    </Button>
                </div>
            </Modal>

            {/* Create Public List Modal */}
            <Modal
                isOpen={isCreateListOpen}
                onClose={resetListModal}
                title={publicListUrl ? "List Created!" : "Create Public Reading List"}
                description={publicListUrl ? "Share this link with anyone" : "Share your curated papers with the world"}
            >
                {publicListUrl ? (
                    <div className="space-y-4">
                        <div className="p-4 rounded-lg bg-neon-emerald/10 border border-neon-emerald/30">
                            <div className="flex items-center gap-3">
                                <Check className="w-5 h-5 text-neon-emerald" />
                                <span className="text-neon-emerald font-medium">List created successfully!</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Input
                                value={publicListUrl}
                                readOnly
                                className="flex-1"
                            />
                            <Button onClick={handleCopyLink}>
                                <Link className="w-4 h-4 mr-2" />
                                Copy
                            </Button>
                        </div>
                        <div className="flex justify-end">
                            <Button variant="secondary" onClick={resetListModal}>
                                Done
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <Input
                            label="List Name"
                            placeholder="e.g., Essential Transformer Papers"
                            value={listName}
                            onChange={(e) => setListName(e.target.value)}
                        />
                        <div>
                            <label className="text-sm font-medium text-foreground mb-2 block">Description</label>
                            <textarea
                                className="w-full bg-background-secondary border border-glass-border rounded-lg px-4 py-3 text-foreground placeholder:text-foreground-subtle focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-colors resize-none"
                                rows={3}
                                placeholder="A brief description of this reading list..."
                                value={listDescription}
                                onChange={(e) => setListDescription(e.target.value)}
                            />
                        </div>
                        <p className="text-sm text-foreground-muted">
                            This will create a public link containing all {papers.length} papers in your library.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <Button variant="secondary" onClick={resetListModal}>
                                Cancel
                            </Button>
                            <Button onClick={handleCreatePublicList}>
                                <Share2 className="w-4 h-4 mr-2" />
                                Create Public List
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>

            <PaperDetailModal
                paper={selectedPaper}
                isOpen={!!selectedPaper}
                onClose={() => setSelectedPaper(null)}
                relatedPapers={relatedPapers}
                folders={folders}
                isSaved={true}
                onSelectPaper={handlePaperClick}
            />
        </div>
    );
}
