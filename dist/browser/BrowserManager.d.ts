import { Page } from 'puppeteer';
import { BrowserConfig, TaskStep, TaskResult, TaskContext } from '../types';
export declare class BrowserManager {
    private browser;
    private page;
    private config;
    private tasks;
    private screenshotDir;
    constructor(config: BrowserConfig);
    private ensureScreenshotDir;
    private initializeTasks;
    initialize(): Promise<void>;
    executeTask(taskStep: TaskStep, context?: TaskContext): Promise<TaskResult>;
    executeTaskSequence(taskSteps: TaskStep[], context?: TaskContext): Promise<TaskResult[]>;
    getPageContent(): Promise<string>;
    getPageText(): Promise<string>;
    getCurrentUrl(): Promise<string>;
    waitForElement(selector: string, timeout?: number): Promise<void>;
    waitForNavigation(timeout?: number): Promise<void>;
    private takeScreenshot;
    close(): Promise<void>;
    createNewPage(): Promise<Page>;
    switchToPage(page: Page): Promise<void>;
    getCurrentPage(): Page | null;
    isInitialized(): boolean;
}
//# sourceMappingURL=BrowserManager.d.ts.map