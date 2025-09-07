import { Page } from 'puppeteer';
export interface BrowserTask {
    id: string;
    name: string;
    description: string;
    execute: (page: Page, context: TaskContext) => Promise<TaskResult>;
    validate?: (context: TaskContext) => boolean;
}
export interface TaskContext {
    [key: string]: any;
    url?: string;
    searchQuery?: string;
    formData?: Record<string, string>;
    selectors?: Record<string, string>;
    waitTime?: number;
}
export interface TaskResult {
    success: boolean;
    data?: any;
    error?: string;
    screenshots?: string[];
    logs: string[];
}
export interface AIAgentConfig {
    apiKey: string;
    model: string;
    maxTokens: number;
    temperature: number;
}
export interface BrowserConfig {
    headless: boolean;
    timeout: number;
    userAgent: string;
    viewport: {
        width: number;
        height: number;
    };
}
export interface JobApplicationData {
    company: string;
    position: string;
    location: string;
    requirements: string[];
    applicationUrl: string;
    resumePath?: string;
    coverLetterPath?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    address?: string;
    experience?: string;
    education?: string;
    skills?: string;
    coverLetter?: string;
}
export interface SearchResult {
    title: string;
    url: string;
    description: string;
    position: number;
}
export interface WebFormData {
    [fieldName: string]: {
        value: string;
        type: 'text' | 'email' | 'password' | 'textarea' | 'select' | 'checkbox' | 'radio';
        required?: boolean;
    };
}
export declare enum TaskType {
    SEARCH = "search",
    NAVIGATE = "navigate",
    FILL_FORM = "fill_form",
    CLICK = "click",
    SCROLL = "scroll",
    SCREENSHOT = "screenshot",
    EXTRACT_DATA = "extract_data",
    JOB_APPLICATION = "job_application"
}
export interface TaskStep {
    type: TaskType;
    description: string;
    parameters: Record<string, any>;
    expectedResult?: string;
}
//# sourceMappingURL=index.d.ts.map