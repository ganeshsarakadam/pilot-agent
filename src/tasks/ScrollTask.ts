import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';

export class ScrollTask implements BrowserTask {
  id = 'scroll';
  name = 'Scroll Page';
  description = 'Scroll the page in various directions';

  async execute(page: Page, context: TaskContext): Promise<TaskResult> {
    const logs: string[] = [];
    const direction = context.direction || 'down';
    const amount = context.amount || 1000;
    const waitTime = context.waitTime || 1000;

    try {
      logs.push(`Scrolling ${direction} by ${amount}px`);

      switch (direction.toLowerCase()) {
        case 'down':
          await page.evaluate((scrollAmount: number) => {
            window.scrollBy(0, scrollAmount);
          }, amount);
          break;

        case 'up':
          await page.evaluate((scrollAmount: number) => {
            window.scrollBy(0, -scrollAmount);
          }, amount);
          break;

        case 'left':
          await page.evaluate((scrollAmount: number) => {
            window.scrollBy(-scrollAmount, 0);
          }, amount);
          break;

        case 'right':
          await page.evaluate((scrollAmount: number) => {
            window.scrollBy(scrollAmount, 0);
          }, amount);
          break;

        case 'top':
          await page.evaluate(() => {
            window.scrollTo(0, 0);
          });
          break;

        case 'bottom':
          await page.evaluate(() => {
            window.scrollTo(0, document.body.scrollHeight);
          });
          break;

        default:
          throw new Error(`Invalid scroll direction: ${direction}`);
      }

      logs.push(`Scrolled ${direction} successfully`);

      // Wait for any dynamic content to load
      if (waitTime > 0) {
        await page.waitForTimeout(waitTime);
        logs.push(`Waited ${waitTime}ms after scrolling`);
      }

      return {
        success: true,
        data: { 
          direction,
          amount,
          scrollPosition: await page.evaluate(() => ({
            x: window.scrollX,
            y: window.scrollY
          }))
        },
        logs
      };
    } catch (error) {
      logs.push(`Scroll failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs
      };
    }
  }

  validate(context: TaskContext): boolean {
    const validDirections = ['up', 'down', 'left', 'right', 'top', 'bottom'];
    const direction = context.direction || 'down';
    return validDirections.includes(direction.toLowerCase());
  }
} 