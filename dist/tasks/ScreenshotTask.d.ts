import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class ScreenshotTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    private generateFilename;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=ScreenshotTask.d.ts.map