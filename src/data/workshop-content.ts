import { WorkshopStep, PhoneMessage } from '@/types';
import { use } from 'react';

const welcomeMessages: PhoneMessage[] = [
  {
    id: '1',
    type: 'text',
    content: 'Welcome to TwiliTransit! 🚌',
    timestamp: new Date(),
    sender: 'bot'
  },
  {
    id: '2',
    type: 'rcs',
    content: "This is a virtual phone interface we'll use to simulate a mobile phone.",
    timestamp: new Date(),
    sender: 'bot'
  }
];

const setupMessages: PhoneMessage[] = [
  {
    id: '1',
    type: 'text',
    content: 'Hi! I need to setup my environment to get started.',
    timestamp: new Date(),
    sender: 'user'
  },
  {
    id: '2',
    type: 'rcs',
    content: 'Perfect! Follow along with these setup instructions!',
    timestamp: new Date(),
    sender: 'bot'
  }
];

const architectureMessages: PhoneMessage[] = [
  {
    id: '1',
    type: 'text',
    content: 'Downtown → Airport',
    timestamp: new Date(),
    sender: 'user'
  },
  {
    id: '2',
    type: 'carousel',
    content: 'Here are your journey options:',
    timestamp: new Date(),
    sender: 'bot',
    metadata: {
      cards: [
        {
          title: 'Bus + Ferry + Metro',
          description: 'Total time: 45 mins • Cost: $3.25',
          actions: [{ label: 'Select', action: 'select_route_1' }]
        },
        {
          title: 'Express Bus',
          description: 'Total time: 35 mins • Cost: $5.50',
          actions: [{ label: 'Select', action: 'select_route_2' }]
        }
      ]
    }
  }
];

