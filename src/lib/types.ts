// Core types for PaperStream Intelligence

export interface User {
    id: string;
    email: string;
    display_name: string | null;
    research_domains: string[];
    keywords: string[];
    tier: 'community' | 'pro';
    created_at: string;
}

export interface Paper {
    id: string; // ArXiv ID
    title: string;
    abstract: string;
    authors: string[];
    categories: string[];
    published_at: string;
    pdf_url: string;
    arxiv_url: string;
    metadata?: Record<string, unknown>;
}

export interface PaperWithScore extends Paper {
    match_score: number; // 0-100
}

export interface SavedPaper {
    id: string;
    user_id: string;
    paper_id: string;
    folder_id: string | null;
    saved_at: string;
    paper: Paper;
}

export interface Folder {
    id: string;
    user_id: string;
    name: string;
    color: string;
    paper_count?: number;
    created_at: string;
}

export interface ReadingList {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    is_public: boolean;
    share_slug: string;
    paper_ids: string[];
    created_at: string;
}

export interface Interaction {
    id: string;
    user_id: string;
    paper_id: string;
    type: 'view' | 'save' | 'click' | 'share';
    reading_time_seconds?: number;
    created_at: string;
}

// Research domain options
export const RESEARCH_DOMAINS = [
    'Machine Learning',
    'Computer Vision',
    'Natural Language Processing',
    'Robotics',
    'Quantum Computing',
    'Cryptography',
    'Distributed Systems',
    'Human-Computer Interaction',
    'Computational Biology',
    'Graphics & Visualization',
    'Theory of Computation',
    'Databases',
    'Software Engineering',
    'Networks',
    'Security',
    'Operating Systems',
] as const;

export type ResearchDomain = typeof RESEARCH_DOMAINS[number];

// ArXiv category mappings
export const ARXIV_CATEGORIES: Record<string, string> = {
    'cs.AI': 'Artificial Intelligence',
    'cs.CL': 'Computation and Language',
    'cs.CV': 'Computer Vision',
    'cs.LG': 'Machine Learning',
    'cs.RO': 'Robotics',
    'cs.CR': 'Cryptography',
    'cs.DC': 'Distributed Computing',
    'cs.HC': 'Human-Computer Interaction',
    'cs.IT': 'Information Theory',
    'cs.NE': 'Neural & Evolutionary',
    'stat.ML': 'Statistics - ML',
    'quant-ph': 'Quantum Physics',
};
