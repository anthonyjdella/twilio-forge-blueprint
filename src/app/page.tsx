'use client';

import { useState, useEffect, useMemo } from 'react';
// Remove hardcoded workshop steps - using GitHub content only
import { useProgressStore } from '@/stores/progress';
import { useAuthStore } from '@/store/authStore';
import { useGitHubContent } from '@/hooks/useGitHubContent';
import { GITHUB_CONFIG } from '@/config/github';
import PhoneSimulator from '@/components/PhoneSimulator';
import CodeEditor from '@/components/CodeEditor';
import CodeOutput from '@/components/CodeOutput';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { AuthModal } from '@/components/auth/AuthModal';
import { executeWorkshopCode } from '@/utils/codeExecutor';
import { CodeExecutionResult, PhoneMessage } from '@/types';
import { getTemplateCodeByStepId } from '@/config/templateCodes';

export default function Home() {
  const { progress, setCurrentStep, markStepCompleted } = useProgressStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  
  // GitHub config
  const githubConfig = GITHUB_CONFIG;
  
  // GitHub content with fallback to static content
  const { 
    content: githubContent, 
    isLoading: isLoadingContent, 
    error: contentError,
    isUsingFallback,
    lastUpdated,
    refresh: refreshContent
  } = useGitHubContent(githubConfig);

  // Use GitHub content only
  const activeWorkshopSteps = githubContent;
  
  const currentStep = activeWorkshopSteps.find(step => step.id === progress.currentStep) || activeWorkshopSteps[0];
  const currentStepIndex = activeWorkshopSteps.findIndex(step => step.id === progress.currentStep);
  // If currentStepIndex is -1 (step not found), default to 0
  const safeCurrentStepIndex = currentStepIndex === -1 ? 0 : currentStepIndex;
  const isCurrentStepCompleted = currentStep ? progress.completedSteps.includes(currentStep.id) : false;
  
  
  // Template code for Content Templates step
  const contentTemplateCode = `// TwiliTransit Content Template Builder API
const client = require('twilio')(accountSid, authToken);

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

  // Send message with content template
  const message = await client.messages.create({
    from: 'whatsapp:+14155238886',
    to: 'whatsapp:+15551234567',
    contentSid: contentTemplate.sid,
    contentVariables: JSON.stringify({
      1: 'John',
      2: 'Downtown Station',
      3: 'trip-start.jpg',
      4: 'Union Square',
      5: 'trip-end.jpg', 
      6: 'Downtown Station'
    })
  });

  console.log('TwiliTransit template sent:', message.sid);
  return message;
}

// Execute the function
createTwiliTransitTemplate();`;

  // Template code for Build Step 3.1 - Trip Planning Template (matches GitHub content exactly)
  const tripPlanningTemplateCode = `// Scene 1: Trip Planning - Alex decides to visit Signal City Market
async function createTripPlanningTemplate() {
  const contentData = {
    friendly_name: "scene1_trip_planning",
    language: "en",
    variables: {
      "1": "Alex"
    },
    types: {
      "twilio/card": {
        title: "Hi {{1}}! 🚌 Welcome to TwiliTransit",
        body: "Let's help you get to Signal City Market. Your journey starts at Main St. Bus Stop. Would you like a reminder 5 minutes before the bus arrives?",
        actions: [
          {
            type: "reply",
            title: "Yes, remind me",
            payload: "REMIND_YES"
          },
          {
            type: "reply", 
            title: "No thanks",
            payload: "REMIND_NO"
          }
        ]
      },
      "twilio/text": {
        body: "Hi {{1}}! Welcome to TwiliTransit. Let's help you get to Signal City Market. Reply YES for bus reminders or NO to skip."
      }
    }
  };

  try {
    const response = await fetch('https://content.twilio.com/v1/Content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': \`Basic \${Buffer.from(\`\${process.env.TWILIO_ACCOUNT_SID}:\${process.env.TWILIO_AUTH_TOKEN}\`).toString('base64')}\`
      },
      body: JSON.stringify(contentData)
    });
    
    const responseData = await response.json();
    console.log('Scene 1 - Trip planning template created:', responseData.sid);
    return responseData.sid;
  } catch (error) {
    console.error('Error creating content template:', error.message);
  }
}`;

  // Template code for Build Step 3.2 - Bus Boarding Template (from Postman collection)
  const busBoardingTemplateCode = `// Build Step 3: Scene 2 - Bus Boarding Template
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
  });`;

  // Interactive coding state
  const [currentCode, setCurrentCode] = useState(currentStep?.codeSnippet || '');
  const [executionResult, setExecutionResult] = useState<CodeExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [liveMessages, setLiveMessages] = useState<PhoneMessage[]>(currentStep?.phonePreview || []);
  
  // Authentication modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Navigation collapse state
  const [isNavCollapsed, setIsNavCollapsed] = useState(false);
  
  // Update code when step changes
  useEffect(() => {
    setCurrentCode(currentStep?.codeSnippet || '');
    setExecutionResult(null);
    setLiveMessages(currentStep?.phonePreview || []);
  }, [currentStep]);
  
  const goToNextStep = () => {
    if (safeCurrentStepIndex < activeWorkshopSteps.length - 1) {
      setCurrentStep(activeWorkshopSteps[safeCurrentStepIndex + 1].id);
    }
  };
  
  const goToPreviousStep = () => {
    if (safeCurrentStepIndex > 0) {
      setCurrentStep(activeWorkshopSteps[safeCurrentStepIndex - 1].id);
    }
  };
  
  const handleCodeChange = (code: string) => {
    setCurrentCode(code);
  };
  
  const handleRunCode = async (code: string) => {
    setIsRunning(true);
    try {
      const result = await executeWorkshopCode(currentStep?.id || 'unknown', code);
      setExecutionResult(result);
      
      // Update phone messages if execution was successful and returned new messages
      if (result.success && result.phoneMessages) {
        setLiveMessages(result.phoneMessages);
      }
    } catch (error) {
      setExecutionResult({
        success: false,
        error: 'Execution failed: ' + (error as Error).message
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Show loading state if no content is available yet
  if (!currentStep || activeWorkshopSteps.length === 0) {
    return (
      <div className="min-h-screen bg-primary-navy flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4">
            <img src="/logo-twilio-red (1).png" alt="Twilio Logo" className="h-12 w-auto mx-auto mb-4" />
          </div>
          {isLoadingContent ? (
            <div className="text-white">Loading workshop content from GitHub...</div>
          ) : contentError ? (
            <div className="text-red-400">Error loading content: {contentError}</div>
          ) : (
            <div className="text-white">No workshop content available</div>
          )}
        </div>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-primary-navy">
          {/* Header */}
          <header className="bg-white shadow-lg border-b border-accent-gray-light">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex justify-between items-center py-6">
                      <div className="flex items-center space-x-4">
                          <button 
                              onClick={() => setCurrentStep('welcome')}
                              className="cursor-pointer hover:opacity-80 transition-opacity bg-transparent border-none p-0"
                          >
                              <img
                                  src="/logo-twilio-red (1).png"
                                  alt="Twilio Logo"
                                  className="h-8 w-auto"
                              />
                          </button>
                          <div className="border-l border-accent-gray-light h-8 mx-4"></div>
                          <div>
                              <h1
                                  className="text-lg lg:text-xl xl:text-2xl font-bold text-primary-navy font-twilio"
                                  style={{ color: "#000D25 !important" }}
                              >
                                  Forge: Messaging Reimagined
                              </h1>
                              <p
                                  className="text-accent-gray-dark text-sm font-medium"
                                  style={{ color: "#000D25 !important" }}
                              >
                                  Build rich RCS messaging experiences
                              </p>
                          </div>
                          <div className="flex-1 flex justify-center items-center mx-4 lg:mx-8">
                              <div className="flex items-center space-x-4 lg:space-x-6">
                                  <span className="px-3 py-1 bg-twilio-gradient text-white text-sm rounded-full font-medium shadow-twilio">
                                      Interactive Lab
                                  </span>
                                  
                                  <div className="flex items-center space-x-2">
                                      {isLoadingContent && (
                                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-medium">
                                              Loading content...
                                          </span>
                                      )}
                                      {isUsingFallback && (
                                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-medium">
                                              Static content
                                          </span>
                                      )}
                                      {githubContent.length > 0 && !isUsingFallback && (
                                          <>
                                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                                  Sync
                                              </span>
                                              {lastUpdated && (
                                                  <span className="text-xs text-gray-400">
                                                      {lastUpdated.toLocaleString('en-US', {
                                                          month: 'numeric',
                                                          day: 'numeric',
                                                          year: 'numeric',
                                                          hour: 'numeric',
                                                          minute: '2-digit',
                                                          hour12: true
                                                      })}
                                                  </span>
                                              )}
                                          </>
                                      )}
                                      {contentError && (
                                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-medium">
                                              Content error
                                          </span>
                                      )}
                                      {isAuthenticated && (
                                          <button
                                              onClick={refreshContent}
                                              className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs rounded-full font-medium transition-colors"
                                              title="Refresh content from GitHub"
                                          >
                                              ↻
                                          </button>
                                      )}
                                  </div>

                                  <div className="flex items-center space-x-4">
                                      <div className="text-sm text-accent-gray-dark font-medium">
                                          Step{" "}
                                          {safeCurrentStepIndex + 1}{" "}
                                          of {activeWorkshopSteps.length}
                                      </div>
                                      <div className="w-32 bg-accent-gray-light rounded-full h-2 overflow-hidden">
                                          <div
                                              className="h-full bg-twilio-gradient transition-all duration-300"
                                              style={{
                                                  width: `${
                                                      ((safeCurrentStepIndex + 1) /
                                                          activeWorkshopSteps.length) *
                                                      100
                                                  }%`,
                                              }}
                                          ></div>
                                      </div>
                                  </div>
                              </div>
                          </div>
                          {/* Authentication Section */}
                          {isAuthenticated && user ? (
                              <div className="flex items-center space-x-3">
                                  <div className="flex items-center space-x-2">
                                      <div className="w-8 h-8 bg-twilio-gradient rounded-full flex items-center justify-center text-white text-sm font-bold">
                                          {user.profile?.firstName?.[0] || user.email[0].toUpperCase()}
                                      </div>
                                      <div className="text-sm">
                                          <div 
                                              className="font-medium"
                                              style={{ color: "#000D25 !important" }}
                                          >
                                              {user.profile?.firstName || 'User'}
                                          </div>
                                          <div 
                                              className="text-xs"
                                              style={{ color: "#000D25 !important" }}
                                          >
                                              {user.email}
                                          </div>
                                      </div>
                                  </div>
                                  <button
                                      onClick={logout}
                                      className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Sign Out
                                  </button>
                              </div>
                          ) : (
                              <button
                                  onClick={() => setIsAuthModalOpen(true)}
                                  className="bg-accent-red-medium text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-accent-red-dark transition-colors shadow-sm"
                                  style={{ 
                                      backgroundColor: "#F83D53 !important",
                                      color: "#ffffff !important",
                                      border: "none !important"
                                  }}
                              >
                                  Sign In
                              </button>
                          )}
                      </div>
                  </div>
              </div>
          </header>

          <div className="max-w-7xl mx-auto px-2 sm:px-3 lg:px-4 xl:px-6 py-4 lg:py-6">
              <div className={`grid grid-cols-1 gap-3 lg:gap-4 xl:gap-6 ${
                  isNavCollapsed 
                      ? 'lg:grid-cols-6 xl:grid-cols-8' 
                      : 'lg:grid-cols-8 xl:grid-cols-12'
              }`}>
                  {/* Sidebar Navigation */}
                  <div className={`${
                      isNavCollapsed 
                          ? 'hidden' 
                          : 'lg:col-span-2 xl:col-span-3'
                  }`}>
                      <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6">
                          <div className="flex items-center justify-between mb-6">
                              <div className="flex items-center">
                                  <img
                                      src="/Map location.png"
                                      alt="Navigation"
                                      className="w-6 h-6 mr-3"
                                  />
                                  <h2
                                      className="font-semibold text-primary-navy text-lg"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Workshop Journey
                                  </h2>
                              </div>
                              <button
                                  onClick={() => setIsNavCollapsed(!isNavCollapsed)}
                                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                  title="Toggle navigation"
                              >
                                  <svg 
                                      className="w-4 h-4" 
                                      fill="none" 
                                      stroke="currentColor" 
                                      viewBox="0 0 24 24"
                                  >
                                      <path 
                                          strokeLinecap="round" 
                                          strokeLinejoin="round" 
                                          strokeWidth={2} 
                                          d="M11 19l-7-7 7-7m8 14l-7-7 7-7" 
                                      />
                                  </svg>
                              </button>
                          </div>
                          <nav className="space-y-2 lg:space-y-3">
                              {activeWorkshopSteps.map((step, index) => {
                                  const isCompleted =
                                      progress.completedSteps.includes(step.id);
                                  const isCurrent =
                                      step.id === progress.currentStep;

                                  return (
                                      <button
                                          key={step.id}
                                          onClick={() =>
                                              setCurrentStep(step.id)
                                          }
                                          className={`w-full text-left px-3 lg:px-4 py-2 lg:py-3 rounded-lg text-xs lg:text-sm transition-all duration-200 ${
                                              isCurrent
                                                  ? "nav-current bg-twilio-gradient text-white shadow-twilio border-l-4 border-primary-red"
                                                  : isCompleted
                                                  ? "nav-completed bg-accent-red-light bg-opacity-10 border-l-4 border-accent-red-light hover:bg-opacity-20"
                                                  : "hover:bg-accent-gray-lightest border-l-4 border-transparent hover:border-accent-gray-light"
                                          }`}
                                      >
                                          <div className="flex items-center">
                                              <span
                                                  className={`w-6 lg:w-7 h-6 lg:h-7 rounded-full flex items-center justify-center text-xs mr-2 lg:mr-3 font-bold ${
                                                      isCurrent
                                                          ? "bg-white bg-opacity-20 text-white"
                                                          : isCompleted
                                                          ? "bg-accent-red-light text-white"
                                                          : "bg-accent-gray-light text-accent-gray-dark"
                                                  }`}
                                              >
                                                  {isCompleted
                                                      ? "✓"
                                                      : index + 1}
                                              </span>
                                              <div className="flex-1">
                                                  <span
                                                      className="block font-medium"
                                                      style={
                                                          isCurrent
                                                              ? {
                                                                    color: "#B10F23 !important",
                                                                }
                                                              : {}
                                                      }
                                                  >
                                                      {step.title}
                                                  </span>
                                                  {step.estimatedTime && (
                                                      <span
                                                          className="text-xs"
                                                          style={
                                                              isCurrent
                                                                  ? {
                                                                        color: "#B10F23 !important",
                                                                    }
                                                                  : {}
                                                          }
                                                      >
                                                          ~{step.estimatedTime}{" "}
                                                          min
                                                      </span>
                                                  )}
                                              </div>
                                          </div>
                                      </button>
                                  );
                              })}
                          </nav>
                      </div>
                  </div>

                  {/* Main Content */}
                  <div className={`${
                      isNavCollapsed 
                          ? 'lg:col-span-3 xl:col-span-4' 
                          : 'lg:col-span-4 xl:col-span-5'
                  }`}>
                      <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light overflow-hidden">
                          <div className="bg-twilio-dark-gradient p-4 lg:p-6 text-white">
                              <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                      <h1
                                          className="text-xl lg:text-2xl xl:text-3xl font-bold font-twilio mb-2"
                                          style={{
                                              color: "#000D25 !important",
                                          }}
                                      >
                                          {currentStep.title}
                                      </h1>
                                      <p
                                          className="text-white text-opacity-90 font-medium"
                                          style={{
                                              color: "#000D25 !important",
                                          }}
                                          dangerouslySetInnerHTML={{ __html: currentStep.description }}
                                      />
                                  </div>
                                  <div className="ml-6 flex flex-col items-end space-y-2">
                                      {currentStep.estimatedTime && (
                                          <span className="px-3 py-1 bg-white bg-opacity-20 text-white text-sm rounded-full font-medium">
                                              ~{currentStep.estimatedTime} min
                                          </span>
                                      )}
                                      <img
                                          src="/Technical-Overview.svg"
                                          alt="Technical"
                                          className="w-12 h-12 opacity-60"
                                      />
                                  </div>
                              </div>
                          </div>

                          <div className="p-4 lg:p-6">
                              <MarkdownRenderer 
                                  content={currentStep.content}
                                  className="space-y-4"
                              />

                              {currentStep.prerequisites && (
                                  <div className="mt-6">
                                      <div className="space-y-2">
                                          {currentStep.prerequisites.map(
                                              (prereq, index) => (
                                                  <label
                                                      key={index}
                                                      className="flex items-center"
                                                  >
                                                      <input
                                                          type="checkbox"
                                                          className="rounded mr-3"
                                                      />
                                                      <span className="text-gray-700">
                                                          {prereq}
                                                      </span>
                                                  </label>
                                              )
                                          )}
                                      </div>
                                  </div>
                              )}

                              {/* Navigation and Action Buttons */}
                              <div className="mt-8 flex items-center justify-between pt-6 border-t border-accent-gray-light">
                                  <div className="flex gap-3">
                                      <button
                                          onClick={goToPreviousStep}
                                          disabled={safeCurrentStepIndex === 0}
                                          className="nav-btn-prev px-6 py-2 text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                                      >
                                          ← Previous
                                      </button>

                                      <button
                                          onClick={() =>
                                              markStepCompleted(currentStep.id)
                                          }
                                          className="nav-btn-complete px-6 py-2 text-sm font-medium rounded-lg transition-all duration-200 shadow-sm"
                                      >
                                          {isCurrentStepCompleted
                                              ? "✓ Completed"
                                              : "Mark Complete"}
                                      </button>
                                  </div>

                                  <button
                                      onClick={goToNextStep}
                                      disabled={
                                          safeCurrentStepIndex ===
                                          activeWorkshopSteps.length - 1
                                      }
                                      className="nav-btn-next px-6 py-2 text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-twilio"
                                  >
                                      Next →
                                  </button>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Phone Simulator */}
                  <div className={`${
                      isNavCollapsed 
                          ? 'lg:col-span-3 xl:col-span-4' 
                          : 'lg:col-span-2 xl:col-span-4'
                  }`}>
                      <div className="space-y-4 lg:space-y-6">
                          {/* Contextual Illustrations */}
                          {currentStep.id === "welcome" && (
                              <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6 text-center">
                                  <img
                                      src="/hero-rcs-automated-messaging-v2.png"
                                      alt="RCS Messaging"
                                      className="w-full h-48 object-contain mb-4"
                                  />
                                  <h3
                                      className="font-bold text-primary-navy mb-2"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Rich Communication Services
                                  </h3>
                                  <p className="text-sm text-accent-gray-dark font-medium">
                                      Build engaging messaging experiences with
                                      interactive content
                                  </p>
                              </div>
                          )}

                          {currentStep.id === "prerequisites" && (
                              <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6 text-center">
                                  <img
                                      src="/Technical-Overview.svg"
                                      alt="Setup"
                                      className="w-full h-32 object-contain mb-4"
                                  />
                                  <h3
                                      className="font-bold text-primary-navy mb-2"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Development Setup
                                  </h3>
                                  <p className="text-sm text-accent-gray-dark font-medium">
                                      Get your environment ready for building
                                      with Twilio
                                  </p>
                              </div>
                          )}

                          {currentStep.codeSnippet && (
                              <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-3 lg:p-4 xl:p-6 w-full overflow-hidden">
                                  <div className="flex items-center mb-4">
                                      <img
                                          src="/Technical-Overview.svg"
                                          alt="Code Editor"
                                          className="w-5 h-5 lg:w-6 lg:h-6 mr-2 lg:mr-3"
                                      />
                                      <h3
                                          className="font-semibold text-primary-navy text-sm lg:text-base"
                                          style={{ color: "#000D25 !important" }}
                                      >
                                          Interactive Code Editor
                                      </h3>
                                  </div>
                                  <p className="text-xs lg:text-sm text-accent-gray-dark font-medium mb-4 lg:mb-6">
                                      Edit and run the code below to see it in action. 
                                      The phone simulator will update with your results!
                                  </p>

                                  <div className="space-y-3 lg:space-y-4 w-full min-w-0">
                                      <div className="w-full min-w-0 overflow-hidden">
                                          <CodeEditor
                                              initialCode={currentCode}
                                              language="javascript"
                                              onCodeChange={handleCodeChange}
                                              onRunCode={handleRunCode}
                                              isRunning={isRunning}
                                              className="w-full min-w-0"
                                              currentStepId={currentStep?.id}
                                              templateCode={
                                                // First try to get template code from templateCodes.ts
                                                currentStep?.id ? getTemplateCodeByStepId(currentStep.id)?.code ||
                                                // Fallback to hardcoded templates for backward compatibility
                                                (currentStep?.id === 'build-step-3-content-templates-overview' ? contentTemplateCode :
                                                (currentStep?.id === 'build-step-31-trip-planning-template' || currentStep?.id === 'build-step-3-1-trip-planning-template') ? tripPlanningTemplateCode :
                                                (currentStep?.id === 'build-step-32-bus-boarding-template' || currentStep?.id === 'build-step-3-2-bus-boarding-template' || currentStep?.id === 'build-step-3-scene-2-bus-boarding') ? busBoardingTemplateCode :
                                                currentStep?.codeSnippet) : undefined
                                              }
                                          />
                                      </div>

                                      <div className="w-full min-w-0 overflow-hidden">
                                          <CodeOutput
                                              result={executionResult}
                                              isRunning={isRunning}
                                              className="w-full min-w-0"
                                          />
                                      </div>
                                  </div>
                              </div>
                          )}

                          {(currentStep.id.includes("journey-stage") ||
                              currentStep.id === "project-overview") && !currentStep.codeSnippet && (
                              <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6 text-center">
                                  <img
                                      src="/AI Searchlight LP.png"
                                      alt="Journey"
                                      className="w-full h-40 object-contain mb-4"
                                  />
                                  <h3
                                      className="font-bold text-primary-navy mb-2"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      TwiliTransit Journey
                                  </h3>
                                  <p className="text-sm text-accent-gray-dark font-medium">
                                      Multi-modal transportation with smart
                                      messaging
                                  </p>
                              </div>
                          )}

                          <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-3 lg:p-4 xl:p-6 w-full overflow-hidden">
                              <div className="flex items-center mb-4">
                                  <img
                                      src="/Holding phone.png"
                                      alt="Phone"
                                      className="w-5 h-5 lg:w-6 lg:h-6 mr-2 lg:mr-3"
                                  />
                                  <h3
                                      className="font-semibold text-primary-navy text-sm lg:text-base"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Live Phone Preview
                                  </h3>
                              </div>
                              <p className="text-xs lg:text-sm text-accent-gray-dark font-medium mb-4 lg:mb-6">
                                  Interactive virtual phone simulator 
                                  showing RCS messages
                              </p>
                              <div className="flex justify-center items-center w-full min-w-0">
                                  <PhoneSimulator
                                      messages={liveMessages}
                                      className="flex-shrink-0"
                                  />
                              </div>
                          </div>

                          <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6">
                              <div className="flex items-center mb-4">
                                  <img
                                      src="/Calendar.png"
                                      alt="Resources"
                                      className="w-6 h-6 mr-3"
                                  />
                                  <h3
                                      className="font-semibold text-primary-navy"
                                      style={{
                                          color: "#000D25 !important",
                                      }}
                                  >
                                      Resources
                                  </h3>
                              </div>
                              <div className="space-y-3">
                                  {/* Global Resources */}
                                  <a
                                      href="https://www.twilio.com/docs/rcs"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center p-3 text-sm text-twilio-primary hover:bg-accent-gray-lightest rounded-lg transition-all duration-200 border border-accent-gray-light hover:border-accent-red-light hover:shadow-sm"
                                  >
                                      <svg
                                          className="w-4 h-4 mr-3 text-accent-blue"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                      >
                                          <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth={2}
                                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                          />
                                      </svg>
                                      <div>
                                          <div
                                              className="font-medium"
                                              style={{
                                                  color: "#000D25 !important",
                                              }}
                                          >
                                              Twilio RCS
                                          </div>
                                          <div className="text-xs text-accent-gray-dark">
                                              Docs
                                          </div>
                                      </div>
                                  </a>

                                  <a
                                      href="https://www.twilio.com/docs/content/overview"
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center p-3 text-sm text-twilio-primary hover:bg-accent-gray-lightest rounded-lg transition-all duration-200 border border-accent-gray-light hover:border-accent-red-light hover:shadow-sm"
                                  >
                                      <svg
                                          className="w-4 h-4 mr-3 text-accent-blue"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                      >
                                          <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth={2}
                                              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                          />
                                      </svg>
                                      <div>
                                          <div
                                              className="font-medium"
                                              style={{
                                                  color: "#000D25 !important",
                                              }}
                                          >
                                              Twilio Content Template Builder
                                          </div>
                                          <div className="text-xs text-accent-gray-dark">
                                              Docs
                                          </div>
                                      </div>
                                  </a>


                                  {/* Step-specific resources if they exist */}
                                  {currentStep.resources &&
                                      currentStep.resources.map(
                                          (resource, index) => (
                                              <a
                                                  key={`step-${index}`}
                                                  href={resource.url}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="flex items-center p-3 text-sm text-twilio-primary hover:bg-accent-gray-lightest rounded-lg transition-all duration-200 border border-accent-gray-light hover:border-accent-red-light hover:shadow-sm"
                                              >
                                                  <svg
                                                      className="w-4 h-4 mr-3 text-accent-blue"
                                                      fill="none"
                                                      stroke="currentColor"
                                                      viewBox="0 0 24 24"
                                                  >
                                                      <path
                                                          strokeLinecap="round"
                                                          strokeLinejoin="round"
                                                          strokeWidth={2}
                                                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                                      />
                                                  </svg>
                                                  <div>
                                                      <div
                                                          className="font-medium"
                                                          style={{
                                                              color: "#000D25 !important",
                                                          }}
                                                      >
                                                          {resource.title}
                                                      </div>
                                                      <div className="text-xs text-accent-gray-dark">
                                                          External Link
                                                      </div>
                                                  </div>
                                              </a>
                                          )
                                      )}
                              </div>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Floating Navigation Toggle (when collapsed) */}
              {isNavCollapsed && (
                  <div className="fixed left-4 top-1/2 transform -translate-y-1/2 z-50">
                      <button
                          onClick={() => setIsNavCollapsed(false)}
                          className="bg-white shadow-lg rounded-lg p-3 hover:bg-gray-50 transition-all duration-200 border border-gray-200"
                          title="Show navigation"
                      >
                          <svg 
                              className="w-5 h-5 text-gray-600" 
                              fill="none" 
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                          >
                              <path 
                                  strokeLinecap="round" 
                                  strokeLinejoin="round" 
                                  strokeWidth={2} 
                                  d="M13 5l7 7-7 7M5 5l7 7-7 7" 
                              />
                          </svg>
                      </button>
                  </div>
              )}
          </div>
          
          {/* Authentication Modal */}
          <AuthModal 
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              initialMode="login"
          />
      </div>
  );
}
