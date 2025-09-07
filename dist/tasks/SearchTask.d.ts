import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class SearchTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    private getSearchUrl;
    private getResultsSelector;
    private extractSearchResults;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=SearchTask.d.ts.map