import { CodeExecutionResult, PhoneMessage } from '@/types';

// Convert Twilio message to phone simulator message
function convertTwilioMessageToPhoneMessage(twilioMsg: any, index: number): PhoneMessage {
  const messageId = `sim-${Date.now()}-${index}`;
  const timestamp = twilioMsg.timestamp || new Date();
  
  // Determine message type based on Twilio parameters
  let messageType: 'text' | 'rcs' | 'carousel' = 'text';
  let content = twilioMsg.body || 'Message sent successfully';
  let metadata: any = undefined;
  
  // Handle RCS content templates
  if (twilioMsg.contentSid) {
    messageType = 'rcs';
    
    // Parse content variables for rich content
    if (twilioMsg.contentVariables) {
      try {
        const variables = typeof twilioMsg.contentVariables === 'string' 
          ? JSON.parse(twilioMsg.contentVariables) 
          : twilioMsg.contentVariables;
        
        // Handle carousel content (multiple cards/options)
        if (variables.routes || variables.cards || variables.options) {
          messageType = 'carousel';
          content = variables.intro || variables.message || 'Choose from the options below:';
          
          const items = variables.routes || variables.cards || variables.options || [];
          metadata = {
            cards: items.map((item: any, i: number) => ({
              title: item.title || item.name || `Option ${i + 1}`,
              description: item.description || item.details || item.info || '',
              actions: [{ 
                label: item.action || item.button || 'Select', 
                action: `select_${i}` 
              }]
            }))
          };
        }
        // Handle quick replies
        else if (variables.quickReplies || variables.buttons) {
          const replies = variables.quickReplies || variables.buttons || [];
          metadata = {
            quickReplies: Array.isArray(replies) ? replies : [replies]
          };
          // If there's also a message, use it as content
          if (variables.message) {
            content = variables.message;
          }
        }
        // Handle structured content with variables
        else {
          // If there's a direct message field, use it
          if (variables.message) {
            content = variables.message;
          }
          // Replace placeholders in content
          Object.keys(variables).forEach(key => {
            content = content.replace(new RegExp(`{{${key}}}`, 'g'), variables[key]);
            content = content.replace(new RegExp(`{${key}}`, 'g'), variables[key]);
          });
        }
      } catch (e) {
        console.warn('Failed to parse content variables:', e);
      }
    }
  }
  
  // Enhance content for common Twilio patterns
  if (content.includes('route') || content.includes('option')) {
    messageType = 'rcs';
    if (!metadata) {
      metadata = {
        quickReplies: ['More info', 'Continue', 'Cancel']
      };
    }
  }
  
  // Add emojis and formatting for common message types
  if (content.toLowerCase().includes('welcome') || content.toLowerCase().includes('hello')) {
    content = `👋 ${content}`;
  } else if (content.toLowerCase().includes('confirm') || content.toLowerCase().includes('success')) {
    content = `✅ ${content}`;
  } else if (content.toLowerCase().includes('error') || content.toLowerCase().includes('fail')) {
    content = `❌ ${content}`;
  } else if (content.toLowerCase().includes('bus') || content.toLowerCase().includes('transit')) {
    content = `🚌 ${content}`;
  } else if (content.toLowerCase().includes('ferry')) {
    content = `⛴️ ${content}`;
  } else if (content.toLowerCase().includes('metro') || content.toLowerCase().includes('train')) {
    content = `🚇 ${content}`;
  }
  
  return {
    id: messageId,
    type: messageType,
    content: content,
    timestamp: timestamp,
    sender: 'bot',
    metadata: metadata
  };
}

