import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class ScrollTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=ScrollTask.d.ts.map