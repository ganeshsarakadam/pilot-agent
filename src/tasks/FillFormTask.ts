import { Page } from 'puppeteer';
import { BrowserTask, TaskContext, TaskResult, WebFormData } from '../types';

export class FillFormTask implements BrowserTask {
  id = 'fill_form';
  name = 'Fill Form';
  description = 'Fill out web forms with provided data';

  async execute(page: Page, context: TaskContext): Promise<TaskResult> {
    const logs: string[] = [];
    const formData = context.formData || {};
    const selectors = context.selectors || {};

    if (!formData || Object.keys(formData).length === 0) {
      return {
        success: false,
        error: 'No form data provided',
        logs: ['Form data is required']
      };
    }

    try {
      logs.push('Starting form filling process');

      for (const [fieldName, fieldValue] of Object.entries(formData)) {
        const selector = selectors[fieldName] || this.generateSelector(fieldName);
        
        try {
          await this.fillField(page, selector, fieldValue, fieldName);
          logs.push(`Filled field: ${fieldName} with value: ${fieldValue}`);
        } catch (fieldError) {
          logs.push(`Failed to fill field ${fieldName}: ${fieldError instanceof Error ? fieldError.message : 'Unknown error'}`);
          // Continue with other fields
        }
      }

      logs.push('Form filling completed');

      return {
        success: true,
        data: { 
          filledFields: Object.keys(formData),
          formData 
        },
        logs
      };
    } catch (error) {
      logs.push(`Form filling failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        logs
      };
    }
  }

  private async fillField(page: Page, selector: string, value: string, fieldName: string): Promise<void> {
    // Wait for the element to be present
    await page.waitForSelector(selector, { timeout: 5000 });

    // Check the type of input field
    const inputType = await page.$eval(selector, (el: Element) => {
      if (el instanceof HTMLInputElement) {
        return el.type;
      }
      if (el instanceof HTMLTextAreaElement) {
        return 'textarea';
      }
      if (el instanceof HTMLSelectElement) {
        return 'select';
      }
      return 'text';
    });

    switch (inputType) {
      case 'checkbox':
        await page.$eval(selector, (el: Element) => {
          const inputEl = el as HTMLInputElement;
          if (value.toLowerCase() === 'true' || value === '1') {
            inputEl.checked = true;
          } else {
            inputEl.checked = false;
          }
        });
        break;

      case 'radio':
        await page.click(selector);
        break;

      case 'select':
        await page.select(selector, value);
        break;

      case 'textarea':
        await page.$eval(selector, (el: Element) => {
          const textareaEl = el as HTMLTextAreaElement;
          textareaEl.value = '';
          textareaEl.focus();
        });
        await page.type(selector, value);
        break;

      default:
        // For text, email, password, etc.
        await page.$eval(selector, (el: Element) => {
          const inputEl = el as HTMLInputElement;
          inputEl.value = '';
          inputEl.focus();
        });
        await page.type(selector, value);
        break;
    }

    // Trigger change event
    await page.$eval(selector, (el: Element) => {
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  private generateSelector(fieldName: string): string {
    // Common selector patterns for form fields
    const patterns = [
      `input[name="${fieldName}"]`,
      `input[id="${fieldName}"]`,
      `textarea[name="${fieldName}"]`,
      `textarea[id="${fieldName}"]`,
      `select[name="${fieldName}"]`,
      `select[id="${fieldName}"]`,
      `[name="${fieldName}"]`,
      `[id="${fieldName}"]`,
      `input[placeholder*="${fieldName}"]`,
      `textarea[placeholder*="${fieldName}"]`
    ];

    return patterns.join(', ');
  }

  validate(context: TaskContext): boolean {
    return !!(context.formData && Object.keys(context.formData).length > 0);
  }
} 