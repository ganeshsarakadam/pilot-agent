import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
import * as path from 'path';
import * as fs from 'fs';

export class ScreenshotTask implements BrowserTask {
  id = 'screenshot';
  name = 'Take Screenshot';
  description = 'Take a screenshot of the current page';

  async execute(page: Page, context: TaskContext): Promise<TaskResult> {
    const logs: string[] = [];
    const fullPage = context.fullPage !== false; // Default to true
    const selector = context.selector; // Optional: screenshot specific element
    const filename = context.filename || this.generateFilename();

    try {
      logs.push('Taking screenshot...');

      let screenshotPath: string;

      if (selector) {
        // Screenshot specific element
        await page.waitForSelector(selector, { timeout: 5000 });
        const element = await page.$(selector);
        if (!element) {
          throw new Error(`Element with selector "${selector}" not found`);
        }
        
        screenshotPath = path.join(process.cwd(), 'screenshots', filename);
        await element.screenshot({ path: screenshotPath });
        logs.push(`Screenshot taken of element: ${selector}`);
      } else {
        // Screenshot entire page
        screenshotPath = path.join(process.cwd(), 'screenshots', filename);
        await page.screenshot({ 
          path: screenshotPath,
          fullPage 
        });
        logs.push(`Screenshot taken of ${fullPage ? 'full page' : 'viewport'}`);
      }

      return {
        success: true,
        data: { 
          screenshotPath,
          filename,
          fullPage,
          selector
        },
        screenshots: [screenshotPath],
        logs
      };
    } catch (error) {
      logs.push(`Screenshot failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs
      };
    }
  }

  private generateFilename(): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return `screenshot_${timestamp}.png`;
  }

  validate(context: TaskContext): boolean {
    return true; // Screenshot task doesn't require specific parameters
  }
} 