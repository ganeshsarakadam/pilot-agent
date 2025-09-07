"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchTask = void 0;
class SearchTask {
    constructor() {
        this.id = 'search';
        this.name = 'Web Search';
        this.description = 'Perform a web search using various search engines';
    }
    async execute(page, context) {
        const logs = [];
        const query = context.searchQuery || context.query;
        const searchEngine = context.searchEngine || 'google';
        if (!query) {
            return {
                success: false,
                error: 'No search query provided',
                logs: ['Search query is required']
            };
        }
        try {
            logs.push(`Starting search for: "${query}" on ${searchEngine}`);
            // Navigate to search engine
            const searchUrl = this.getSearchUrl(searchEngine, query);
            await page.goto(searchUrl, { waitUntil: 'networkidle2' });
            logs.push(`Navigated to ${searchUrl}`);
            // Wait for search results to load
            await page.waitForSelector(this.getResultsSelector(searchEngine), { timeout: 10000 });
            logs.push('Search results loaded');
            // Extract search results
            const results = await this.extractSearchResults(page, searchEngine);
            logs.push(`Extracted ${results.length} search results`);
            return {
                success: true,
                data: { searchResults: results, query, searchEngine },
                logs
            };
        }
        catch (error) {
            logs.push(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    getSearchUrl(searchEngine, query) {
        const encodedQuery = encodeURIComponent(query);
        switch (searchEngine.toLowerCase()) {
            case 'google':
                return `https://www.google.com/search?q=${encodedQuery}`;
            case 'bing':
                return `https://www.bing.com/search?q=${encodedQuery}`;
            case 'duckduckgo':
                return `https://duckduckgo.com/?q=${encodedQuery}`;
            case 'yahoo':
                return `https://search.yahoo.com/search?p=${encodedQuery}`;
            default:
                return `https://www.google.com/search?q=${encodedQuery}`;
        }
    }
    getResultsSelector(searchEngine) {
        switch (searchEngine.toLowerCase()) {
            case 'google':
                return 'div.g, div[data-sokoban-container]';
            case 'bing':
                return 'li.b_algo';
            case 'duckduckgo':
                return 'article';
            case 'yahoo':
                return 'div.algo';
            default:
                return 'div.g, div[data-sokoban-container]';
        }
    }
    async extractSearchResults(page, searchEngine) {
        const results = [];
        try {
            const resultElements = await page.$$(this.getResultsSelector(searchEngine));
            for (let i = 0; i < Math.min(resultElements.length, 10); i++) {
                const element = resultElements[i];
                try {
                    if (!element)
                        continue;
                    const title = await element.$eval('h3, h2, a', (el) => el.textContent?.trim() || '');
                    const url = await element.$eval('a', (el) => el.href || '');
                    const description = await element.$eval('div, p, span', (el) => el.textContent?.trim() || '');
                    if (title && url) {
                        results.push({
                            title,
                            url,
                            description,
                            position: i + 1
                        });
                    }
                }
                catch (elementError) {
                    // Skip elements that don't have the expected structure
                    continue;
                }
            }
        }
        catch (error) {
            console.error('Error extracting search results:', error);
        }
        return results;
    }
    validate(context) {
        return !!(context.searchQuery || context.query);
    }
}
exports.SearchTask = SearchTask;
//# sourceMappingURL=SearchTask.js.map