// Create a safe JavaScript execution environment
function createSafeExecutionContext() {
  const outputLines: string[] = [];
  const errorLines: string[] = [];
  const twilioMessages: any[] = [];
  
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
        if (options.contentVariables) {
          outputLines.push(`  ContentVariables: ${typeof options.contentVariables === 'string' ? options.contentVariables : JSON.stringify(options.contentVariables)}`);
        }
        
        // Store message details for phone simulation
        if (!twilioMessages) {
          twilioMessages.length = 0;
        }
        twilioMessages.push({
          to: options.to,
          from: options.from,
          body: options.body,
          contentSid: options.contentSid,
          contentVariables: options.contentVariables,
          timestamp: new Date()
        });
        
        return Promise.resolve({ sid: 'SM' + Math.random().toString(36).substr(2, 32) });
      }
    },
    content: {
      v1: {
        contents: {
          create: (options: any) => {
            outputLines.push(`📋 Twilio Content Template created:`);
            outputLines.push(`  FriendlyName: ${options.friendlyName || '[missing]'}`);
            outputLines.push(`  Language: ${options.language || '[missing]'}`);
            if (options.variables) {
              outputLines.push(`  Variables: ${JSON.stringify(options.variables, null, 2)}`);
            }
            if (options.types) {
              outputLines.push(`  Types: ${Object.keys(options.types).join(', ')}`);
            }
            
            const templateSid = 'HX' + Math.random().toString(36).substr(2, 32);
            outputLines.push(`  Generated SID: ${templateSid}`);
            
            return Promise.resolve({ 
              sid: templateSid,
              friendlyName: options.friendlyName,
              language: options.language
            });
          }
        }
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
        return (accountSid: string, authToken: string) => {
          outputLines.push(`🔐 Twilio client initialized with Account SID: ${accountSid}`);
          return mockTwilio;
        };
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
    // Global variables for Twilio code
    accountSid: 'ACxxxxx_workshop_demo_account',
    authToken: 'workshop_demo_token',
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
    errorLines,
    twilioMessages // Array to store Twilio messages for phone simulation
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
      'console', 'twilio', 'app', 'express', 'require', 'process', 'accountSid', 'authToken',
      'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
      'Date', 'Math', 'JSON', 'parseInt', 'parseFloat', 'isNaN',
      'Number', 'String', 'Boolean', 'Array', 'Object',
      'outputLines', 'errorLines', 'twilioMessages',
      `
      try {
        ${code}
        return { success: true, output: outputLines.join('\\n'), errors: errorLines, twilioMessages: twilioMessages };
      } catch (error) {
        errorLines.push(error.message);
        return { success: false, output: outputLines.join('\\n'), errors: errorLines, twilioMessages: twilioMessages };
      }
      `
    );

    // Execute the code
    const result = safeEval(
      context.console, context.twilio, context.app, context.express, context.require, context.process, context.accountSid, context.authToken,
      context.setTimeout, context.setInterval, context.clearTimeout, context.clearInterval,
      context.Date, context.Math, context.JSON, context.parseInt, context.parseFloat, context.isNaN,
      context.Number, context.String, context.Boolean, context.Array, context.Object,
      context.outputLines, context.errorLines, context.twilioMessages
    );

    if (!result.success) {
      return {
        success: false,
        error: result.errors.join('\n') || 'Unknown execution error'
      };
    }

    // Convert Twilio messages to phone simulator messages
    let phoneMessages: PhoneMessage[] = [];
    if (result.twilioMessages && result.twilioMessages.length > 0) {
      phoneMessages = result.twilioMessages.map((twilioMsg: any, index: number) => {
        return convertTwilioMessageToPhoneMessage(twilioMsg, index);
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
    case 'build-step-3-content-templates-overview':
      if (baseResult.success && (code.includes('createTwiliTransitTemplate') || code.includes('content.v1.contents.create'))) {
        // Extract dynamic content from the actual code
        let carouselContent = 'Hi John! Welcome to TwiliTransit! 🚎\n\nLet\'s get you to Downtown Station.';
        let tripStartTitle = 'Trip start';
        let tripStartDescription = 'Your trip starts from Union Square.';
        let tripEndTitle = 'Trip end';
        let tripEndDescription = 'Your trip ends at Downtown Station.';
        
        // Parse the template body text from code
        const bodyTextMatch = code.match(/text:\s*['"`]([^'"`]+)['"`]/);
        if (bodyTextMatch) {
          // Replace template variables with actual values from contentVariables
          let dynamicContent = bodyTextMatch[1];
          
          // Extract contentVariables from the code
          const variablesMatch = code.match(/contentVariables:\s*JSON\.stringify\(\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const variables: Record<string, string> = {};
            
            // Parse key-value pairs from contentVariables
            const varMatches = varsContent.matchAll(/(\d+):\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              variables[match[1]] = match[2];
            }
            
            // Replace template placeholders
            Object.keys(variables).forEach(key => {
              dynamicContent = dynamicContent.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), variables[key]);
            });
            
            carouselContent = dynamicContent;
          }
        }
        
        // Parse item titles and descriptions from code
        const tripStartTitleMatch = code.match(/id:\s*['"`]trip_start['"`][\s\S]*?title:\s*['"`]([^'"`]+)['"`]/);
        if (tripStartTitleMatch) {
          tripStartTitle = tripStartTitleMatch[1];
        }
        
        const tripStartDescMatch = code.match(/id:\s*['"`]trip_start['"`][\s\S]*?description:\s*['"`]([^'"`]+)['"`]/);
        if (tripStartDescMatch) {
          let desc = tripStartDescMatch[1];
          // Replace template variables in description
          const variablesMatch = code.match(/contentVariables:\s*JSON\.stringify\(\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/(\d+):\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              desc = desc.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          tripStartDescription = desc;
        }
        
        const tripEndTitleMatch = code.match(/id:\s*['"`]trip_end['"`][\s\S]*?title:\s*['"`]([^'"`]+)['"`]/);
        if (tripEndTitleMatch) {
          tripEndTitle = tripEndTitleMatch[1];
        }
        
        const tripEndDescMatch = code.match(/id:\s*['"`]trip_end['"`][\s\S]*?description:\s*['"`]([^'"`]+)['"`]/);
        if (tripEndDescMatch) {
          let desc = tripEndDescMatch[1];
          // Replace template variables in description
          const variablesMatch = code.match(/contentVariables:\s*JSON\.stringify\(\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/(\d+):\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              desc = desc.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          tripEndDescription = desc;
        }
        
        return {
          ...baseResult,
          output: `${baseResult.output}\n\n🎨 Content Template Created Successfully!\n✅ TwiliTransit Trip Planner template registered\n✅ RCS carousel message sent to virtual phone`,
          phoneMessages: [{
            id: '1',
            type: 'carousel',
            content: carouselContent,
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              cards: [
                {
                  title: tripStartTitle,
                  description: tripStartDescription,
                  imageUrl: 'https://forge-assets-5378.twil.io/twilitransit/trip-start.jpg',
                  actions: [
                    { label: 'Remind me 5 mins before', action: 'scene_1_reminder_bus' }
                  ]
                },
                {
                  title: tripEndTitle,
                  description: tripEndDescription,
                  imageUrl: 'https://forge-assets-5378.twil.io/twilitransit/trip-end.jpg',
                  actions: [
                    { label: 'Email me journey plan', action: 'scene_1_email_journey' }
                  ]
                }
              ]
            }
          }]
        };
      }
      break;
      
    case 'build-step-31-trip-planning-template':
    case 'build-step-3-1-trip-planning-template':
      if (baseResult.success && (code.includes('createTripPlanningTemplate') || code.includes('twilio/card'))) {
        // Extract dynamic content from the actual code
        let cardTitle = 'Hi Alex! 🚌 Welcome to TwiliTransit';
        let cardBody = 'Let\'s help you get to Signal City Market. Your journey starts at Main St. Bus Stop. Would you like a reminder 5 minutes before the bus arrives?';
        let actions = [
          { label: 'Yes, remind me', action: 'REMIND_YES' },
          { label: 'No thanks', action: 'REMIND_NO' }
        ];
        
        // Parse the card title from code
        const titleMatch = code.match(/title:\s*['"`]([^'"`]+)['"`]/);
        if (titleMatch) {
          let dynamicTitle = titleMatch[1];
          
          // Extract and apply variables
          const variablesMatch = code.match(/variables:\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/['"`](\d+)['"`]:\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              dynamicTitle = dynamicTitle.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          cardTitle = dynamicTitle;
        }
        
        // Parse the card body from code (improved regex to handle apostrophes and longer text)
        const bodyMatch = code.match(/body:\s*['"`]((?:[^'"`\\]|\\.)*?)['"`](?=\s*[,}])/);
        if (bodyMatch) {
          let dynamicBody = bodyMatch[1];
          
          // Extract and apply variables
          const variablesMatch = code.match(/variables:\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/['"`](\d+)['"`]:\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              dynamicBody = dynamicBody.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          cardBody = dynamicBody;
        }
        
        // Parse actions from code
        const actionsMatch = code.match(/actions:\s*\[([^\]]+)\]/s);
        if (actionsMatch) {
          const actionsContent = actionsMatch[1];
          const actionMatches = actionsContent.matchAll(/\{\s*type:\s*['"`]reply['"`],\s*title:\s*['"`]([^'"`]+)['"`],\s*payload:\s*['"`]([^'"`]+)['"`]\s*\}/g);
          const parsedActions = [];
          for (const match of actionMatches) {
            parsedActions.push({
              label: match[1],
              action: match[2]
            });
          }
          if (parsedActions.length > 0) {
            actions = parsedActions;
          }
        }
        
        return {
          ...baseResult,
          output: `${baseResult.output}\n\n🎯 Trip Planning Template Created!\n✅ Scene 1 template registered\n✅ RCS card message sent to virtual phone`,
          phoneMessages: [{
            id: '1',
            type: 'rcs',
            content: `${cardTitle}\n\n${cardBody}`,
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              quickReplies: actions.map(action => action.label)
            }
          }]
        };
      }
      break;
      
    case 'build-step-32-bus-boarding-template':
    case 'build-step-3-2-bus-boarding-template':
      if (baseResult.success && (code.includes('createBusReminderTemplate') || code.includes('scene2_bus_reminder'))) {
        // Extract dynamic content from the actual code
        let cardTitle = '🚌 Bus Alert for Alex';
        let cardBody = 'Your bus (#12) is arriving in 5 minutes at Bay 18. Let us know when you arrive!';
        let actions = [
          { label: 'Yes, I\'m here', action: 'ARRIVED_BUS' },
          { label: 'No, I changed my plans', action: 'CHANGED_PLANS' },
          { label: 'View Map & Boarding Pass', action: 'VIEW_MAP' }
        ];
        
        // Parse the card title from code
        const titleMatch = code.match(/title:\s*['"`]([^'"`]+)['"`]/);
        if (titleMatch) {
          let dynamicTitle = titleMatch[1];
          
          // Extract and apply variables
          const variablesMatch = code.match(/variables:\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/['"`](\d+)['"`]:\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              dynamicTitle = dynamicTitle.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          cardTitle = dynamicTitle;
        }
        
        // Parse the card body from code (improved regex to handle apostrophes and longer text)
        const bodyMatch = code.match(/body:\s*['"`]((?:[^'"`\\]|\\.)*?)['"`](?=\s*[,}])/);
        if (bodyMatch) {
          let dynamicBody = bodyMatch[1];
          
          // Extract and apply variables
          const variablesMatch = code.match(/variables:\s*\{([^}]+)\}/);
          if (variablesMatch) {
            const varsContent = variablesMatch[1];
            const varMatches = varsContent.matchAll(/['"`](\d+)['"`]:\s*['"`]([^'"`]+)['"`]/g);
            for (const match of varMatches) {
              dynamicBody = dynamicBody.replace(new RegExp(`\\{\\{${match[1]}\\}\\}`, 'g'), match[2]);
            }
          }
          cardBody = dynamicBody;
        }
        
        // Parse actions from code (handle both reply and url types)
        const actionsMatch = code.match(/actions:\s*\[([^\]]+)\]/s);
        if (actionsMatch) {
          const actionsContent = actionsMatch[1];
          const parsedActions = [];
          
          console.log('🔍 Debug - Actions content:', actionsContent);
          
          // Try to find individual action objects by splitting on closing braces
          const actionObjects = actionsContent.split(/\},\s*\{/).map((action, index, array) => {
            // Add back the braces that were removed by split
            if (index === 0) return action + '}';
            if (index === array.length - 1) return '{' + action;
            return '{' + action + '}';
          });
          
          console.log('🔍 Debug - Action objects:', actionObjects);
          
          for (const actionObj of actionObjects) {
            // Parse reply actions - match specific quote types separately
            let replyMatch = actionObj.match(/type:\s*"reply"[\s\S]*?title:\s*"([^"]*)"[\s\S]*?payload:\s*"([^"]+)"/);
            if (replyMatch) {
              console.log('🔍 Debug - Reply match found (double quotes):', replyMatch[1], '->', replyMatch[2]);
              parsedActions.push({
                label: replyMatch[1],
                action: replyMatch[2]
              });
              continue;
            }
            
            // Try single quotes
            replyMatch = actionObj.match(/type:\s*'reply'[\s\S]*?title:\s*'([^']*)'[\s\S]*?payload:\s*'([^']+)'/);
            if (replyMatch) {
              console.log('🔍 Debug - Reply match found (single quotes):', replyMatch[1], '->', replyMatch[2]);
              parsedActions.push({
                label: replyMatch[1],
                action: replyMatch[2]
              });
              continue;
            }
            
            // Parse URL actions - match specific quote types separately
            let urlMatch = actionObj.match(/type:\s*"url"[\s\S]*?title:\s*"([^"]*)"/);
            if (urlMatch) {
              console.log('🔍 Debug - URL match found (double quotes):', urlMatch[1]);
              parsedActions.push({
                label: urlMatch[1],
                action: 'VIEW_MAP'
              });
              continue;
            }
            
            // Try single quotes for URL
            urlMatch = actionObj.match(/type:\s*'url'[\s\S]*?title:\s*'([^']*)'/);
            if (urlMatch) {
              console.log('🔍 Debug - URL match found (single quotes):', urlMatch[1]);
              parsedActions.push({
                label: urlMatch[1],
                action: 'VIEW_MAP'
              });
            }
          }
          
          console.log('🔍 Debug - Total parsed actions:', parsedActions.length, parsedActions);
          
          if (parsedActions.length > 0) {
            actions = parsedActions;
          }
        }
        
        return {
          ...baseResult,
          output: `${baseResult.output}\n\n🚌 Bus Boarding Template Created!\n✅ Scene 2 template registered\n✅ RCS boarding notification sent to virtual phone`,
          phoneMessages: [{
            id: '1',
            type: 'rcs',
            content: `${cardTitle}\n\n${cardBody}`,
            timestamp: new Date(),
            sender: 'bot',
            metadata: {
              quickReplies: actions.map(action => action.label)
            }
          }]
        };
      }
      break;
      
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