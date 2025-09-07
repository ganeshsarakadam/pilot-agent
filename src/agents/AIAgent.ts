import OpenAI from 'openai';
import { AIAgentConfig, TaskStep, TaskType, TaskContext } from '../types';

export class AIAgent {
  private openai: OpenAI;
  private config: AIAgentConfig;

  constructor(config: AIAgentConfig) {
    this.config = config;
    this.openai = new OpenAI({
      apiKey: config.apiKey,
    });
  }

  async planTask(userRequest: string): Promise<TaskStep[]> {
    const prompt = this.buildTaskPlanningPrompt(userRequest);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: this.config.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert browser automation specialist. Your job is to break down user requests into specific browser automation steps.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI agent');
      }

      return this.parseTaskSteps(content);
    } catch (error) {
      console.error('Error planning task:', error);
      throw new Error(`Failed to plan task: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async analyzePage(pageContent: string, currentTask: string): Promise<TaskStep[]> {
    const prompt = this.buildPageAnalysisPrompt(pageContent, currentTask);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: this.config.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert web page analyzer. Analyze the page content and suggest the next steps for browser automation.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI agent');
      }

      return this.parseTaskSteps(content);
    } catch (error) {
      console.error('Error analyzing page:', error);
      throw new Error(`Failed to analyze page: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateFormData(formFields: string[], context: string): Promise<Record<string, string>> {
    const prompt = this.buildFormDataPrompt(formFields, context);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: this.config.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert at filling out web forms. Generate appropriate data for the given form fields.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI agent');
      }

      return this.parseFormData(content);
    } catch (error) {
      console.error('Error generating form data:', error);
      throw new Error(`Failed to generate form data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private buildTaskPlanningPrompt(userRequest: string): string {
    return `
Please break down the following user request into specific browser automation steps:

User Request: "${userRequest}"

Available task types:
- search: Perform a web search
- navigate: Navigate to a specific URL
- fill_form: Fill out web forms
- click: Click on elements
- scroll: Scroll the page
- screenshot: Take screenshots
- extract_data: Extract specific data from the page
- job_application: Apply for a job

Please respond with a JSON array of task steps. Each step should have:
- type: The task type
- description: What this step does
- parameters: Required parameters for the step
- expectedResult: What should happen after this step

Example format:
[
  {
    "type": "search",
    "description": "Search for software engineering jobs",
    "parameters": {
      "query": "software engineer jobs",
      "searchEngine": "google"
    },
    "expectedResult": "Search results page loaded"
  }
]
`;
  }

  private buildPageAnalysisPrompt(pageContent: string, currentTask: string): string {
    return `
Analyze the following page content and suggest the next browser automation steps for the current task.

Current Task: "${currentTask}"

Page Content (first 2000 characters):
${pageContent.substring(0, 2000)}...

Please suggest the next steps in JSON format as described in the task planning prompt.
`;
  }

  private buildFormDataPrompt(formFields: string[], context: string): string {
    return `
Generate appropriate form data for the following fields. Consider the context when generating realistic data.

Context: "${context}"

Form Fields: ${formFields.join(', ')}

Please respond with a JSON object where keys are field names and values are the generated data.

Example:
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com"
}
`;
  }

  private parseTaskSteps(content: string): TaskStep[] {
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }

      const steps = JSON.parse(jsonMatch[0]);
      return steps.map((step: any) => ({
        type: step.type as TaskType,
        description: step.description,
        parameters: step.parameters || {},
        expectedResult: step.expectedResult
      }));
    } catch (error) {
      console.error('Error parsing task steps:', error);
      throw new Error(`Failed to parse task steps: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseFormData(content: string): Record<string, string> {
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in response');
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      console.error('Error parsing form data:', error);
      throw new Error(`Failed to parse form data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
} 