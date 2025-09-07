import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class FillFormTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    private fillField;
    private generateSelector;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=FillFormTask.d.ts.map