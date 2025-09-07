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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScreenshotTask = void 0;
const path = __importStar(require("path"));
class ScreenshotTask {
    constructor() {
        this.id = 'screenshot';
        this.name = 'Take Screenshot';
        this.description = 'Take a screenshot of the current page';
    }
    async execute(page, context) {
        const logs = [];
        const fullPage = context.fullPage !== false; // Default to true
        const selector = context.selector; // Optional: screenshot specific element
        const filename = context.filename || this.generateFilename();
        try {
            logs.push('Taking screenshot...');
            let screenshotPath;
            if (selector) {
                // Screenshot specific element
                await page.waitForSelector(selector, { timeout: 5000 });
                const element = await page.$(selector);
                if (!element) {
                    throw new Error(`Element with selector "${selector}" not found`);
                }
                screenshotPath = path.join(process.cwd(), 'screenshots', filename);
                await element.screenshot({ path: screenshotPath });
                logs.push(`Screenshot taken of element: ${selector}`);
            }
            else {
                // Screenshot entire page
                screenshotPath = path.join(process.cwd(), 'screenshots', filename);
                await page.screenshot({
                    path: screenshotPath,
                    fullPage
                });
                logs.push(`Screenshot taken of ${fullPage ? 'full page' : 'viewport'}`);
            }
            return {
                success: true,
                data: {
                    screenshotPath,
                    filename,
                    fullPage,
                    selector
                },
                screenshots: [screenshotPath],
                logs
            };
        }
        catch (error) {
            logs.push(`Screenshot failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    generateFilename() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        return `screenshot_${timestamp}.png`;
    }
    validate(context) {
        return true; // Screenshot task doesn't require specific parameters
    }
}
exports.ScreenshotTask = ScreenshotTask;
//# sourceMappingURL=ScreenshotTask.js.map