"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtractDataTask = void 0;
class ExtractDataTask {
    constructor() {
        this.id = 'extract_data';
        this.name = 'Extract Data';
        this.description = 'Extract specific data from the current page';
    }
    async execute(page, context) {
        const logs = [];
        const selectors = context.selectors || {};
        const dataTypes = context.dataTypes || {};
        if (!selectors || Object.keys(selectors).length === 0) {
            return {
                success: false,
                error: 'No selectors provided for data extraction',
                logs: ['Selectors are required for data extraction']
            };
        }
        try {
            logs.push('Starting data extraction...');
            const extractedData = {};
            for (const [key, selector] of Object.entries(selectors)) {
                try {
                    const dataType = dataTypes[key] || 'text';
                    const value = await this.extractValue(page, selector, dataType);
                    extractedData[key] = value;
                    logs.push(`Extracted ${key}: ${value}`);
                }
                catch (error) {
                    logs.push(`Failed to extract ${key}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                    extractedData[key] = null;
                }
            }
            logs.push('Data extraction completed');
            return {
                success: true,
                data: {
                    extractedData,
                    selectors,
                    dataTypes
                },
                logs
            };
        }
        catch (error) {
            logs.push(`Data extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    async extractValue(page, selector, dataType) {
        await page.waitForSelector(selector, { timeout: 5000 });
        switch (dataType.toLowerCase()) {
            case 'text':
                return await page.$eval(selector, (el) => el.textContent?.trim() || '');
            case 'html':
                return await page.$eval(selector, (el) => el.innerHTML);
            case 'href':
                return await page.$eval(selector, (el) => el.href || '');
            case 'src':
                return await page.$eval(selector, (el) => el.src || '');
            case 'value':
                return await page.$eval(selector, (el) => el.value || '');
            case 'attribute':
                const attribute = selector.split('[')[1]?.split(']')[0]?.split('=')[0];
                if (!attribute) {
                    throw new Error('Attribute name not specified in selector');
                }
                return await page.$eval(selector, (el) => el.getAttribute(attribute) || '');
            case 'multiple':
                return await page.$$eval(selector, (elements) => elements.map(el => el.textContent?.trim() || ''));
            case 'table':
                return await page.$eval(selector, (table) => {
                    const tableElement = table;
                    const rows = Array.from(tableElement.rows);
                    return rows.map(row => Array.from(row.cells).map(cell => cell.textContent?.trim() || ''));
                });
            default:
                return await page.$eval(selector, (el) => el.textContent?.trim() || '');
        }
    }
    validate(context) {
        return !!(context.selectors && Object.keys(context.selectors).length > 0);
    }
}
exports.ExtractDataTask = ExtractDataTask;
//# sourceMappingURL=ExtractDataTask.js.map