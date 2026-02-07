import Parser from 'rss-parser';

const parser = new Parser();

export interface NewsItem {
    title: string;
    link: string;
    pubDate: string;
    source: string;
}

export async function fetchNews(url: string): Promise<NewsItem[]> {
    try {
        const feed = await parser.parseURL(url);
        // Limit to top 3 items as per instructions
        return feed.items.slice(0, 3).map((item) => ({
            title: item.title || 'No Title',
            link: item.link || '#',
            pubDate: item.pubDate || '',
            source: item.contentSnippet || '',
        }));
    } catch (error) {
        console.error('Error fetching RSS feed:', error);
        return [];
    }
}
