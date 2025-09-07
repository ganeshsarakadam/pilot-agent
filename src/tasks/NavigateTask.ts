import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';

export class NavigateTask implements BrowserTask {
  id = 'navigate';
  name = 'Navigate to URL';
  description = 'Navigate to a specific URL';

  async execute(page: Page, context: TaskContext): Promise<TaskResult> {
    const logs: string[] = [];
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
    } catch (error) {
      logs.push(`Navigation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs
      };
    }
  }

  validate(context: TaskContext): boolean {
    return !!context.url;
  }
} 