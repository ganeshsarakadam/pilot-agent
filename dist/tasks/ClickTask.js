"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClickTask = void 0;
class ClickTask {
    constructor() {
        this.id = 'click';
        this.name = 'Click Element';
        this.description = 'Click on a specific element on the page';
    }
    async execute(page, context) {
        const logs = [];
        const selector = context.selector;
        const waitForNavigation = context.waitForNavigation || false;
        if (!selector) {
            return {
                success: false,
                error: 'No selector provided',
                logs: ['Selector is required for clicking']
            };
        }
        try {
            logs.push(`Attempting to click element: ${selector}`);
            // Wait for the element to be present
            await page.waitForSelector(selector, { timeout: 10000 });
            logs.push('Element found and ready');
            // Click the element
            if (waitForNavigation) {
                await Promise.all([
                    page.waitForNavigation({ waitUntil: 'networkidle2' }),
                    page.click(selector)
                ]);
                logs.push('Clicked element and waited for navigation');
            }
            else {
                await page.click(selector);
                logs.push('Clicked element successfully');
            }
            return {
                success: true,
                data: {
                    selector,
                    clicked: true,
                    newUrl: page.url()
                },
                logs
            };
        }
        catch (error) {
            logs.push(`Click failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    validate(context) {
        return !!context.selector;
    }
}
exports.ClickTask = ClickTask;
//# sourceMappingURL=ClickTask.js.map