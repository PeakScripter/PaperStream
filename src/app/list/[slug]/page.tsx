'use client';

import { motion } from 'framer-motion';
import { Share2, Bookmark, User, Calendar, ArrowLeft, ExternalLink } from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';
import { PaperCard } from '@/components/papers';
import Link from 'next/link';
import type { PaperWithScore } from '@/lib/types';

// Mock data for public reading list
const MOCK_LIST = {
    title: 'Essential Transformer Papers 2026',
    description: 'A curated collection of must-read papers on transformer architectures and their applications in NLP and computer vision.',
    author: {
        name: 'Dr. Sarah Chen',
        avatar: 'SC',
    },
    created_at: '2026-01-10',
    paper_count: 3,
};

const MOCK_PAPERS: PaperWithScore[] = [
    {
        id: '2401.12345',
        title: 'Attention Is All You Need: A Comprehensive Review of Transformer Architectures in 2026',
        abstract: 'We present a comprehensive review of transformer architectures and their evolution since the original paper.',
        authors: ['John Smith', 'Jane Doe', 'Alex Johnson'],
        categories: ['cs.LG', 'cs.CL'],
        published_at: '2026-01-15T00:00:00Z',
        pdf_url: 'https://arxiv.org/pdf/2401.12345.pdf',
        arxiv_url: 'https://arxiv.org/abs/2401.12345',
        match_score: 94,
    },
    {
        id: '2401.12346',
        title: 'Self-Supervised Learning for Scientific Document Understanding',
        abstract: 'We introduce a novel self-supervised pre-training approach specifically designed for scientific documents.',
        authors: ['Robert Chen', 'Emily Brown'],
        categories: ['cs.CL', 'cs.AI'],
        published_at: '2026-01-14T00:00:00Z',
        pdf_url: 'https://arxiv.org/pdf/2401.12346.pdf',
        arxiv_url: 'https://arxiv.org/abs/2401.12346',
        match_score: 87,
    },
];

export default function PublicListPage({ params }: { params: { slug: string } }) {
    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-glass-border bg-glass-bg backdrop-blur-xl sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-2 text-foreground-muted hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Dashboard
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={handleCopyLink}>
                            <Share2 className="w-4 h-4 mr-2" />
                            Share
                        </Button>
                        <Button size="sm">
                            <Bookmark className="w-4 h-4 mr-2" />
                            Save All
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                {/* List Info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <Card className="p-8 bg-gradient-to-br from-neon-violet/5 to-neon-cyan/5">
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-violet to-neon-cyan flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                                📚
                            </div>
                            <div className="flex-1">
                                <h1 className="text-2xl font-bold text-foreground mb-2">{MOCK_LIST.title}</h1>
                                <p className="text-foreground-muted mb-4">{MOCK_LIST.description}</p>
                                <div className="flex flex-wrap items-center gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-neon-rose to-neon-amber flex items-center justify-center text-white text-xs font-bold">
                                            {MOCK_LIST.author.avatar}
                                        </div>
                                        <span className="text-foreground">{MOCK_LIST.author.name}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-foreground-muted">
                                        <Calendar className="w-4 h-4" />
                                        {new Date(MOCK_LIST.created_at).toLocaleDateString()}
                                    </div>
                                    <Badge variant="cyan">{MOCK_LIST.paper_count} papers</Badge>
                                </div>
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* Papers */}
                <div className="space-y-4">
                    {MOCK_PAPERS.map((paper, index) => (
                        <motion.div
                            key={paper.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <PaperCard paper={paper} />
                        </motion.div>
                    ))}
                </div>

                {/* CTA */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-8"
                >
                    <Card className="p-6 text-center bg-gradient-to-r from-neon-cyan/10 to-neon-violet/10 border-neon-cyan/30">
                        <h3 className="text-lg font-bold text-foreground mb-2">
                            Want personalized recommendations?
                        </h3>
                        <p className="text-foreground-muted mb-4">
                            Join PaperStream Intelligence and get AI-powered paper discovery tailored to your research interests.
                        </p>
                        <Button>
                            Get Started Free
                            <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                    </Card>
                </motion.div>
            </main>
        </div>
    );
}
