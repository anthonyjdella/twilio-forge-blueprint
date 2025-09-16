// Template Code Configuration
// Add or modify template codes for specific workshop steps here

export interface TemplateCodeConfig {
  stepId: string;
  language: string;
  code: string;
  description?: string;
}

export const TEMPLATE_CODES: TemplateCodeConfig[] = [
  // Build Step 1: RCS Sender Setup
  {
    stepId: 'build-step-1-set-up-rcs-sender-and-messaging-service',
    language: 'javascript',
    code: `// Build Step 1: Set up RCS Sender and Messaging Service
const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function setupRCSAndSendWelcome() {
  console.log('🚀 Setting up TwiliTransit RCS Service...');

  try {
    // Step 1: Create Messaging Service (RCS Sender setup is done via Console)
    const messagingService = await client.messaging.v1.services.create({
      friendlyName: 'TwiliTransit RCS Service',
      useCase: 'marketing'
    });

    console.log('✅ Messaging Service created:', messagingService.sid);
    console.log('📋 Next: Configure RCS Sender in Twilio Console');
    console.log('   - Business Profile: TwiliTransit');
    console.log('   - Logo: Transit company logo');
    console.log('   - Banner: City transit banner');
    console.log('   - Description: Your trusted transit companion');

    // Step 2: Send welcome RCS message (simulated for workshop)
    await sendWelcomeRCSMessage();

    return messagingService;
  } catch (error) {
    console.error('❌ Setup failed:', error.message);

    // Still send welcome message for demo
    await sendWelcomeRCSMessage();
  }
}

async function sendWelcomeRCSMessage() {
  console.log('📱 Sending branded RCS welcome message...');

  // Simulate sending RCS business message
  const message = {
    from: '+14155551234', // Your RCS-enabled number
    to: '+15551234567',   // User's number
    body: 'Welcome to TwiliTransit! 🚌 Your smart transit companion is ready to help you navigate the city.',
    messagingServiceSid: 'MG1234567890abcdef1234567890abcdef' // Your messaging service
  };

  console.log('✨ RCS Message sent successfully!');
  console.log('📋 Message details:', {
    from: message.from,
    to: message.to,
    service: message.messagingServiceSid,
    branded: true,
    type: 'RCS Business Message'
  });

  console.log('👆 Check the virtual phone to see your branded RCS message!');
  console.log('📱 Tap the business profile to view TwiliTransit branding');
}

// Execute the setup
setupRCSAndSendWelcome();`,
    description: 'Sets up RCS Messaging Service and sends branded welcome message'
  },

  // Build Step 3: Content Templates Overview
  {
    stepId: 'build-step-3-content-templates-overview',
    language: 'javascript',
    code: `// TwiliTransit Content Template Builder API
const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createTwiliTransitTemplate() {
  // Create content template with carousel structure
  const contentTemplate = await client.content.v1.contents.create({
    friendlyName: 'TwiliTransit Trip Planner',
    language: 'en',
    variables: {
      1: 'User name',
      2: 'Destination',
      3: 'Start image',
      4: 'Start location',
      5: 'End image',
      6: 'End location'
    },
    types: {
      'twilio/list-picker': {
        body: {
          text: 'Hi {{1}}! Welcome to TwiliTransit! 🚎\\n\\nLet\\'s get you to {{2}}.'
        },
        items: [
          {
            id: 'trip_start',
            item: {
              title: 'Trip start',
              description: 'Your trip starts from {{4}}.',
              media: {
                url: 'https://forge-assets-5378.twil.io/twilitransit/{{3}}'
              }
            }
          },
          {
            id: 'trip_end',
            item: {
              title: 'Trip end',
              description: 'Your trip ends at {{6}}.',
              media: {
                url: 'https://forge-assets-5378.twil.io/twilitransit/{{5}}'
              }
            }
          }
        ]
      }
    }
  });

  console.log('TwiliTransit template created:', contentTemplate.sid);
  return contentTemplate;
}

// Execute the function
createTwiliTransitTemplate();`,
    description: 'Creates a content template with carousel for trip planning'
  },

  // Build Step 2: Scene 1 - Trip Planning Template
  {
    stepId: 'build-step-2-scene-1-trip-planning',
    language: 'javascript',
    code: `// Build Step 2: Scene 1 - Trip Planning Template
// Create a carousel content template using Twilio's Content Template Builder API

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createTripPlanningCarouselTemplate() {
  console.log('🎠 Creating TwiliTransit Scene 1 Trip Planning Carousel Template...');

  try {
    // Create Content Template using Twilio Content Template Builder API
    const contentTemplate = await client.content.v1.contents.create({
      friendlyName: 'twilitransit_scene_1_2_trip_planning',
      language: 'en',
      variables: {
        '1': 'User name',
        '2': 'Destination',
        '3': 'Start image filename',
        '4': 'Start location',
        '5': 'End image filename',
        '6': 'End location'
      },
      types: {
        // Carousel Content Type
        'twilio/carousel': {
          body: {
            text: 'Hi {{1}}! Welcome to TwiliTransit! 🚎\\n\\nLet\\'s get you to {{2}}.'
          },
          cards: [
            {
              title: 'Board a bus',
              subtitle: 'Your trip starts from {{4}}.',
              media: {
                url: 'https://forge-assets-5378.twil.io/twilitransit/{{3}}'
              },
              actions: [
                {
                  type: 'reply',
                  title: 'Remind me',
                  payload: 'btn_1_2_reminder_bus'
                }
              ]
            },
            {
              title: 'Trip end',
              subtitle: 'Your trip ends at {{6}}.',
              media: {
                url: 'https://forge-assets-5378.twil.io/twilitransit/{{5}}'
              },
              actions: [
                {
                  type: 'reply',
                  title: 'Email journey plan',
                  payload: 'btn_1_2_email_journey'
                }
              ]
            }
          ]
        },
        // Dynamic fallback with text
        'text/plain': {
          body: 'Hi {{1}}! Welcome to TwiliTransit! 🚎\\n\\nLet\\'s get you to {{2}}.\\n\\nYour trip starts from {{4}} and ends at {{6}}.\\n\\nReply with REMIND to get a reminder 5 mins before your bus arrives.\\n\\nReply with EMAIL to get the journey plan emailed to you instead.'
        }
      }
    });

    console.log('✅ Content Template Created Successfully!');
    console.log('📋 Template Details:');
    console.log('   - Template SID:', contentTemplate.sid);
    console.log('   - Template Name: twilitransit_scene_1_2_trip_planning');
    console.log('   - Language: English');
    console.log('   - Content Type: Carousel with Text Fallback');
    console.log('   - Variables: User name, destination, locations, images');

    // Test sending the template
    console.log('\\n📱 Testing template with sample data...');
    const testMessage = await client.messages.create({
      from: '+14155551234', // Your Twilio number
      to: '+15551234567',   // Test number
      contentSid: contentTemplate.sid,
      contentVariables: JSON.stringify({
        '1': 'Alex',
        '2': 'Downtown Station',
        '3': 'bus-stop.jpg',
        '4': 'Union Square',
        '5': 'downtown-station.jpg',
        '6': 'Downtown Station'
      })
    });

    console.log('✅ Test message sent:', testMessage.sid);
    console.log('\\n🎉 Scene 1 Trip Planning Template is ready for production!');

    return {
      templateSid: contentTemplate.sid,
      testMessageSid: testMessage.sid
    };

  } catch (error) {
    console.error('❌ Error creating content template:', error.message);
    throw error;
  }
}

// Execute the function
createTripPlanningCarouselTemplate()
  .then(result => {
    console.log('🚀 Template creation completed:', result);
  })
  .catch(error => {
    console.error('💥 Template creation failed:', error);
  });`,
    description: 'Creates TwiliTransit Scene 1 trip planning carousel template with fallback'
  },

  // Build Step 3: Scene 2 - Bus Boarding Template
  {
    stepId: 'build-step-3-scene-2-bus-boarding',
    language: 'javascript',
    code: `// Build Step 3: Scene 2 - Bus Boarding Template
// Create a bus boarding reminder content template using Twilio's Content Template Builder API

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createBusReminderTemplate() {
  console.log('🚌 Creating TwiliTransit Scene 2 Bus Boarding Reminder Template...');

  try {
    // Create Content Template using Twilio Content Template Builder API
    const contentTemplate = await client.content.v1.contents.create({
      friendlyName: 'twilitransit_scene_2_1_reminder',
      language: 'en',
      variables: {
        'name': 'Alex',
        'bus_number': '12A',
        'bus_bay': '2',
        'start_loc': 'Main St. Bus Stop'
      },
      types: {
        // Bus Boarding Card Content Type
        'twilio/card': {
          title: '🚌 Bus alert for {{name}}',
          body: 'Your bus (#{{bus_number}}) is arriving in 5 minutes at bus bay {{bus_bay}}.',
          subtitle: 'Let us know once you arrive.',
          actions: [
            {
              type: 'reply',
              title: 'Yes, I\\'m here',
              payload: 'btn_2_1_yes'
            },
            {
              type: 'reply',
              title: 'No, I changed my plans',
              payload: 'btn_2_1_no'
            }
          ]
        },
        // Text fallback
        'text/plain': {
          body: '🚌 Bus alert for {{name}}\\n\\nYour bus (#{{bus_number}}) is arriving in 5 minutes at bus bay {{bus_bay}}.\\n\\nLet us know once you arrive.\\n\\nReply YES if you\\'re there or NO if you changed plans.'
        }
      }
    });

    console.log('✅ Bus Boarding Template Created Successfully!');
    console.log('📋 Template Details:');
    console.log('   - Template SID:', contentTemplate.sid);
    console.log('   - Template Name: twilitransit_scene_2_1_reminder');
    console.log('   - Language: English');
    console.log('   - Content Type: Card with Text Fallback');
    console.log('   - Variables: name, bus_number, bus_bay, start_loc');

    // Test sending the template
    console.log('\\n📱 Testing template with sample data...');
    const testMessage = await client.messages.create({
      from: '+14155551234', // Your Twilio number
      to: '+15551234567',   // Test number
      contentSid: contentTemplate.sid,
      contentVariables: JSON.stringify({
        'name': 'Alex',
        'bus_number': '12A',
        'bus_bay': '2',
        'start_loc': 'Main St. Bus Stop'
      })
    });

    console.log('✅ Test message sent:', testMessage.sid);
    console.log('\\n🎉 Scene 2 Bus Boarding Template is ready for production!');

    return {
      templateSid: contentTemplate.sid,
      testMessageSid: testMessage.sid
    };

  } catch (error) {
    console.error('❌ Error creating bus boarding template:', error.message);
    throw error;
  }
}

// Execute the function
createBusReminderTemplate()
  .then(result => {
    console.log('🚀 Bus boarding template creation completed:', result);
  })
  .catch(error => {
    console.error('💥 Bus boarding template creation failed:', error);
  });`,
    description: 'Creates TwiliTransit Scene 2 bus boarding reminder template with quick replies'
  },

  // Build Step 4: Scene 3 - Ferry Transfer Template
  {
    stepId: 'build-step-4-scene-3-ferry-transfer',
    language: 'javascript',
    code: `// Build Step 4: Scene 3 - Ferry Transfer Template
// Create a ferry transfer content template using Twilio's Content Template Builder API

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createFerryTransferTemplate() {
  console.log('⛴️ Creating TwiliTransit Scene 3 Ferry Transfer Template...');

  try {
    // Create Content Template using Twilio Content Template Builder API
    const contentTemplate = await client.content.v1.contents.create({
      friendlyName: 'twilitransit_scene_3_1_ferry_transfer',
      language: 'en',
      variables: {
        'name': 'Alex',
        'transfer_window_min': '12',
        'qrcode_image': 'qrcode.jpg',
        'ferry_url': 'https://maps.app.goo.gl/PJr3ydjoB8vSErCR7'
      },
      types: {
        // Ferry Transfer Card Content Type
        'twilio/card': {
          title: '⛴️ Ferry transfer for {{name}}',
          body: 'You\\'re almost at the ferry terminal. Transfer window is {{transfer_window_min}} minutes.',
          media: [
            'https://forge-assets-5378.twil.io/twilitransit/{{qrcode_image}}'
          ],
          subtitle: 'Scan the QR code at the Ferry entrance gate.',
          actions: [
            {
              type: 'url',
              title: 'Directions to Ferry',
              url: '{{ferry_url}}',
              payload: 'btn_3_1_view_directions'
            }
          ]
        },
        // Text fallback
        'text/plain': {
          body: 'You\\'re almost at the ferry terminal. Transfer window is {{transfer_window_min}} minutes.\\n\\nBoarding pass: https://forge-assets-5378.twil.io/twilitransit/{{qrcode_image}}\\n\\nDirections to Ferry: {{ferry_url}}'
        }
      }
    });

    console.log('✅ Ferry Transfer Template Created Successfully!');
    console.log('📋 Template Details:');
    console.log('   - Template SID:', contentTemplate.sid);
    console.log('   - Template Name: twilitransit_scene_3_1_ferry_transfer');
    console.log('   - Language: English');
    console.log('   - Content Type: Card with Media and Text Fallback');
    console.log('   - Variables: name, transfer_window_min, qrcode_image, ferry_url');

    // Test sending the template
    console.log('\\n📱 Testing template with sample data...');
    const testMessage = await client.messages.create({
      from: '+14155551234', // Your Twilio number
      to: '+15551234567',   // Test number
      contentSid: contentTemplate.sid,
      contentVariables: JSON.stringify({
        'name': 'Alex',
        'transfer_window_min': '12',
        'qrcode_image': 'qrcode.jpg',
        'ferry_url': 'https://maps.app.goo.gl/PJr3ydjoB8vSErCR7'
      })
    });

    console.log('✅ Test message sent:', testMessage.sid);
    console.log('\\n🎉 Scene 3 Ferry Transfer Template is ready for production!');

    return {
      templateSid: contentTemplate.sid,
      testMessageSid: testMessage.sid
    };

  } catch (error) {
    console.error('❌ Error creating ferry transfer template:', error.message);
    throw error;
  }
}

// Execute the function
createFerryTransferTemplate()
  .then(result => {
    console.log('🚀 Ferry transfer template creation completed:', result);
  })
  .catch(error => {
    console.error('💥 Ferry transfer template creation failed:', error);
  });`,
    description: 'Creates TwiliTransit Scene 3 ferry transfer template with QR code and directions'
  },

  // Build Step 5: Scene 4 - Metro Transfer Template
  {
    stepId: 'build-step-5-scene-4-metro-transfer',
    language: 'javascript',
    code: `// Build Step 5: Scene 4 - Metro Transfer Template
// Create a metro transfer carousel content template using Twilio's Content Template Builder API

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createMetroTransferTemplate() {
  console.log('🚇 Creating TwiliTransit Scene 4 Metro Transfer Template...');

  try {
    // Create Content Template using Twilio Content Template Builder API
    const contentTemplate = await client.content.v1.contents.create({
      friendlyName: 'twilitransit_scene_4_1_metro_transfer',
      language: 'en',
      variables: {
        'name': 'Alex',
        'dest': 'Signal City Market',
        'dest_image': 'loc-signal-city-market.jpg',
        'platform': '2',
        'transfer_window_min': '6',
        'loc_name': 'Riverside Station',
        'loc_image': 'loc-riverside-station.jpg',
        'route_map_url': 'https://forge-assets-5378.twil.io/twilitransit/routemap.jpg',
        'bikeshare_url': 'https://en.wikipedia.org/wiki/Bicycle-sharing_system'
      },
      types: {
        // Metro Transfer Carousel Content Type
        'twilio/carousel': {
          body: 'Your train will be arrive on Platform #{{platform}}',
          cards: [
            {
              title: '🚇 Metro transfer towards {{dest}}',
              body: 'You\\'re arriving at {{loc_name}}. The connecting train will leave from Platform #{{platform}} in {{transfer_window_min}} minutes.',
              media: 'https://forge-assets-5378.twil.io/twilitransit/{{loc_image}}',
              actions: [
                {
                  type: 'url',
                  title: 'View route map',
                  url: '{{route_map_url}}',
                  payload: 'btn_4_1_route_map'
                }
              ]
            },
            {
              title: '🚴🏽 Rent a bike at {{dest}}',
              body: 'Explore {{dest}} on two wheels using TwiliTransit Bikeshare.',
              media: 'https://forge-assets-5378.twil.io/twilitransit/{{dest_image}}',
              actions: [
                {
                  type: 'url',
                  title: 'Book your bike',
                  url: '{{bikeshare_url}}',
                  payload: 'btn_4_1_rent_bike'
                }
              ]
            }
          ]
        },
        // Text fallback
        'text/plain': {
          body: 'You\\'re arriving at {{loc_name}}. The connecting train to {{dest}} will leave from Platform #{{platform}} in {{transfer_window_min}} minutes.\\n\\nRoute map: {{route_map_url}}\\n\\nBook bikeshare at destination: {{bikeshare_url}}'
        }
      }
    });

    console.log('✅ Metro Transfer Template Created Successfully!');
    console.log('📋 Template Details:');
    console.log('   - Template SID:', contentTemplate.sid);
    console.log('   - Template Name: twilitransit_scene_4_1_metro_transfer');
    console.log('   - Language: English');
    console.log('   - Content Type: Carousel with Media and Text Fallback');
    console.log('   - Variables: name, dest, platform, transfer_window_min, locations, images, URLs');

    // Test sending the template
    console.log('\\n📱 Testing template with sample data...');
    const testMessage = await client.messages.create({
      from: '+14155551234', // Your Twilio number
      to: '+15551234567',   // Test number
      contentSid: contentTemplate.sid,
      contentVariables: JSON.stringify({
        'name': 'Alex',
        'dest': 'Signal City Market',
        'dest_image': 'loc-signal-city-market.jpg',
        'platform': '2',
        'transfer_window_min': '6',
        'loc_name': 'Riverside Station',
        'loc_image': 'loc-riverside-station.jpg',
        'route_map_url': 'https://forge-assets-5378.twil.io/twilitransit/routemap.jpg',
        'bikeshare_url': 'https://en.wikipedia.org/wiki/Bicycle-sharing_system'
      })
    });

    console.log('✅ Test message sent:', testMessage.sid);
    console.log('\\n🎉 Scene 4 Metro Transfer Template is ready for production!');

    return {
      templateSid: contentTemplate.sid,
      testMessageSid: testMessage.sid
    };

  } catch (error) {
    console.error('❌ Error creating metro transfer template:', error.message);
    throw error;
  }
}

// Execute the function
createMetroTransferTemplate()
  .then(result => {
    console.log('🚀 Metro transfer template creation completed:', result);
  })
  .catch(error => {
    console.error('💥 Metro transfer template creation failed:', error);
  });`,
    description: 'Creates TwiliTransit Scene 4 metro transfer carousel template with route map and bike sharing'
  },

  // Build Step 6: Scene 5 - Journey Wrap-up Template
  {
    stepId: 'build-step-6-scene-5-journey-wrap-up',
    language: 'javascript',
    code: `// Build Step 6: Scene 5 - Journey Wrap-up Template
// Create a journey wrap-up content template using Twilio's Content Template Builder API

const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function createJourneyWrapUpTemplate() {
  console.log('🏁 Creating TwiliTransit Scene 5 Journey Wrap-up Template...');

  try {
    // Create Content Template using Twilio Content Template Builder API
    const contentTemplate = await client.content.v1.contents.create({
      friendlyName: 'twilitransit_scene_5_1_journey_wrap_up',
      language: 'en',
      variables: {
        'name': 'Alex',
        'trip_summary_pdf': 'trip-summary.pdf'
      },
      types: {
        // Journey Wrap-up Card Content Type
        'twilio/card': {
          title: '🏁 Trip summary for {{name}}',
          body: 'You are almost at your destination. Hope you had a pleasant journey.\\n\\nHow was your experience?',
          media: [
            'https://forge-assets-5378.twil.io/twilitransit/{{trip_summary_pdf}}'
          ],
          actions: [
            {
              type: 'reply',
              title: 'Excellent',
              payload: 'btn_5_1_excellent'
            },
            {
              type: 'reply',
              title: 'Average',
              payload: 'btn_5_1_average'
            },
            {
              type: 'reply',
              title: 'Poor',
              payload: 'btn_5_1_poor'
            }
          ]
        },
        // Text fallback
        'text/plain': {
          body: 'You are almost at your destination. Hope you had a pleasant journey.\\n\\nTrip summary: https://forge-assets-5378.twil.io/twilitransit/{{trip_summary_pdf}}\\n\\nHow was your experience? Reply with Excellent, Average or Poor.'
        }
      }
    });

    console.log('✅ Journey Wrap-up Template Created Successfully!');
    console.log('📋 Template Details:');
    console.log('   - Template SID:', contentTemplate.sid);
    console.log('   - Template Name: twilitransit_scene_5_1_journey_wrap_up');
    console.log('   - Language: English');
    console.log('   - Content Type: Card with Media and Text Fallback');
    console.log('   - Variables: name, trip_summary_pdf');

    // Test sending the template
    console.log('\\n📱 Testing template with sample data...');
    const testMessage = await client.messages.create({
      from: '+14155551234', // Your Twilio number
      to: '+15551234567',   // Test number
      contentSid: contentTemplate.sid,
      contentVariables: JSON.stringify({
        'name': 'Alex',
        'trip_summary_pdf': 'trip-summary.pdf'
      })
    });

    console.log('✅ Test message sent:', testMessage.sid);
    console.log('\\n🎉 Scene 5 Journey Wrap-up Template is ready for production!');

    return {
      templateSid: contentTemplate.sid,
      testMessageSid: testMessage.sid
    };

  } catch (error) {
    console.error('❌ Error creating journey wrap-up template:', error.message);
    throw error;
  }
}

// Execute the function
createJourneyWrapUpTemplate()
  .then(result => {
    console.log('🚀 Journey wrap-up template creation completed:', result);
  })
  .catch(error => {
    console.error('💥 Journey wrap-up template creation failed:', error);
  });`,
    description: 'Creates TwiliTransit Scene 5 journey wrap-up template with feedback collection'
  },

  // Build Step 4: Webhook Handler
  {
    stepId: 'build-step-4-build-the-webhook-handler',
    language: 'javascript',
    code: `// TwiliTransit Step 4: Webhook Handler Simulation (Browser-Compatible)
// This simulates webhook behavior for the interactive workshop environment

// Store user sessions and journey state
const userSessions = new Map();

// Content template SIDs - Multiple options for dynamic responses
const CONTENT_SIDS = {
  // Scene 1: Trip Planning
  tripPlanning: 'HX1234567890abcdef1234567890abcdef',

  // Scene 2: Bus Boarding
  busReminder: 'HX2234567890abcdef1234567890abcdef',

  // Scene 3: Ferry Transfer
  ferryTransfer: 'HX3234567890abcdef1234567890abcdef',

  // Journey Completion
  journeyComplete: 'HX6234567890abcdef1234567890abcdef'
};

// Mock Twilio client for workshop demonstration
const mockTwilioClient = {
  messages: {
    create: async (options) => {
      console.log('📱 Twilio Message Sent:', {
        from: options.from,
        to: options.to,
        contentSid: options.contentSid,
        variables: options.contentVariables ? JSON.parse(options.contentVariables) : undefined,
        body: options.body
      });
      return { sid: 'SM' + Math.random().toString(36).substr(2, 32) };
    }
  }
};

// Webhook handler function - simulates Express POST /webhook endpoint
async function webhookHandler(incomingMessage) {
  const { From, Body, MessageSid } = incomingMessage;
  const userPhone = From;

  console.log(\`📥 Received message from \${userPhone}: \${Body}\`);

  // Get or create user session
  let session = userSessions.get(userPhone) || {
    step: 'initial',
    name: 'Alex',
    reminderActive: false,
    createdAt: new Date()
  };

  try {
    await handleUserMessage(userPhone, Body, session);
    userSessions.set(userPhone, session);
    return { status: 200, message: 'OK' };
  } catch (error) {
    console.error('❌ Error handling message:', error);
    await sendFallbackMessage(userPhone);
    return { status: 500, message: 'Error' };
  }
}

async function handleUserMessage(userPhone, messageBody, session) {
  const message = messageBody.toUpperCase().trim();

  console.log(\`🔄 Processing message in step: \${session.step}\`);

  if (message.includes('PLAN') || message.includes('TRIP')) {
    console.log('🚌 User wants to plan a trip');
    await sendContentMessage(userPhone, CONTENT_SIDS.tripPlanning, {
      1: session.name
    });
    session.step = 'awaiting_reminder_choice';
  } else if (message.includes('HELP')) {
    console.log('❓ User requested help');
    await sendWelcomeMessage(userPhone);
  } else {
    console.log('👋 Sending welcome message');
    await sendWelcomeMessage(userPhone);
  }
}

async function sendContentMessage(to, contentSid, variables) {
  return await mockTwilioClient.messages.create({
    from: '+14155551234',
    to: to,
    contentSid: contentSid,
    contentVariables: JSON.stringify(variables)
  });
}

async function sendWelcomeMessage(to) {
  return await mockTwilioClient.messages.create({
    from: '+14155551234',
    to: to,
    body: 'Welcome to TwiliTransit! 🚌 Type "PLAN" to start your journey, or "HELP" for options.'
  });
}

async function sendFallbackMessage(to) {
  return await mockTwilioClient.messages.create({
    from: '+14155551234',
    to: to,
    body: 'Sorry, I didn\\'t understand that. Type "HELP" for available options.'
  });
}

// Demo: Simulate webhook calls
console.log('🚀 TwiliTransit Webhook Handler Initialized!');
console.log('📝 Running demo webhook calls:');

// Example webhook calls
(async function runDemo() {
  try {
    await webhookHandler({
      From: '+15551234567',
      Body: 'PLAN',
      MessageSid: 'SM1234567890abcdef'
    });

    await webhookHandler({
      From: '+15551234567',
      Body: 'HELP',
      MessageSid: 'SM2234567890abcdef'
    });

    console.log('✨ Demo complete! Check the console output above to see the webhook flow.');
  } catch (error) {
    console.error('❌ Demo error:', error);
  }
})();`,
    description: 'Interactive webhook handler simulation with multiple content templates'
  }
];

// Helper function to get template code by step ID
export function getTemplateCodeByStepId(stepId: string): TemplateCodeConfig | undefined {
  return TEMPLATE_CODES.find(template =>
    template.stepId === stepId ||
    stepId.includes(template.stepId.replace(/-/g, '-'))
  );
}

// Helper function to get all available step IDs
export function getAvailableStepIds(): string[] {
  return TEMPLATE_CODES.map(template => template.stepId);
}