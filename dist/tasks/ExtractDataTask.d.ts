import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class ExtractDataTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    private extractValue;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=ExtractDataTask.d.ts.map