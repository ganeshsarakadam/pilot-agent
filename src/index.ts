import { BrowserAIAgent } from './BrowserAIAgent';
import { AIAgentConfig, BrowserConfig } from './types';
import { Command } from 'commander';
import inquirer from 'inquirer';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const program = new Command();

program
  .name('browser-ai-agent')
  .description('AI-powered browser automation tool')
  .version('1.0.0');

program
  .command('search')
  .description('Perform a web search')
  .argument('<query>', 'Search query')
  .option('-e, --engine <engine>', 'Search engine (google, bing, duckduckgo)', 'google')
  .action(async (query: string, options: { engine: string }) => {
    await runSearch(query, options.engine);
  });

program
  .command('navigate')
  .description('Navigate to a URL')
  .argument('<url>', 'URL to navigate to')
  .action(async (url: string) => {
    await runNavigate(url);
  });

program
  .command('apply-job')
  .description('Apply for a job')
  .option('-u, --url <url>', 'Application URL')
  .option('-p, --position <position>', 'Job position')
  .option('-c, --company <company>', 'Company name')
  .action(async (options: { url?: string; position?: string; company?: string }) => {
    await runJobApplication(options);
  });

program
  .command('interactive')
  .description('Run in interactive mode')
  .action(async () => {
    await runInteractive();
  });

async function getAgentConfig(): Promise<{ aiConfig: AIAgentConfig; browserConfig: BrowserConfig }> {
  const aiConfig: AIAgentConfig = {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.OPENAI_MODEL || 'gpt-4',
    maxTokens: 2000,
    temperature: 0.7
  };

  const browserConfig: BrowserConfig = {
    headless: process.env.HEADLESS === 'true',
    timeout: parseInt(process.env.BROWSER_TIMEOUT || '30000'),
    userAgent: process.env.USER_AGENT || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: {
      width: 1920,
      height: 1080
    }
  };

  if (!aiConfig.apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is required');
  }

  return { aiConfig, browserConfig };
}

async function runSearch(query: string, engine: string): Promise<void> {
  try {
    const { aiConfig, browserConfig } = await getAgentConfig();
    const agent = new BrowserAIAgent(aiConfig, browserConfig);
    
    await agent.initialize();
    
    const results = await agent.searchAndExtract(query, {
      title: 'h3, h2, a',
      url: 'a',
      description: 'div, p, span'
    });
    
    console.log('\nSearch Results:');
    if (results[0]?.data?.searchResults) {
      results[0].data.searchResults.forEach((result: any, index: number) => {
        console.log(`${index + 1}. ${result.title}`);
        console.log(`   URL: ${result.url}`);
        console.log(`   Description: ${result.description}\n`);
      });
    }
    
    await agent.close();
  } catch (error) {
    console.error('Search failed:', error);
    process.exit(1);
  }
}

async function runNavigate(url: string): Promise<void> {
  try {
    const { aiConfig, browserConfig } = await getAgentConfig();
    const agent = new BrowserAIAgent(aiConfig, browserConfig);
    
    await agent.initialize();
    
    const results = await agent.executeTask(`Navigate to ${url}`);
    
    if (results.length > 0 && results[0]?.success) {
      const pageInfo = await agent.getPageInfo();
      console.log(`\nSuccessfully navigated to: ${pageInfo.url}`);
      console.log(`Page title: ${pageInfo.title}`);
    }
    
    await agent.close();
  } catch (error) {
    console.error('Navigation failed:', error);
    process.exit(1);
  }
}

async function runJobApplication(options: { url?: string; position?: string; company?: string }): Promise<void> {
  try {
    const { aiConfig, browserConfig } = await getAgentConfig();
    const agent = new BrowserAIAgent(aiConfig, browserConfig);
    
    await agent.initialize();
    
    // Get missing information interactively
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'url',
        message: 'Application URL:',
        default: options.url,
        when: !options.url
      },
      {
        type: 'input',
        name: 'position',
        message: 'Job position:',
        default: options.position,
        when: !options.position
      },
      {
        type: 'input',
        name: 'company',
        message: 'Company name:',
        default: options.company,
        when: !options.company
      }
    ]);
    
    const jobData = {
      applicationUrl: options.url || answers.url,
      position: options.position || answers.position,
      company: options.company || answers.company,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com'
    };
    
    const results = await agent.applyForJob(jobData);
    
    console.log('\nJob application completed!');
    
    await agent.close();
  } catch (error) {
    console.error('Job application failed:', error);
    process.exit(1);
  }
}

async function runInteractive(): Promise<void> {
  try {
    const { aiConfig, browserConfig } = await getAgentConfig();
    const agent = new BrowserAIAgent(aiConfig, browserConfig);
    
    await agent.initialize();
    console.log('🤖 Browser AI Agent is ready! Type "exit" to quit.\n');
    
    while (true) {
      const { task } = await inquirer.prompt([
        {
          type: 'input',
          name: 'task',
          message: 'What would you like me to do?',
          validate: (input: string) => input.trim().length > 0 || 'Please enter a task'
        }
      ]);
      
      if (task.toLowerCase() === 'exit') {
        break;
      }
      
      try {
        await agent.executeInteractiveTask(task);
      } catch (error) {
        console.error('Task failed:', error);
      }
      
      console.log('\n' + '='.repeat(50) + '\n');
    }
    
    await agent.close();
    console.log('Goodbye! 👋');
  } catch (error) {
    console.error('Interactive mode failed:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down gracefully...');
  process.exit(0);
});

// Run the CLI
if (require.main === module) {
  program.parse();
} 