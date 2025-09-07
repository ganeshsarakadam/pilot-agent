import puppeteer, { Browser, Page, BrowserContext } from 'puppeteer';
import { BrowserConfig, TaskStep, TaskType, TaskResult, TaskContext } from '../types';
import { SearchTask } from '../tasks/SearchTask';
import { NavigateTask } from '../tasks/NavigateTask';
import { FillFormTask } from '../tasks/FillFormTask';
import { ClickTask } from '../tasks/ClickTask';
import { ScrollTask } from '../tasks/ScrollTask';
import { ScreenshotTask } from '../tasks/ScreenshotTask';
import { ExtractDataTask } from '../tasks/ExtractDataTask';
import { JobApplicationTask } from '../tasks/JobApplicationTask';
import { BrowserTask } from '../types';
import * as path from 'path';
import * as fs from 'fs';

export class BrowserManager {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private config: BrowserConfig;
  private tasks: Map<TaskType, BrowserTask> = new Map();
  private screenshotDir: string;

  constructor(config: BrowserConfig) {
    this.config = config;
    this.screenshotDir = path.join(process.cwd(), 'screenshots');
    this.ensureScreenshotDir();
    this.initializeTasks();
  }

  private ensureScreenshotDir(): void {
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }
  }

  private initializeTasks(): void {
    this.tasks.set(TaskType.SEARCH, new SearchTask());
    this.tasks.set(TaskType.NAVIGATE, new NavigateTask());
    this.tasks.set(TaskType.FILL_FORM, new FillFormTask());
    this.tasks.set(TaskType.CLICK, new ClickTask());
    this.tasks.set(TaskType.SCROLL, new ScrollTask());
    this.tasks.set(TaskType.SCREENSHOT, new ScreenshotTask());
    this.tasks.set(TaskType.EXTRACT_DATA, new ExtractDataTask());
    this.tasks.set(TaskType.JOB_APPLICATION, new JobApplicationTask());
  }

  async initialize(): Promise<void> {
    try {
      this.browser = await puppeteer.launch({
        headless: this.config.headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          `--user-agent=${this.config.userAgent}`
        ],
        defaultViewport: this.config.viewport
      });

      this.page = await this.browser.newPage();
      await this.page.setUserAgent(this.config.userAgent);
      await this.page.setDefaultTimeout(this.config.timeout);

      // Set up page event listeners
      this.page.on('console', msg => console.log('Browser Console:', msg.text()));
      this.page.on('pageerror', error => console.error('Page Error:', error.message));

      console.log('Browser initialized successfully');
    } catch (error) {
      console.error('Failed to initialize browser:', error);
      throw error;
    }
  }

  async executeTask(taskStep: TaskStep, context: TaskContext = {}): Promise<TaskResult> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    const task = this.tasks.get(taskStep.type);
    if (!task) {
      throw new Error(`Unknown task type: ${taskStep.type}`);
    }

    try {
      console.log(`Executing task: ${taskStep.description}`);
      const result = await task.execute(this.page, { ...context, ...taskStep.parameters });
      
      // Take a screenshot after each task
      const screenshotPath = await this.takeScreenshot(taskStep.type);
      result.screenshots = result.screenshots || [];
      result.screenshots.push(screenshotPath);
      
      console.log(`Task completed: ${taskStep.description}`);
      return result;
    } catch (error) {
      console.error(`Task failed: ${taskStep.description}`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs: [`Task failed: ${taskStep.description}`]
      };
    }
  }

  async executeTaskSequence(taskSteps: TaskStep[], context: TaskContext = {}): Promise<TaskResult[]> {
    const results: TaskResult[] = [];
    
    for (const taskStep of taskSteps) {
      const result = await this.executeTask(taskStep, context);
      results.push(result);
      
      if (!result.success) {
        console.error(`Task sequence stopped due to failure: ${taskStep.description}`);
        break;
      }
      
      // Update context with result data for next tasks
      if (result.data) {
        context = { ...context, ...result.data };
      }
    }
    
    return results;
  }

  async getPageContent(): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    return await this.page.content();
  }

  async getPageText(): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    return await this.page.evaluate(() => document.body.innerText);
  }

  async getCurrentUrl(): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    return this.page.url();
  }

  async waitForElement(selector: string, timeout: number = 5000): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    await this.page.waitForSelector(selector, { timeout });
  }

  async waitForNavigation(timeout: number = 10000): Promise<void> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    await this.page.waitForNavigation({ timeout });
  }

  private async takeScreenshot(taskType: string): Promise<string> {
    if (!this.page) {
      throw new Error('Browser not initialized');
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${taskType}_${timestamp}.png`;
    const filepath = path.join(this.screenshotDir, filename);
    
    await this.page.screenshot({ 
      path: filepath, 
      fullPage: true 
    });
    
    return filepath;
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      console.log('Browser closed');
    }
  }

  async createNewPage(): Promise<Page> {
    if (!this.browser) {
      throw new Error('Browser not initialized');
    }

    const newPage = await this.browser.newPage();
    await newPage.setUserAgent(this.config.userAgent);
    await newPage.setDefaultTimeout(this.config.timeout);
    return newPage;
  }

  async switchToPage(page: Page): Promise<void> {
    this.page = page;
  }

  getCurrentPage(): Page | null {
    return this.page;
  }

  isInitialized(): boolean {
    return this.browser !== null && this.page !== null;
  }
} 