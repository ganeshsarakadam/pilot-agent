import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult } from '../types';
export declare class JobApplicationTask implements BrowserTask {
    id: string;
    name: string;
    description: string;
    execute(page: Page, context: TaskContext): Promise<TaskResult>;
    private fillApplicationForm;
    private uploadResume;
    private uploadCoverLetter;
    private submitApplication;
    private generateFormData;
    private generateCoverLetter;
    private getFormSelector;
    validate(context: TaskContext): boolean;
}
//# sourceMappingURL=JobApplicationTask.d.ts.map