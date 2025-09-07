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
exports.JobApplicationTask = void 0;
const fs = __importStar(require("fs"));
class JobApplicationTask {
    constructor() {
        this.id = 'job_application';
        this.name = 'Job Application';
        this.description = 'Automate job application process';
    }
    async execute(page, context) {
        const logs = [];
        const jobData = context.jobData || {};
        const applicationUrl = context.applicationUrl || jobData.applicationUrl;
        if (!applicationUrl) {
            return {
                success: false,
                error: 'No application URL provided',
                logs: ['Application URL is required for job application']
            };
        }
        try {
            logs.push(`Starting job application process for: ${jobData.position || 'Unknown Position'}`);
            logs.push(`Application URL: ${applicationUrl}`);
            // Navigate to the application page
            await page.goto(applicationUrl, { waitUntil: 'networkidle2' });
            logs.push('Navigated to application page');
            // Fill out the application form
            const formResult = await this.fillApplicationForm(page, jobData);
            logs.push(...formResult.logs);
            if (!formResult.success) {
                return formResult;
            }
            // Upload resume if provided
            if (jobData.resumePath) {
                const uploadResult = await this.uploadResume(page, jobData.resumePath);
                logs.push(...uploadResult.logs);
            }
            // Upload cover letter if provided
            if (jobData.coverLetterPath) {
                const coverLetterResult = await this.uploadCoverLetter(page, jobData.coverLetterPath);
                logs.push(...coverLetterResult.logs);
            }
            // Submit the application (optional - controlled by context)
            if (context.submitApplication !== false) {
                const submitResult = await this.submitApplication(page);
                logs.push(...submitResult.logs);
            }
            logs.push('Job application process completed');
            return {
                success: true,
                data: {
                    jobData,
                    applicationUrl,
                    submitted: context.submitApplication !== false
                },
                logs
            };
        }
        catch (error) {
            logs.push(`Job application failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    async fillApplicationForm(page, jobData) {
        const logs = [];
        const formData = this.generateFormData(jobData);
        try {
            logs.push('Filling application form...');
            for (const [fieldName, value] of Object.entries(formData)) {
                try {
                    const selector = this.getFormSelector(fieldName);
                    await page.waitForSelector(selector, { timeout: 5000 });
                    await page.type(selector, value);
                    logs.push(`Filled ${fieldName}: ${value}`);
                }
                catch (error) {
                    logs.push(`Failed to fill ${fieldName}: ${error instanceof Error ? error.message : 'Unknown error'}`);
                }
            }
            return { success: true, logs };
        }
        catch (error) {
            logs.push(`Form filling failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    async uploadResume(page, resumePath) {
        const logs = [];
        try {
            if (!fs.existsSync(resumePath)) {
                throw new Error(`Resume file not found: ${resumePath}`);
            }
            const fileInputSelector = 'input[type="file"], input[accept*="pdf"], input[accept*="doc"]';
            await page.waitForSelector(fileInputSelector, { timeout: 5000 });
            const [fileChooser] = await Promise.all([
                page.waitForFileChooser(),
                page.click(fileInputSelector)
            ]);
            await fileChooser.accept([resumePath]);
            logs.push(`Resume uploaded: ${resumePath}`);
            return { success: true, logs };
        }
        catch (error) {
            logs.push(`Resume upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    async uploadCoverLetter(page, coverLetterPath) {
        const logs = [];
        try {
            if (!fs.existsSync(coverLetterPath)) {
                throw new Error(`Cover letter file not found: ${coverLetterPath}`);
            }
            const fileInputSelector = 'input[type="file"][accept*="pdf"], input[type="file"][accept*="doc"]';
            await page.waitForSelector(fileInputSelector, { timeout: 5000 });
            const [fileChooser] = await Promise.all([
                page.waitForFileChooser(),
                page.click(fileInputSelector)
            ]);
            await fileChooser.accept([coverLetterPath]);
            logs.push(`Cover letter uploaded: ${coverLetterPath}`);
            return { success: true, logs };
        }
        catch (error) {
            logs.push(`Cover letter upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    async submitApplication(page) {
        const logs = [];
        try {
            const submitSelectors = [
                'button[type="submit"]',
                'input[type="submit"]',
                'button:contains("Submit")',
                'button:contains("Apply")',
                'a:contains("Submit Application")'
            ];
            for (const selector of submitSelectors) {
                try {
                    await page.waitForSelector(selector, { timeout: 3000 });
                    await page.click(selector);
                    logs.push(`Application submitted using selector: ${selector}`);
                    return { success: true, logs };
                }
                catch (error) {
                    continue;
                }
            }
            throw new Error('No submit button found');
        }
        catch (error) {
            logs.push(`Application submission failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
                logs
            };
        }
    }
    generateFormData(jobData) {
        return {
            firstName: jobData.firstName || 'John',
            lastName: jobData.lastName || 'Doe',
            email: jobData.email || 'john.doe@example.com',
            phone: jobData.phone || '+1-555-123-4567',
            address: jobData.address || '123 Main St, City, State 12345',
            experience: jobData.experience || '5 years',
            education: jobData.education || 'Bachelor\'s Degree',
            skills: jobData.skills || 'JavaScript, TypeScript, React, Node.js',
            coverLetter: jobData.coverLetter || this.generateCoverLetter(jobData)
        };
    }
    generateCoverLetter(jobData) {
        return `Dear Hiring Manager,

I am writing to express my interest in the ${jobData.position || 'Software Engineer'} position at ${jobData.company || 'your company'}.

With my background in software development and passion for creating innovative solutions, I believe I would be a valuable addition to your team.

I look forward to discussing how my skills and experience can contribute to your organization.

Best regards,
${jobData.firstName || 'John'} ${jobData.lastName || 'Doe'}`;
    }
    getFormSelector(fieldName) {
        const selectors = [
            `input[name="${fieldName}"]`,
            `input[id="${fieldName}"]`,
            `textarea[name="${fieldName}"]`,
            `textarea[id="${fieldName}"]`,
            `[name="${fieldName}"]`,
            `[id="${fieldName}"]`
        ];
        return selectors.join(', ');
    }
    validate(context) {
        return !!(context.applicationUrl || (context.jobData && context.jobData.applicationUrl));
    }
}
exports.JobApplicationTask = JobApplicationTask;
//# sourceMappingURL=JobApplicationTask.js.map