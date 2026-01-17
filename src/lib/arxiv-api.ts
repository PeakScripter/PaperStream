// ArXiv API client for fetching papers

import type { Paper } from './types';

const ARXIV_API_BASE = 'http://export.arxiv.org/api/query';

interface ArXivEntry {
    id: string;
    title: string;
    summary: string;
    author: { name: string }[] | { name: string };
    category: { '@_term': string }[] | { '@_term': string };
    published: string;
    link: { '@_href': string; '@_type'?: string }[];
}

function parseArxivXML(xmlText: string): ArXivEntry[] {
    // Simple XML parsing for ArXiv response
    const entries: ArXivEntry[] = [];
    const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
    let match;

    while ((match = entryRegex.exec(xmlText)) !== null) {
        const entryXml = match[1];

        const getId = (xml: string) => {
            const m = xml.match(/<id>([^<]+)<\/id>/);
            return m ? m[1].replace('http://arxiv.org/abs/', '') : '';
        };

        const getTitle = (xml: string) => {
            const m = xml.match(/<title>([\s\S]*?)<\/title>/);
            return m ? m[1].replace(/\s+/g, ' ').trim() : '';
        };

        const getSummary = (xml: string) => {
            const m = xml.match(/<summary>([\s\S]*?)<\/summary>/);
            return m ? m[1].replace(/\s+/g, ' ').trim() : '';
        };

        const getAuthors = (xml: string) => {
            const authors: string[] = [];
            const authorRegex = /<author>[\s\S]*?<name>([^<]+)<\/name>[\s\S]*?<\/author>/g;
            let authorMatch;
            while ((authorMatch = authorRegex.exec(xml)) !== null) {
                authors.push(authorMatch[1]);
            }
            return authors;
        };

        const getCategories = (xml: string) => {
            const cats: string[] = [];
            const catRegex = /<category[^>]*term="([^"]+)"/g;
            let catMatch;
            while ((catMatch = catRegex.exec(xml)) !== null) {
                cats.push(catMatch[1]);
            }
            return cats;
        };

        const getPublished = (xml: string) => {
            const m = xml.match(/<published>([^<]+)<\/published>/);
            return m ? m[1] : '';
        };

        const getLinks = (xml: string) => {
            const links: { pdf?: string; abstract?: string } = {};
            const pdfMatch = xml.match(/<link[^>]*href="([^"]*)"[^>]*title="pdf"/);
            if (pdfMatch) links.pdf = pdfMatch[1];
            const absMatch = xml.match(/<link[^>]*href="([^"]*abs[^"]*)"[^>]*type="text\/html"/);
            if (absMatch) links.abstract = absMatch[1];
            return links;
        };

        const id = getId(entryXml);
        const links = getLinks(entryXml);

        entries.push({
            id,
            title: getTitle(entryXml),
            summary: getSummary(entryXml),
            author: getAuthors(entryXml).map(name => ({ name })),
            category: getCategories(entryXml).map(term => ({ '@_term': term })),
            published: getPublished(entryXml),
            link: [
                { '@_href': links.abstract || `https://arxiv.org/abs/${id}`, '@_type': 'text/html' },
                { '@_href': links.pdf || `https://arxiv.org/pdf/${id}.pdf` },
            ],
        });
    }

    return entries;
}

export async function fetchArxivPapers(
    query: string,
    start: number = 0,
    maxResults: number = 20
): Promise<Paper[]> {
    const searchQuery = encodeURIComponent(query);
    const url = `${ARXIV_API_BASE}?search_query=${searchQuery}&start=${start}&max_results=${maxResults}&sortBy=submittedDate&sortOrder=descending`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`ArXiv API error: ${response.statusText}`);
        }

        const xmlText = await response.text();
        const entries = parseArxivXML(xmlText);

        return entries.map((entry): Paper => {
            const authors = Array.isArray(entry.author)
                ? entry.author.map((a) => a.name)
                : [entry.author.name];

            const categories = Array.isArray(entry.category)
                ? entry.category.map((c) => c['@_term'])
                : [entry.category['@_term']];

            const arxivId = entry.id.split('/').pop() || entry.id;
            const pdfLink = entry.link.find((l) => l['@_href']?.includes('pdf'));
            const absLink = entry.link.find((l) => l['@_type'] === 'text/html');

            return {
                id: arxivId,
                title: entry.title,
                abstract: entry.summary,
                authors,
                categories,
                published_at: entry.published,
                pdf_url: pdfLink?.['@_href'] || `https://arxiv.org/pdf/${arxivId}.pdf`,
                arxiv_url: absLink?.['@_href'] || `https://arxiv.org/abs/${arxivId}`,
            };
        });
    } catch (error) {
        console.error('Error fetching ArXiv papers:', error);
        throw error;
    }
}

// Fetch papers by category
export async function fetchPapersByCategory(
    categories: string[],
    maxResults: number = 50
): Promise<Paper[]> {
    const categoryQuery = categories.map((cat) => `cat:${cat}`).join(' OR ');
    return fetchArxivPapers(categoryQuery, 0, maxResults);
}

// Fetch papers by keywords
export async function fetchPapersByKeywords(
    keywords: string[],
    maxResults: number = 50
): Promise<Paper[]> {
    const keywordQuery = keywords
        .map((kw) => `all:${kw}`)
        .join(' OR ');
    return fetchArxivPapers(keywordQuery, 0, maxResults);
}
