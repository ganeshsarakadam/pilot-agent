import { AIAgentConfig, BrowserConfig, TaskResult, TaskContext } from './types';
export declare class BrowserAIAgent {
    private aiAgent;
    private browserManager;
    private isInitialized;
    constructor(aiConfig: AIAgentConfig, browserConfig: BrowserConfig);
    initialize(): Promise<void>;
    executeTask(userRequest: string, context?: TaskContext): Promise<TaskResult[]>;
    executeInteractiveTask(userRequest: string, context?: TaskContext): Promise<TaskResult[]>;
    searchAndExtract(searchQuery: string, extractionSelectors: Record<string, string>): Promise<TaskResult[]>;
    applyForJob(jobData: any): Promise<TaskResult[]>;
    fillForm(formUrl: string, formData: Record<string, string>): Promise<TaskResult[]>;
    getPageInfo(): Promise<{
        url: string;
        title: string;
        content: string;
    }>;
    takeScreenshot(filename?: string): Promise<string>;
    private logResults;
    close(): Promise<void>;
    isReady(): boolean;
}
//# sourceMappingURL=BrowserAIAgent.d.ts.map