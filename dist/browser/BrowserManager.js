"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserManager = void 0;
const puppeteer_1 = __importDefault(require("puppeteer"));
const types_1 = require("../types");
const SearchTask_1 = require("../tasks/SearchTask");
const NavigateTask_1 = require("../tasks/NavigateTask");
const FillFormTask_1 = require("../tasks/FillFormTask");
const ClickTask_1 = require("../tasks/ClickTask");
const ScrollTask_1 = require("../tasks/ScrollTask");
const ScreenshotTask_1 = require("../tasks/ScreenshotTask");
const ExtractDataTask_1 = require("../tasks/ExtractDataTask");
const JobApplicationTask_1 = require("../tasks/JobApplicationTask");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class BrowserManager {
    constructor(config) {
        this.browser = null;
        this.page = null;
        this.tasks = new Map();
        this.config = config;
        this.screenshotDir = path.join(process.cwd(), 'screenshots');
        this.ensureScreenshotDir();
        this.initializeTasks();
    }
    ensureScreenshotDir() {
        if (!fs.existsSync(this.screenshotDir)) {
            fs.mkdirSync(this.screenshotDir, { recursive: true });
        }
    }
    initializeTasks() {
        this.tasks.set(types_1.TaskType.SEARCH, new SearchTask_1.SearchTask());
        this.tasks.set(types_1.TaskType.NAVIGATE, new NavigateTask_1.NavigateTask());
        this.tasks.set(types_1.TaskType.FILL_FORM, new FillFormTask_1.FillFormTask());
        this.tasks.set(types_1.TaskType.CLICK, new ClickTask_1.ClickTask());
        this.tasks.set(types_1.TaskType.SCROLL, new ScrollTask_1.ScrollTask());
        this.tasks.set(types_1.TaskType.SCREENSHOT, new ScreenshotTask_1.ScreenshotTask());
        this.tasks.set(types_1.TaskType.EXTRACT_DATA, new ExtractDataTask_1.ExtractDataTask());
        this.tasks.set(types_1.TaskType.JOB_APPLICATION, new JobApplicationTask_1.JobApplicationTask());
    }
    async initialize() {
        try {
            this.browser = await puppeteer_1.default.launch({
                headless: this.config.headless,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                    `--user-agent=${this.config.userAgent}`
                ],
                defaultViewport: this.config.viewport
            });
            this.page = await this.browser.newPage();
            await this.page.setUserAgent(this.config.userAgent);
            await this.page.setDefaultTimeout(this.config.timeout);
            // Set up page event listeners
            this.page.on('console', msg => console.log('Browser Console:', msg.text()));
            this.page.on('pageerror', error => console.error('Page Error:', error.message));
            console.log('Browser initialized successfully');
        }
        catch (error) {
            console.error('Failed to initialize browser:', error);
            throw error;
        }
    }
    async executeTask(taskStep, context = {}) {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        const task = this.tasks.get(taskStep.type);
        if (!task) {
            throw new Error(`Unknown task type: ${taskStep.type}`);
        }
        try {
            console.log(`Executing task: ${taskStep.description}`);
            const result = await task.execute(this.page, { ...context, ...taskStep.parameters });
            // Take a screenshot after each task
            const screenshotPath = await this.takeScreenshot(taskStep.type);
            result.screenshots = result.screenshots || [];
            result.screenshots.push(screenshotPath);
            console.log(`Task completed: ${taskStep.description}`);
            return result;
        }
        catch (error) {
            console.error(`Task failed: ${taskStep.description}`, error);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs: [`Task failed: ${taskStep.description}`]
            };
        }
    }
    async executeTaskSequence(taskSteps, context = {}) {
        const results = [];
        for (const taskStep of taskSteps) {
            const result = await this.executeTask(taskStep, context);
            results.push(result);
            if (!result.success) {
                console.error(`Task sequence stopped due to failure: ${taskStep.description}`);
                break;
            }
            // Update context with result data for next tasks
            if (result.data) {
                context = { ...context, ...result.data };
            }
        }
        return results;
    }
    async getPageContent() {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        return await this.page.content();
    }
    async getPageText() {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        return await this.page.evaluate(() => document.body.innerText);
    }
    async getCurrentUrl() {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        return this.page.url();
    }
    async waitForElement(selector, timeout = 5000) {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        await this.page.waitForSelector(selector, { timeout });
    }
    async waitForNavigation(timeout = 10000) {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        await this.page.waitForNavigation({ timeout });
    }
    async takeScreenshot(taskType) {
        if (!this.page) {
            throw new Error('Browser not initialized');
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `${taskType}_${timestamp}.png`;
        const filepath = path.join(this.screenshotDir, filename);
        await this.page.screenshot({
            path: filepath,
            fullPage: true
        });
        return filepath;
    }
    async close() {
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
            this.page = null;
            console.log('Browser closed');
        }
    }
    async createNewPage() {
        if (!this.browser) {
            throw new Error('Browser not initialized');
        }
        const newPage = await this.browser.newPage();
        await newPage.setUserAgent(this.config.userAgent);
        await newPage.setDefaultTimeout(this.config.timeout);
        return newPage;
    }
    async switchToPage(page) {
        this.page = page;
    }
    getCurrentPage() {
        return this.page;
    }
    isInitialized() {
        return this.browser !== null && this.page !== null;
    }
}
exports.BrowserManager = BrowserManager;
//# sourceMappingURL=BrowserManager.js.map