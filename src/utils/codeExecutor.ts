import { CodeExecutionResult, PhoneMessage } from '@/types';

// Simulate code execution for the workshop
export async function executeCode(code: string): Promise<CodeExecutionResult> {
  // Simulate execution delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Basic syntax checking and simulation
  try {
    // Check for common syntax errors
    if (code.includes('twilio.messages.create') && !code.includes('from:')) {
      return {
        success: false,
        error: `Error: Missing required 'from' parameter in twilio.messages.create()
        
  at Object.create (/node_modules/twilio/lib/rest/api/v2010/account/message.js:123:15)
  at server.js:15:23
  
💡 Tip: Make sure to include the 'from' parameter with your Twilio phone number`
      };
    }

    if (code.includes('app.listen') && !code.includes('app.post')) {
      return {
        success: false,
        error: `Error: Server started but no webhook endpoints defined
        
💡 Tip: Add app.post('/webhook', ...) to handle incoming messages`
      };
    }

    // Simulate successful execution based on code content
    let output = '';
    let phoneMessages: PhoneMessage[] = [];

    if (code.includes('console.log')) {
      const matches = code.match(/console\.log\(['"`](.*?)['"`]\)/g);
      if (matches) {
        matches.forEach(match => {
          const message = match.match(/console\.log\(['"`](.*?)['"`]\)/)?.[1];
          if (message) {
            output += `${message}\n`;
          }
        });
      }
    }

    if (code.includes('app.listen')) {
      const portMatch = code.match(/app\.listen\((\d+)\)/);
      const port = portMatch ? portMatch[1] : '3000';
      output += `🚀 TwiliTransit server started on port ${port}\n`;
      output += `📱 Webhook endpoint: http://localhost:${port}/webhook\n`;
      output += `✅ Ready to receive Twilio webhooks\n`;
    }

    if (code.includes('twilio.messages.create')) {
      output += `📤 Message sent successfully!\n`;
      output += `💬 RCS message delivered to user\n`;
      
      // Generate simulated phone messages based on code
      if (code.includes('contentSid')) {
        phoneMessages.push({
          id: Date.now().toString(),
          type: 'rcs',
          content: 'Route options sent to your phone!',
          timestamp: new Date(),
          sender: 'bot',
          metadata: {
            quickReplies: ['Select Route', 'View Details', 'Cancel']
          }
        });
      } else {
        phoneMessages.push({
          id: Date.now().toString(),
          type: 'text',
          content: 'Message sent from your TwiliTransit app!',
          timestamp: new Date(),
          sender: 'bot'
        });
      }
    }

    if (code.includes('sendRouteOptions')) {
      output += `🗺️  Route options generated\n`;
      output += `📍 3 routes found: Express Bus, Mixed Transit, Rideshare\n`;
      
      phoneMessages = [{
        id: '1',
        type: 'carousel',
        content: 'Here are your route options:',
        timestamp: new Date(),
        sender: 'bot',
        metadata: {
          cards: [
            {
              title: 'Express Bus',
              description: '🚌 Direct • 35 min • $5.50',
              actions: [{ label: 'Select', action: 'select_express' }]
            },
            {
              title: 'Mixed Transit',
              description: '🚌⛴️🚇 Scenic • 45 min • $3.25',
              actions: [{ label: 'Select', action: 'select_mixed' }]
            }
          ]
        }
      }];
    }

    if (!output) {
      output = `✅ Code compiled successfully\n📝 No console output generated\n💡 Try adding console.log() statements to see output`;
    }

    return {
      success: true,
      output: output.trim(),
      phoneMessages: phoneMessages.length > 0 ? phoneMessages : undefined
    };

  } catch (error) {
    return {
      success: false,
      error: `SyntaxError: Unexpected token
      
  at Module._compile (internal/modules/cjs/loader.js:723:23)
  at server.js:1:1
  
💡 Tip: Check your JavaScript syntax and try again`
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