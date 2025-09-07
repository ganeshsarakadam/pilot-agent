"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserAIAgent = void 0;
const AIAgent_1 = require("./agents/AIAgent");
const BrowserManager_1 = require("./browser/BrowserManager");
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
class BrowserAIAgent {
    constructor(aiConfig, browserConfig) {
        this.isInitialized = false;
        this.aiAgent = new AIAgent_1.AIAgent(aiConfig);
        this.browserManager = new BrowserManager_1.BrowserManager(browserConfig);
    }
    async initialize() {
        const spinner = (0, ora_1.default)('Initializing Browser AI Agent...').start();
        try {
            await this.browserManager.initialize();
            this.isInitialized = true;
            spinner.succeed('Browser AI Agent initialized successfully');
        }
        catch (error) {
            spinner.fail('Failed to initialize Browser AI Agent');
            throw error;
        }
    }
    async executeTask(userRequest, context = {}) {
        if (!this.isInitialized) {
            throw new Error('Browser AI Agent not initialized. Call initialize() first.');
        }
        const spinner = (0, ora_1.default)('Planning task with AI...').start();
        try {
            // Plan the task using AI
            const taskSteps = await this.aiAgent.planTask(userRequest);
            spinner.succeed(`AI planned ${taskSteps.length} steps`);
            console.log(chalk_1.default.blue('\n📋 Task Plan:'));
            taskSteps.forEach((step, index) => {
                console.log(chalk_1.default.cyan(`${index + 1}. ${step.description}`));
            });
            // Execute the task sequence
            const results = await this.browserManager.executeTaskSequence(taskSteps, context);
            // Log results
            this.logResults(results);
            return results;
        }
        catch (error) {
            spinner.fail('Task execution failed');
            console.error(chalk_1.default.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
            throw error;
        }
    }
    async executeInteractiveTask(userRequest, context = {}) {
        if (!this.isInitialized) {
            throw new Error('Browser AI Agent not initialized. Call initialize() first.');
        }
        console.log(chalk_1.default.blue('\n🤖 AI Agent: Planning your request...'));
        try {
            // Plan the task using AI
            const taskSteps = await this.aiAgent.planTask(userRequest);
            console.log(chalk_1.default.green(`\n✅ AI has planned ${taskSteps.length} steps:`));
            taskSteps.forEach((step, index) => {
                console.log(chalk_1.default.cyan(`  ${index + 1}. ${step.description}`));
            });
            // Execute each step with user confirmation
            const results = [];
            for (let i = 0; i < taskSteps.length; i++) {
                const step = taskSteps[i];
                if (!step)
                    continue;
                console.log(chalk_1.default.yellow(`\n🔄 Executing step ${i + 1}/${taskSteps.length}: ${step.description}`));
                const result = await this.browserManager.executeTask(step, context);
                results.push(result);
                if (result.success) {
                    console.log(chalk_1.default.green(`✅ Step ${i + 1} completed successfully`));
                    // Update context with result data
                    if (result.data) {
                        context = { ...context, ...result.data };
                    }
                }
                else {
                    console.log(chalk_1.default.red(`❌ Step ${i + 1} failed: ${result.error}`));
                    // Ask AI for guidance on next steps
                    const pageContent = await this.browserManager.getPageContent();
                    const nextSteps = await this.aiAgent.analyzePage(pageContent, step.description);
                    if (nextSteps.length > 0) {
                        console.log(chalk_1.default.blue('\n🤖 AI suggests alternative steps:'));
                        nextSteps.forEach((nextStep, index) => {
                            console.log(chalk_1.default.cyan(`  ${index + 1}. ${nextStep.description}`));
                        });
                    }
                    break;
                }
            }
            return results;
        }
        catch (error) {
            console.error(chalk_1.default.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
            throw error;
        }
    }
    async searchAndExtract(searchQuery, extractionSelectors) {
        const context = {
            searchQuery,
            selectors: extractionSelectors
        };
        const userRequest = `Search for "${searchQuery}" and extract the following data: ${Object.keys(extractionSelectors).join(', ')}`;
        return this.executeTask(userRequest, context);
    }
    async applyForJob(jobData) {
        const context = {
            jobData,
            applicationUrl: jobData.applicationUrl
        };
        const userRequest = `Apply for the ${jobData.position} position at ${jobData.company}`;
        return this.executeTask(userRequest, context);
    }
    async fillForm(formUrl, formData) {
        const context = {
            url: formUrl,
            formData
        };
        const userRequest = `Navigate to ${formUrl} and fill out the form with the provided data`;
        return this.executeTask(userRequest, context);
    }
    async getPageInfo() {
        if (!this.isInitialized) {
            throw new Error('Browser AI Agent not initialized. Call initialize() first.');
        }
        const url = await this.browserManager.getCurrentUrl();
        const currentPage = this.browserManager.getCurrentPage();
        const title = currentPage ? await currentPage.title() : '';
        const content = await this.browserManager.getPageText();
        return { url, title, content };
    }
    async takeScreenshot(filename) {
        if (!this.isInitialized) {
            throw new Error('Browser AI Agent not initialized. Call initialize() first.');
        }
        const context = {
            filename
        };
        const result = await this.browserManager.executeTask({
            type: 'screenshot',
            description: 'Take a screenshot',
            parameters: context
        }, context);
        if (result.success && result.screenshots && result.screenshots.length > 0) {
            return result.screenshots[0] || '';
        }
        throw new Error('Failed to take screenshot');
    }
    logResults(results) {
        console.log(chalk_1.default.blue('\n📊 Task Execution Results:'));
        let successCount = 0;
        let failureCount = 0;
        results.forEach((result, index) => {
            if (result.success) {
                successCount++;
                console.log(chalk_1.default.green(`✅ Step ${index + 1}: Success`));
                if (result.logs.length > 0) {
                    result.logs.forEach(log => console.log(chalk_1.default.gray(`   ${log}`)));
                }
            }
            else {
                failureCount++;
                console.log(chalk_1.default.red(`❌ Step ${index + 1}: Failed - ${result.error}`));
                if (result.logs.length > 0) {
                    result.logs.forEach(log => console.log(chalk_1.default.gray(`   ${log}`)));
                }
            }
        });
        console.log(chalk_1.default.blue(`\n📈 Summary: ${successCount} successful, ${failureCount} failed`));
    }
    async close() {
        if (this.isInitialized) {
            await this.browserManager.close();
            this.isInitialized = false;
            console.log(chalk_1.default.blue('Browser AI Agent closed'));
        }
    }
    isReady() {
        return this.isInitialized;
    }
}
exports.BrowserAIAgent = BrowserAIAgent;
//# sourceMappingURL=BrowserAIAgent.js.map