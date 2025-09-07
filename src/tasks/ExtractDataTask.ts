import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';

export class ExtractDataTask implements BrowserTask {
  id = 'extract_data';
  name = 'Extract Data';
  description = 'Extract specific data from the current page';

  async execute(page: Page, context: TaskContext): Promise<TaskResult> {
    const logs: string[] = [];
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

      const extractedData: Record<string, any> = {};

      for (const [key, selector] of Object.entries(selectors)) {
        try {
          const dataType = dataTypes[key] || 'text';
          const value = await this.extractValue(page, selector, dataType);
          extractedData[key] = value;
          logs.push(`Extracted ${key}: ${value}`);
        } catch (error) {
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
    } catch (error) {
      logs.push(`Data extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs
      };
    }
  }

  private async extractValue(page: Page, selector: string, dataType: string): Promise<any> {
    await page.waitForSelector(selector, { timeout: 5000 });

    switch (dataType.toLowerCase()) {
      case 'text':
        return await page.$eval(selector, (el: Element) => el.textContent?.trim() || '');

      case 'html':
        return await page.$eval(selector, (el: Element) => el.innerHTML);

      case 'href':
        return await page.$eval(selector, (el: Element) => (el as HTMLAnchorElement).href || '');

      case 'src':
        return await page.$eval(selector, (el: Element) => (el as HTMLImageElement).src || '');

      case 'value':
        return await page.$eval(selector, (el: Element) => (el as HTMLInputElement).value || '');

      case 'attribute':
        const attribute = selector.split('[')[1]?.split(']')[0]?.split('=')[0];
        if (!attribute) {
          throw new Error('Attribute name not specified in selector');
        }
        return await page.$eval(selector, (el: Element) => el.getAttribute(attribute) || '');

      case 'multiple':
        return await page.$$eval(selector, (elements: Element[]) => 
          elements.map(el => el.textContent?.trim() || '')
        );

      case 'table':
        return await page.$eval(selector, (table: Element) => {
          const tableElement = table as HTMLTableElement;
          const rows = Array.from(tableElement.rows);
          return rows.map(row => 
            Array.from(row.cells).map(cell => cell.textContent?.trim() || '')
          );
        });

      default:
        return await page.$eval(selector, (el: Element) => el.textContent?.trim() || '');
    }
  }

  validate(context: TaskContext): boolean {
    return !!(context.selectors && Object.keys(context.selectors).length > 0);
  }
} 