import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class NavigateTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=NavigateTask.d.ts.map