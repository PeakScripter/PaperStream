'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Bookmark, Clock, ArrowRight, Sparkles, FolderPlus, Check } from 'lucide-react';
import { Card, Badge, MatchScore, Button, Input } from '@/components/ui';
import type { PaperWithScore, Folder } from '@/lib/types';

interface PaperDetailModalProps {
    paper: PaperWithScore | null;
    isOpen: boolean;
    onClose: () => void;
    relatedPapers: PaperWithScore[];
    folders?: Folder[];
    lists?: any[]; // using any for now to avoid duplications, strictly should be ReadingList type
    onSave?: (paperId: string, folderId?: string) => void;
    onUnsave?: (paperId: string) => void;
    onAddToList?: (paperId: string, listId: string) => void;
    isSaved?: boolean;
    savedToFolderId?: string | null;
    onSelectPaper?: (paper: PaperWithScore) => void;
}

export function PaperDetailModal({
    paper,
    isOpen,
    onClose,
    relatedPapers,
    folders = [],
    lists = [],
    onSave,
    onUnsave,
    onAddToList,
    isSaved = false,
    savedToFolderId,
    onSelectPaper,
}: PaperDetailModalProps) {
    const [showFolderSelect, setShowFolderSelect] = useState(false);

    if (!paper) return null;

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const handleSaveClick = () => {
        if (!isSaved || (folders.length > 0 || lists.length > 0)) {
            setShowFolderSelect(!showFolderSelect);
        } else {
            // If already saved and no folders/lists, this acts as toggle unsave
            onSave?.(paper.id); // Toggle logic handled in parent
        }
    };

    const handleFolderSelect = (folderId: string) => {
        onSave?.(paper.id, folderId); // Explicit save to folder
        setShowFolderSelect(false);
    };

    const handleUnsaveClick = () => {
        onUnsave?.(paper.id);
        setShowFolderSelect(false);
    };

    const handleListSelect = (listId: string) => {
        if (paper) {
            onAddToList?.(paper.id, listId);
            setShowFolderSelect(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed inset-4 md:inset-8 lg:inset-16 bg-background-secondary border border-glass-border rounded-2xl z-50 overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-glass-border">
                            <div className="flex items-center gap-3">
                                <MatchScore score={paper.match_score} size="sm" />
                                <div className="flex gap-2">
                                    {paper.categories.map((cat) => (
                                        <Badge key={cat} variant="cyan" size="sm">
                                            {cat}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                            >
                                <X className="w-5 h-5 text-foreground-muted" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="max-w-4xl mx-auto">
                                {/* Title */}
                                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                                    {paper.title}
                                </h1>

                                {/* Authors */}
                                <p className="text-foreground-muted mb-4">
                                    {paper.authors.join(', ')}
                                </p>

                                {/* Metadata */}
                                <div className="flex items-center gap-4 text-sm text-foreground-subtle mb-6 font-metadata">
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        {formatDate(paper.published_at)}
                                    </span>
                                    <span>|</span>
                                    <span>arXiv:{paper.id}</span>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-wrap gap-3 mb-8 relative">
                                    <div className="relative">
                                        <Button
                                            onClick={handleSaveClick}
                                            variant={isSaved ? 'secondary' : 'primary'}
                                            className="min-w-[140px]"
                                        >
                                            <Bookmark className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                                            {isSaved ? 'Saved' : 'Save'}
                                        </Button>

                                        {/* Folder/List Select Dropdown */}
                                        <AnimatePresence>
                                            {showFolderSelect && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 10 }}
                                                    className="absolute top-full left-0 mt-2 w-64 bg-background-tertiary border border-glass-border rounded-xl shadow-xl z-20 p-2 max-h-80 overflow-y-auto"
                                                >
                                                    {isSaved && (
                                                        <button
                                                            onClick={handleUnsaveClick} // Explicit unsave handler
                                                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-white/10 transition-colors flex items-center gap-2 mb-2 border-b border-glass-border"
                                                        >
                                                            <Bookmark className="w-4 h-4 fill-current" />
                                                            Unsave from Library
                                                        </button>
                                                    )}

                                                    <p className="text-xs font-semibold text-foreground-muted px-2 py-1 mb-1">Folders</p>
                                                    <button
                                                        onClick={() => handleFolderSelect('')}
                                                        className="w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-white/10 transition-colors flex items-center gap-2"
                                                    >
                                                        <Library className="w-4 h-4" />
                                                        Uncategorized
                                                    </button>
                                                    {folders.map(folder => (
                                                        <button
                                                            key={folder.id}
                                                            onClick={() => handleFolderSelect(folder.id)}
                                                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-white/10 transition-colors flex items-center gap-2"
                                                        >
                                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: folder.color }} />
                                                            {folder.name}
                                                        </button>
                                                    ))}

                                                    {lists?.length > 0 && (
                                                        <>
                                                            <div className="my-2 border-t border-glass-border" />
                                                            <p className="text-xs font-semibold text-foreground-muted px-2 py-1 mb-1">Reading Lists</p>
                                                            {lists.map(list => (
                                                                <button
                                                                    key={list.id}
                                                                    onClick={() => handleListSelect(list.id)}
                                                                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-foreground hover:bg-white/10 transition-colors flex items-center gap-2"
                                                                >
                                                                    <FolderPlus className="w-4 h-4" />
                                                                    {list.title}
                                                                </button>
                                                            ))}
                                                        </>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    <Button
                                        variant="secondary"
                                        onClick={() => window.open(paper.pdf_url, '_blank')}
                                    >
                                        Read PDF
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        onClick={() => window.open(paper.arxiv_url, '_blank')}
                                    >
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        View on ArXiv
                                    </Button>
                                </div>

                                {/* Abstract */}
                                <div className="mb-8">
                                    <h2 className="text-lg font-semibold text-foreground mb-3">Abstract</h2>
                                    <p className="text-foreground-muted leading-relaxed">
                                        {paper.abstract}
                                    </p>
                                </div>

                                {/* Related Papers */}
                                {relatedPapers.length > 0 && (
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <Sparkles className="w-5 h-5 text-neon-violet" />
                                            <h2 className="text-lg font-semibold text-foreground">Related Papers</h2>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {relatedPapers.slice(0, 4).map((related) => (
                                                <Card
                                                    key={related.id}
                                                    variant="interactive"
                                                    padding="sm"
                                                    className="cursor-pointer"
                                                    onClick={() => onSelectPaper?.(related)}
                                                >
                                                    <div className="flex gap-3">
                                                        <MatchScore score={related.match_score} size="sm" showLabel={false} />
                                                        <div className="flex-1 min-w-0">
                                                            <h3 className="text-sm font-medium text-foreground line-clamp-2 mb-1">
                                                                {related.title}
                                                            </h3>
                                                            <p className="text-xs text-foreground-subtle line-clamp-1">
                                                                {related.authors.slice(0, 2).join(', ')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Card>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}

// Helper icon component since Library wasn't imported
function Library(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="m16 6 4 14" />
            <path d="M12 6v14" />
            <path d="M8 8v12" />
            <path d="M4 4v16" />
        </svg>
    )
}
