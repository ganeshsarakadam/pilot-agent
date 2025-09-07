import { AIAgentConfig, TaskStep } from '../types';
export declare class AIAgent {
    private openai;
    private config;
    constructor(config: AIAgentConfig);
    planTask(userRequest: string): Promise<TaskStep[]>;
    analyzePage(pageContent: string, currentTask: string): Promise<TaskStep[]>;
    generateFormData(formFields: string[], context: string): Promise<Record<string, string>>;
    private buildTaskPlanningPrompt;
    private buildPageAnalysisPrompt;
    private buildFormDataPrompt;
    private parseTaskSteps;
    private parseFormData;
}
//# sourceMappingURL=AIAgent.d.ts.map