export const workshopSteps: WorkshopStep[] = [
    {
        id: "welcome",
        title: "Welcome to Forge: Messaging Reimagined",
        description:
            "Learn to build a multi-modal transportation assistant using Twilio RCS messaging",
        content: `# TwiliTransit

In this 60-minute hands-on lab, you'll build TwiliTransit - a multi-modal transportation assistant that guides passengers through a journey from TwiliTown to Signal City Market using RCS, while we talk of how other messaging channels like SMS or WhatsApp can be mixed in.

## The Journey We'll Build

Follow Alex's transportation journey with rich, contextual messaging at each step:

1. Trip Planning - Initial request and bus reminder setup
2. Bus Boarding - Real-time notifications with quick replies
3. Ferry Transfer - Location-aware notifications with QR codes
4. Ferry Crossing - Mid-journey engagement and next-step preparation
5. Metro Connection - Transfer guidance with rideshare options
6. Journey Completion - Trip summary and feedback collection


## What You'll Learn
- Set up and configure RCS messaging with Twilio
- Create rich content templates using the Content API
- Design an Express.js backend for omnichannel communication
- Implement time-based triggers and interactive quick replies
- Handle dynamic channel fallback and route management

## Quick Setup Test

> [!IMPORTANT]
> Make sure you have all prerequisites installed before proceeding!

Here's how to get started:

\`\`\`bash
# Install dependencies
npm install express twilio

# Start the server
npm run dev
\`\`\`

> [!NOTE]
> The server will start on port 3000 by default.

### Checklist
- [x] Node.js installed
- [ ] Twilio account created  
- [ ] ngrok installed
- [ ] Project cloned`,
        estimatedTime: 5,
        phonePreview: welcomeMessages,
        resources: [],
    },
    {
        id: "prerequisites",
        title: "Prerequisites & Setup",
        description: "Get your development environment ready",
        content: `# Prerequisites & Setup

Before we start building, let's make sure you have everything you need.

## Required Tools
- **Node.js** (v16 or higher)
- **Code Editor** (VS Code recommended)
- **ngrok** for local tunneling
- **Smartphone** with RCS capabilities

## Twilio Account Setup
1. Create a free Twilio account
2. Get your Account SID and Auth Token
3. Set up RCS sender (we'll guide you through this)

## Development Environment

Here are the commands you need to run:

\`\`\`bash
# Clone the starter project
git clone https://github.com/kaustavdm/forge-messaging-reimagined.git
cd forge-messaging-reimagined

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
\`\`\``,
        estimatedTime: 10,
        phonePreview: setupMessages,
        prerequisites: [
            "Twilio account created",
            "Node.js installed",
            "ngrok installed",
            "RCS-capable smartphone",
        ],
    },
    {
        id: "project-overview",
        title: "Project Architecture",
        description: "Understanding the TwiliTransit system architecture",
        content: `# Project Architecture

## System Overview
TwiliTransit is built with a simple but powerful architecture:

\`\`\`
User's Phone ←→ Twilio ←→ Your Express.js App ←→ Database
\`\`\`

## Key Components

### 1. Express.js Backend
- Handles webhook requests from Twilio
- Manages user sessions and journey state
- Serves rich content templates

### 2. Twilio Integration
- **RCS Messaging** for rich interactive content
- **SMS Fallback** when RCS isn't available
- **Content API** for templates and media

### 3. Journey Management
- **6 Journey Stages**: Planning → Boarding → Transfer → Crossing → Connection → Completion
- **Session Tracking** to maintain user context
- **Dynamic Routing** based on user responses`,
        estimatedTime: 10,
        phonePreview: architectureMessages,
        codeSnippet: `// Try this interactive Twilio example!
// Your code will execute and show results in the phone simulator

console.log('Welcome to TwiliTransit! 🚌');

// Send a welcome message to the phone
twilio.messages.create({
  to: '+15551234567',
  from: '+15557654321', 
  body: 'Welcome to TwiliTransit! Ready to plan your journey?'
});

// Send a route selection message with RCS content
twilio.messages.create({
  to: '+15551234567',
  from: '+15557654321',
  contentSid: 'HX1234567890',
  contentVariables: JSON.stringify({
    intro: 'Choose your route to the airport:',
    routes: [
      {
        title: 'Express Bus',
        description: '🚌 Direct route • 35 min • $5.50',
        action: 'Select Express'
      },
      {
        title: 'Bus + Ferry + Metro',
        description: '🚌⛴️🚇 Scenic route • 45 min • $3.25', 
        action: 'Select Mixed'
      }
    ]
  })
});

console.log('Messages sent! Check the phone simulator →');`,
    },
    {
        id: "journey-stage-1",
        title: "Journey Stage 1: Trip Planning",
        description: "Set up the initial trip planning conversation flow",
        content: `# Journey Stage 1: Trip Planning

Now let's implement the first stage of our TwiliTransit journey - helping users plan their trip.

## What We're Building
- User inputs their destination
- System finds available routes
- Display options with rich RCS cards
- Handle user selection

## Implementation Steps

### 1. Create the Planning Handler
\`\`\`javascript
// Handle initial trip planning request
function handleTripPlanning(userMessage, userPhone) {
  if (userMessage.toLowerCase().includes('airport')) {
    return sendRouteOptions(userPhone);
  }
}
\`\`\`

### 2. Send Route Options
The system will present multiple transportation options using RCS rich cards.

### 3. User Experience Flow
1. User: "I need to get to the airport"
2. Bot: Shows route options with times and costs
3. User: Selects preferred route
4. Bot: Confirms selection and moves to boarding stage`,
        estimatedTime: 15,
        phonePreview: [
            {
                id: "1",
                type: "text",
                content: "I need to get to the airport from downtown",
                timestamp: new Date(),
                sender: "user",
            },
            {
                id: "2",
                type: "carousel",
                content:
                    "I found 3 routes to the airport. Here are your options:",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    cards: [
                        {
                            title: "Express Bus",
                            description: "🚌 Direct route • 35 min • $5.50",
                            actions: [
                                {
                                    label: "Select Route",
                                    action: "select_express",
                                },
                            ],
                        },
                        {
                            title: "Bus + Ferry + Metro",
                            description: "🚌⛴️🚇 Scenic route • 45 min • $3.25",
                            actions: [
                                {
                                    label: "Select Route",
                                    action: "select_mixed",
                                },
                            ],
                        },
                        {
                            title: "Rideshare",
                            description: "🚗 Door-to-door • 25 min • $18.00",
                            actions: [
                                {
                                    label: "Select Route",
                                    action: "select_rideshare",
                                },
                            ],
                        },
                    ],
                },
            },
        ],
        codeSnippet: `function sendRouteOptions(userPhone) {
  const routes = [
    {
      title: 'Express Bus',
      description: '🚌 Direct route • 35 min • $5.50',
      mediaUrl: 'https://example.com/bus.jpg'
    },
    {
      title: 'Bus + Ferry + Metro', 
      description: '🚌⛴️🚇 Scenic route • 45 min • $3.25',
      mediaUrl: 'https://example.com/mixed.jpg'
    }
  ];

  return twilio.messages.create({
    from: 'whatsapp:+14155238886',
    to: userPhone,
    contentSid: 'HX1234567890',
    contentVariables: JSON.stringify({ routes })
  });
}`,
    },
    {
        id: "journey-stage-2",
        title: "Journey Stage 2: Bus Boarding",
        description: "Guide users through the bus boarding process",
        content: `# Journey Stage 2: Bus Boarding

After route selection, we guide users to their starting point and provide real-time boarding information.

## Key Features
- **Live location updates**
- **Bus arrival notifications** 
- **Boarding instructions**
- **Digital ticket integration**

## Implementation Details

### Real-time Updates
\`\`\`javascript
function sendBoardingInfo(userPhone, route) {
  return twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    body: \`🚌 Your bus arrives in 5 minutes at Stop #47
    
📍 Location: Downtown Transit Center
🎫 Have your ticket ready
⏰ Departure: 2:45 PM\`
  });
}
\`\`\`

### Boarding Confirmation
Once the user boards, they can confirm and move to the next stage.`,
        estimatedTime: 12,
        phonePreview: [
            {
                id: "1",
                type: "text",
                content: "Bus + Ferry + Metro selected ✓",
                timestamp: new Date(),
                sender: "user",
            },
            {
                id: "2",
                type: "rcs",
                content:
                    "🚌 Great choice! Your bus arrives in 5 minutes at Downtown Transit Center (Stop #47). Have your ticket ready!",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: [
                        "I'm on the bus",
                        "Running late",
                        "Need directions",
                    ],
                },
            },
            {
                id: "3",
                type: "text",
                content: "I'm on the bus",
                timestamp: new Date(),
                sender: "user",
            },
        ],
        codeSnippet: `// Boarding stage handler
app.post('/webhook/boarding', (req, res) => {
  const { Body, From } = req.body;
  
  if (Body === "I'm on the bus") {
    // Move to ferry transfer stage
    sendFerryInfo(From);
    updateUserStage(From, 'ferry_transfer');
  }
  
  res.send('<Response></Response>');
});`,
    },
    {
        id: "journey-stage-3",
        title: "Journey Stage 3: Ferry Transfer",
        description: "Handle the bus-to-ferry transfer process",
        content: `# Journey Stage 3: Ferry Transfer

Guide users through the transition from bus to ferry, including timing and location details.

## Transfer Process
1. **Bus arrival notification** at ferry terminal
2. **Walking directions** to ferry dock  
3. **Ferry schedule** and boarding info
4. **Real-time updates** on ferry status

## Code Implementation

### Transfer Notification
\`\`\`javascript
function handleFerryTransfer(userPhone) {
  const message = {
    from: twilioNumber,
    to: userPhone,
    body: \`🚌➡️⛴️ Transfer time!
    
📍 Exit bus at Ferry Terminal
🚶‍♂️ Walk 2 minutes to Dock B
⛴️ Next ferry: 3:15 PM (8 minutes)
🎫 Same ticket works for ferry\`
  };
  
  return twilio.messages.create(message);
}
\`\`\`

This stage demonstrates seamless multi-modal transportation coordination.`,
        estimatedTime: 10,
        codeSnippet: `// Ferry Transfer Stage - Interactive Implementation
function handleFerryTransfer(userPhone) {
  console.log('🚌➡️⛴️ Processing ferry transfer for:', userPhone);
  
  const transferMessage = {
    from: twilioNumber,
    to: userPhone,
    body: \`🚌➡️⛴️ Transfer time!
    
📍 Exit bus at Ferry Terminal
🚶‍♂️ Walk 2 minutes to Dock B  
⛴️ Next ferry: 3:15 PM (8 minutes)
🎫 Same ticket works for ferry\`
  };
  
  // Send transfer notification
  const result = twilio.messages.create(transferMessage);
  console.log('Transfer notification sent!');
  
  // Set up ferry boarding reminder
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: '⛴️ Ferry boarding now at Dock B! All aboard!'
    });
    console.log('Ferry boarding reminder sent!');
  }, 480000); // 8 minutes
  
  return result;
}

// Test the ferry transfer
handleFerryTransfer('+15551234567');`,
        phonePreview: [
            {
                id: "1",
                type: "rcs",
                content:
                    "🚌➡️⛴️ Transfer time! Exit the bus at Ferry Terminal and walk 2 minutes to Dock B.",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: [
                        "At the dock",
                        "Need directions",
                        "Ferry schedule",
                    ],
                },
            },
            {
                id: "2",
                type: "text",
                content: "At the dock",
                timestamp: new Date(),
                sender: "user",
            },
            {
                id: "3",
                type: "rcs",
                content:
                    '⛴️ Perfect! Ferry "Sea Breeze" is boarding now at Dock B. Your ticket is valid for this ferry.',
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: [
                        "Boarded ferry",
                        "Still waiting",
                        "Question",
                    ],
                },
            },
        ],
    },
    {
        id: "journey-stage-4",
        title: "Journey Stage 4: Ferry Crossing",
        description: "Provide updates during the ferry journey",
        content: `# Journey Stage 4: Ferry Crossing

Keep users informed during their ferry journey with updates, arrival times, and preparation for the next connection.

## Ferry Journey Features
- **Departure confirmation**
- **Journey progress updates** 
- **Weather and scenic info**
- **Metro connection preparation**

## Enhanced User Experience
\`\`\`javascript
function sendFerryUpdates(userPhone) {
  // Send periodic updates during crossing
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: \`⛴️ Halfway across the bay! 
      
🌊 Smooth sailing today
📍 ETA Metro Terminal: 15 minutes  
🚇 Metro Line 3 ready for boarding\`
    });
  }, 300000); // 5 minutes after departure
}
\`\`\`

## Connection Preparation
As the ferry approaches the destination, prepare users for their metro connection.`,
        estimatedTime: 8,
        codeSnippet: `// Ferry Crossing Stage - Live Updates Implementation
function sendFerryUpdates(userPhone) {
  console.log('⛴️ Ferry departed! Starting crossing updates for:', userPhone);
  
  // Departure confirmation
  twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    body: '⛴️ Ferry departed! Enjoy the 20-minute scenic crossing. Updates coming!'
  });
  
  // Halfway update
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: \`⛴️ Halfway across the bay! 
      
🌊 Smooth sailing today
📍 ETA Metro Terminal: 10 minutes  
🚇 Metro Line 3 ready for boarding\`
    });
    console.log('Halfway update sent! 🌊');
  }, 600000); // 10 minutes
  
  // Approach warning
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: '🏁 Almost there! Metro Terminal approaching. Prepare for metro connection!'
    });
    console.log('Approach warning sent! 🏁');
  }, 1080000); // 18 minutes
  
  console.log('Ferry crossing updates scheduled! ⛴️');
}

// Start ferry crossing updates
sendFerryUpdates('+15551234567');`,
        phonePreview: [
            {
                id: "1",
                type: "rcs",
                content:
                    "⛴️ Ferry departed! Enjoy the 20-minute scenic crossing. I'll update you as we approach the Metro Terminal.",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: ["Thanks", "ETA?", "Metro info"],
                },
            },
            {
                id: "2",
                type: "rcs",
                content:
                    "🌊 Halfway there! Beautiful day on the water. Metro Terminal ETA: 10 minutes. Line 3 will take you directly to the airport.",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: ["Great!", "Metro schedule?", "Ticket info"],
                },
            },
        ],
    },
    {
        id: "journey-stage-5",
        title: "Journey Stage 5: Metro Connection",
        description: "Final connection to reach the airport",
        content: `# Journey Stage 5: Metro Connection

The final leg of the journey - connecting from ferry to metro and heading to the airport.

## Metro Connection Process
1. **Ferry docking notification**
2. **Metro platform directions**
3. **Train schedule and platform info**
4. **Airport arrival preparation**

## Implementation
\`\`\`javascript
function handleMetroConnection(userPhone) {
  const metroInfo = {
    platform: 'Platform 2',
    line: 'Blue Line to Airport',
    nextTrain: '4:05 PM',
    duration: '12 minutes to airport'
  };
  
  return twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    contentSid: 'metro_connection_template',
    contentVariables: JSON.stringify(metroInfo)
  });
}
\`\`\`

## Final Preparations
As users board the metro, provide airport-specific information and prepare for journey completion.`,
        estimatedTime: 10,
        codeSnippet: `// Metro Connection Stage - Final Leg Implementation
function handleMetroConnection(userPhone) {
  console.log('🚇 Processing metro connection for:', userPhone);
  
  const metroInfo = {
    platform: 'Platform 2',
    line: 'Blue Line to Airport',
    nextTrain: '4:05 PM',
    duration: '12 minutes to airport',
    terminal: 'Terminal 3'
  };
  
  // Send metro connection info
  twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    body: \`⛴️🚇 Ferry docked! Metro connection ready:

📍 Platform: \${metroInfo.platform}
🚇 Line: \${metroInfo.line}  
🕐 Next train: \${metroInfo.nextTrain}
⏱️  Duration: \${metroInfo.duration}
✈️  Destination: \${metroInfo.terminal}\`
  });
  
  console.log('Metro connection info sent! 🚇');
  
  // Send boarding confirmation after 3 minutes
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: '🚇 All aboard! Final stretch to the airport. ETA: 12 minutes!'
    });
    console.log('Metro boarding confirmation sent! 🎯');
  }, 180000); // 3 minutes
  
  return metroInfo;
}

// Execute metro connection
const connection = handleMetroConnection('+15551234567');
console.log('Metro connection scheduled:', connection);`,
        phonePreview: [
            {
                id: "1",
                type: "rcs",
                content:
                    "⛴️🚇 Ferry docked! Head to Platform 2 for the Blue Line. Next train to airport: 4:05 PM (3 minutes).",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: [
                        "On metro",
                        "Platform directions",
                        "Ticket valid?",
                    ],
                },
            },
            {
                id: "2",
                type: "text",
                content: "On metro",
                timestamp: new Date(),
                sender: "user",
            },
            {
                id: "3",
                type: "rcs",
                content:
                    "🚇✈️ Excellent! 12 minutes to airport. I'll send terminal info as we approach your final destination.",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: ["Perfect", "Terminal info", "Flight check"],
                },
            },
        ],
    },
    {
        id: "journey-stage-6",
        title: "Journey Stage 6: Journey Completion",
        description:
            "Complete the journey with arrival confirmation and feedback",
        content: `# Journey Stage 6: Journey Completion

Successfully complete the multi-modal journey with arrival confirmation, summary, and feedback collection.

## Completion Features
- **Arrival confirmation** at airport
- **Journey summary** with times and costs
- **Feedback collection** for service improvement  
- **Future journey suggestions**

## Final Implementation
\`\`\`javascript
function completeJourney(userPhone, journeyData) {
  const summary = {
    totalTime: '52 minutes',
    totalCost: '$3.25', 
    modesUsed: ['Bus', 'Ferry', 'Metro'],
    satisfaction: 'pending'
  };
  
  return twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    contentSid: 'journey_complete_template',
    contentVariables: JSON.stringify(summary)
  });
}
\`\`\`

## Workshop Completion
Congratulations! You've built a complete multi-modal transportation assistant using Twilio RCS messaging.`,
        estimatedTime: 8,
        codeSnippet: `// Journey Completion Stage - Final Success Implementation
function completeJourney(userPhone, journeyData) {
  console.log('🎉 Completing journey for:', userPhone);
  
  const summary = {
    totalTime: '52 minutes',
    totalCost: '$3.25', 
    modesUsed: ['Bus', 'Ferry', 'Metro'],
    startLocation: 'TwiliTown Downtown',
    endLocation: 'Signal City Airport',
    satisfaction: 'pending'
  };
  
  // Send journey completion message
  twilio.messages.create({
    from: twilioNumber,
    to: userPhone,
    body: \`🎉 Journey Complete! Welcome to Signal City Airport!

📊 Trip Summary:
⏱️  Total time: \${summary.totalTime}
💰 Total cost: \${summary.totalCost}
🚌⛴️🚇 Modes: \${summary.modesUsed.join(' → ')}
📍 \${summary.startLocation} → \${summary.endLocation}

Thanks for using TwiliTransit! 🚌✨\`
  });
  
  console.log('Journey completion sent! 🎯');
  
  // Request feedback after a short delay
  setTimeout(() => {
    twilio.messages.create({
      from: twilioNumber,
      to: userPhone,
      body: '🌟 How was your TwiliTransit experience? Reply with 1-5 stars!'
    });
    console.log('Feedback request sent! ⭐');
  }, 30000); // 30 seconds
  
  return summary;
}

// Complete the journey
const journeyResult = completeJourney('+15551234567', {});
console.log('🏁 Journey completed successfully!', journeyResult);`,
        phonePreview: [
            {
                id: "1",
                type: "rcs",
                content:
                    "🎉 Journey Complete! You've arrived at the airport. Total trip: 52 minutes for $3.25 across bus, ferry, and metro.",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    quickReplies: [
                        "Great experience!",
                        "Rate journey",
                        "Save for next time",
                    ],
                },
            },
            {
                id: "2",
                type: "carousel",
                content: "How was your TwiliTransit experience?",
                timestamp: new Date(),
                sender: "bot",
                metadata: {
                    cards: [
                        {
                            title: "⭐⭐⭐⭐⭐",
                            description: "Excellent - would recommend!",
                            actions: [{ label: "Submit", action: "rate_5" }],
                        },
                        {
                            title: "⭐⭐⭐⭐",
                            description: "Good - mostly satisfied",
                            actions: [{ label: "Submit", action: "rate_4" }],
                        },
                    ],
                },
            },
        ],
    },
];