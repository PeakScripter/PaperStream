'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Bookmark, Clock, ChevronRight } from 'lucide-react';
import { Card, Badge, MatchScore, Button } from '@/components/ui';
import type { PaperWithScore } from '@/lib/types';

interface PaperCardProps {
    paper: PaperWithScore;
    onSave?: (paperId: string) => void;
    isSaved?: boolean;
    onClick?: () => void;
}

export function PaperCard({ paper, onSave, isSaved = false, onClick }: PaperCardProps) {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
        >
            <Card variant="interactive" className="h-full flex flex-col">
                <div
                    className="flex gap-4 cursor-pointer"
                    onClick={onClick}
                >
                    {/* Match Score */}
                    <div className="flex-shrink-0">
                        <MatchScore score={paper.match_score} size="md" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        {/* Categories */}
                        <div className="flex flex-wrap gap-1.5 mb-2">
                            {paper.categories.slice(0, 3).map((cat) => (
                                <Badge key={cat} variant="cyan" size="sm">
                                    {cat}
                                </Badge>
                            ))}
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-semibold text-foreground mb-2 line-clamp-2 hover:text-neon-cyan transition-colors">
                            {paper.title}
                        </h3>

                        {/* Authors */}
                        <p className="text-sm text-foreground-muted mb-2 line-clamp-1">
                            {paper.authors.slice(0, 3).join(', ')}
                            {paper.authors.length > 3 && ` +${paper.authors.length - 3} more`}
                        </p>

                        {/* Abstract */}
                        <p className="text-sm text-foreground-subtle line-clamp-3 mb-3">
                            {paper.abstract}
                        </p>

                        {/* Metadata */}
                        <div className="flex items-center gap-4 text-xs font-metadata text-foreground-subtle">
                            <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(paper.published_at)}
                            </span>
                            <span className="text-foreground-subtle/50">|</span>
                            <span>{paper.id}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-glass-border">
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                onSave?.(paper.id);
                            }}
                            className={isSaved ? 'text-neon-emerald' : ''}
                        >
                            <Bookmark className={`w-4 h-4 mr-1 ${isSaved ? 'fill-current' : ''}`} />
                            {isSaved ? 'Saved' : 'Save'}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(paper.arxiv_url, '_blank');
                            }}
                        >
                            <ExternalLink className="w-4 h-4 mr-1" />
                            ArXiv
                        </Button>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                            e.stopPropagation();
                            window.open(paper.pdf_url, '_blank');
                        }}
                    >
                        Read PDF
                        <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            </Card>
        </motion.div>
    );
}
