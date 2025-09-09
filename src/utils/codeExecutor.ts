import { CodeExecutionResult, PhoneMessage } from '@/types';

// Create a safe JavaScript execution environment
function createSafeExecutionContext() {
  const outputLines: string[] = [];
  const errorLines: string[] = [];
  
  // Create a safe console object that captures output
  const safeConsole = {
    log: (...args: any[]) => {
      const output = args.map(arg => {
        if (typeof arg === 'object') {
          try {
            return JSON.stringify(arg, null, 2);
          } catch {
            return '[Object]';
          }
        }
        return String(arg);
      }).join(' ');
      outputLines.push(output);
    },
    error: (...args: any[]) => {
      const output = args.map(arg => String(arg)).join(' ');
      errorLines.push(`Error: ${output}`);
    },
    warn: (...args: any[]) => {
      const output = args.map(arg => String(arg)).join(' ');
      outputLines.push(`Warning: ${output}`);
    },
    info: (...args: any[]) => {
      const output = args.map(arg => String(arg)).join(' ');
      outputLines.push(`Info: ${output}`);
    }
  };

  // Create mock Twilio objects for workshop simulation
  const mockTwilio = {
    messages: {
      create: (options: any) => {
        outputLines.push(`📤 Twilio message created:`);
        outputLines.push(`  To: ${options.to || '[missing]'}`);
        outputLines.push(`  From: ${options.from || '[missing]'}`);
        outputLines.push(`  Body: ${options.body || '[missing]'}`);
        if (options.contentSid) {
          outputLines.push(`  ContentSid: ${options.contentSid}`);
        }
        return Promise.resolve({ sid: 'SM' + Math.random().toString(36).substr(2, 32) });
      }
    }
  };

  // Create mock Express.js objects
  const mockApp = {
    listen: (port: number, callback?: () => void) => {
      outputLines.push(`🚀 Server listening on port ${port}`);
      if (callback) {
        try {
          callback();
        } catch (e) {
          errorLines.push(`Error in listen callback: ${e}`);
        }
      }
      return { close: () => {} };
    },
    post: (path: string, handler: any) => {
      outputLines.push(`📡 POST endpoint created: ${path}`);
      return mockApp;
    },
    get: (path: string, handler: any) => {
      outputLines.push(`📡 GET endpoint created: ${path}`);
      return mockApp;
    },
    use: (middleware: any) => {
      outputLines.push(`🔧 Middleware added`);
      return mockApp;
    }
  };

  // Create require function for common modules
  const mockRequire = (module: string) => {
    switch (module) {
      case 'express':
        return () => mockApp;
      case 'twilio':
        return () => mockTwilio;
      default:
        outputLines.push(`📦 Module loaded: ${module}`);
        return {};
    }
  };

  return {
    console: safeConsole,
    twilio: mockTwilio,
    app: mockApp,
    express: () => mockApp,
    require: mockRequire,
    process: {
      env: { NODE_ENV: 'development' }
    },
    setTimeout,
    setInterval,
    clearTimeout,
    clearInterval,
    Date,
    Math,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    Number,
    String,
    Boolean,
    Array,
    Object,
    outputLines,
    errorLines
  };
}

// Execute JavaScript code in a safe environment
export async function executeCode(code: string): Promise<CodeExecutionResult> {
  // Simulate execution delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  try {
    // Create safe execution context
    const context = createSafeExecutionContext();
    
    // Create a function that runs the code in the safe context
    const safeEval = new Function(
      'console', 'twilio', 'app', 'express', 'require', 'process',
      'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
      'Date', 'Math', 'JSON', 'parseInt', 'parseFloat', 'isNaN',
      'Number', 'String', 'Boolean', 'Array', 'Object',
      'outputLines', 'errorLines',
      `
      try {
        ${code}
        return { success: true, output: outputLines.join('\\n'), errors: errorLines };
      } catch (error) {
        errorLines.push(error.message);
        return { success: false, output: outputLines.join('\\n'), errors: errorLines };
      }
      `
    );

    // Execute the code
    const result = safeEval(
      context.console, context.twilio, context.app, context.express, context.require, context.process,
      context.setTimeout, context.setInterval, context.clearTimeout, context.clearInterval,
      context.Date, context.Math, context.JSON, context.parseInt, context.parseFloat, context.isNaN,
      context.Number, context.String, context.Boolean, context.Array, context.Object,
      context.outputLines, context.errorLines
    );

    if (!result.success) {
      return {
        success: false,
        error: result.errors.join('\n') || 'Unknown execution error'
      };
    }

    // Check for Twilio-specific patterns to generate phone messages
    let phoneMessages: PhoneMessage[] = [];
    if (code.includes('twilio.messages.create')) {
      phoneMessages.push({
        id: Date.now().toString(),
        type: 'text',
        content: 'Message sent from your code!',
        timestamp: new Date(),
        sender: 'bot'
      });
    }

    const output = result.output || 'Code executed successfully (no output)';

    return {
      success: true,
      output,
      phoneMessages: phoneMessages.length > 0 ? phoneMessages : undefined
    };

  } catch (error) {
    return {
      success: false,
      error: `JavaScript Error: ${error instanceof Error ? error.message : 'Unknown error'}\n\n💡 Check your syntax and try again`
    };
  }
}

// Simulate specific workshop scenarios
export async function executeWorkshopCode(stepId: string, code: string): Promise<CodeExecutionResult> {
  const baseResult = await executeCode(code);
  
  // Add step-specific enhancements
  switch (stepId) {
    case 'journey-stage-1':
      if (baseResult.success && code.includes('sendRouteOptions')) {
        return {
          ...baseResult,
          output: `${baseResult.output}\n\n🎉 Trip Planning Stage Complete!\n✅ User can now select from 3 route options`,
          phoneMessages: [{
            id: '1',
            type: 'carousel',
            content: 'I found 3 routes to the airport:',
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              cards: [
                {
                  title: 'Express Bus',
                  description: '🚌 Direct route • 35 min • $5.50',
                  actions: [{ label: 'Select Route', action: 'select_express' }]
                },
                {
                  title: 'Bus + Ferry + Metro',
                  description: '🚌⛴️🚇 Scenic • 45 min • $3.25',
                  actions: [{ label: 'Select Route', action: 'select_mixed' }]
                }
              ]
            }
          }]
        };
      }
      break;
      
    case 'journey-stage-2':
      if (baseResult.success && code.includes('sendBoardingInfo')) {
        return {
          ...baseResult,
          output: `${baseResult.output}\n\n🚌 Bus Boarding Stage Complete!\n✅ User notified of bus arrival and boarding instructions`,
          phoneMessages: [{
            id: '1',
            type: 'rcs',
            content: '🚌 Your bus arrives in 5 minutes at Stop #47. Have your ticket ready!',
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              quickReplies: ['I\'m on the bus', 'Running late', 'Need directions']
            }
          }]
        };
      }
      break;
  }
  
  return baseResult;
}