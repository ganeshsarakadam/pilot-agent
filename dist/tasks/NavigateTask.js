"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NavigateTask = void 0;
class NavigateTask {
    constructor() {
        this.id = 'navigate';
        this.name = 'Navigate to URL';
        this.description = 'Navigate to a specific URL';
    }
    async execute(page, context) {
        const logs = [];
        const url = context.url;
        if (!url) {
            return {
                success: false,
                error: 'No URL provided',
                logs: ['URL is required for navigation']
            };
        }
        try {
            logs.push(`Navigating to: ${url}`);
            // Navigate to the URL
            await page.goto(url, {
                waitUntil: 'networkidle2',
                timeout: context.waitTime || 30000
            });
            logs.push('Navigation completed successfully');
            // Get the final URL (in case of redirects)
            const finalUrl = page.url();
            logs.push(`Final URL: ${finalUrl}`);
            return {
                success: true,
                data: {
                    originalUrl: url,
                    finalUrl,
                    title: await page.title()
                },
                logs
            };
        }
        catch (error) {
            logs.push(`Navigation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    validate(context) {
        return !!context.url;
    }
}
exports.NavigateTask = NavigateTask;
//# sourceMappingURL=NavigateTask.js.map