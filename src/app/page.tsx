'use client';

import { useState, useEffect } from 'react';
import { workshopSteps } from '@/data/workshop-content';
import { useProgressStore } from '@/stores/progress';
import { useAuthStore } from '@/store/authStore';
import PhoneSimulator from '@/components/PhoneSimulator';
import CodeEditor from '@/components/CodeEditor';
import CodeOutput from '@/components/CodeOutput';
import { AuthModal } from '@/components/auth/AuthModal';
import { executeWorkshopCode } from '@/utils/codeExecutor';
import { CodeExecutionResult, PhoneMessage } from '@/types';

export default function Home() {
  const { progress, setCurrentStep, markStepCompleted } = useProgressStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const currentStep = workshopSteps.find(step => step.id === progress.currentStep) || workshopSteps[0];
  const currentStepIndex = workshopSteps.findIndex(step => step.id === progress.currentStep);
  const isCurrentStepCompleted = progress.completedSteps.includes(currentStep.id);
  
  // Interactive coding state
  const [currentCode, setCurrentCode] = useState(currentStep.codeSnippet || '');
  const [executionResult, setExecutionResult] = useState<CodeExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [liveMessages, setLiveMessages] = useState<PhoneMessage[]>(currentStep.phonePreview || []);
  
  // Authentication modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Update code when step changes
  useEffect(() => {
    setCurrentCode(currentStep.codeSnippet || '');
    setExecutionResult(null);
    setLiveMessages(currentStep.phonePreview || []);
  }, [currentStep]);
  
  const goToNextStep = () => {
    if (currentStepIndex < workshopSteps.length - 1) {
      setCurrentStep(workshopSteps[currentStepIndex + 1].id);
    }
  };
  
  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(workshopSteps[currentStepIndex - 1].id);
    }
  };
  
  const handleCodeChange = (code: string) => {
    setCurrentCode(code);
  };
  
  const handleRunCode = async (code: string) => {
    setIsRunning(true);
    try {
      const result = await executeWorkshopCode(currentStep.id, code);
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

  return (
      <div className="min-h-screen bg-primary-navy">
          {/* Header */}
          <header className="bg-white shadow-lg border-b border-accent-gray-light">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex justify-between items-center py-6">
                      <div className="flex items-center space-x-4">
                          <img
                              src="/logo-twilio-red (1).png"
                              alt="Twilio Logo"
                              className="h-8 w-auto"
                          />
                          <div className="border-l border-accent-gray-light h-8 mx-4"></div>
                          <div>
                              <h1
                                  className="text-2xl font-bold text-primary-navy font-twilio"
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
                          <span className="ml-4 px-3 py-1 bg-twilio-gradient text-white text-sm rounded-full font-medium shadow-twilio">
                              Interactive Lab
                          </span>
                      </div>
                      <div className="flex items-center space-x-4">
                          <div className="text-sm text-accent-gray-dark font-medium">
                              Step{" "}
                              {workshopSteps.findIndex(
                                  (s) => s.id === progress.currentStep
                              ) + 1}{" "}
                              of {workshopSteps.length}
                          </div>
                          <div className="w-32 bg-accent-gray-light rounded-full h-2 overflow-hidden">
                              <div
                                  className="h-full bg-twilio-gradient transition-all duration-300"
                                  style={{
                                      width: `${
                                          ((workshopSteps.findIndex(
                                              (s) =>
                                                  s.id === progress.currentStep
                                          ) +
                                              1) /
                                              workshopSteps.length) *
                                          100
                                      }%`,
                                  }}
                              ></div>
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

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                  {/* Sidebar Navigation */}
                  <div className="xl:col-span-3">
                      <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6">
                          <div className="flex items-center mb-6">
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
                          <nav className="space-y-3">
                              {workshopSteps.map((step, index) => {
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
                                          className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                                              isCurrent
                                                  ? "nav-current bg-twilio-gradient text-white shadow-twilio border-l-4 border-primary-red"
                                                  : isCompleted
                                                  ? "nav-completed bg-accent-red-light bg-opacity-10 border-l-4 border-accent-red-light hover:bg-opacity-20"
                                                  : "hover:bg-accent-gray-lightest border-l-4 border-transparent hover:border-accent-gray-light"
                                          }`}
                                      >
                                          <div className="flex items-center">
                                              <span
                                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs mr-3 font-bold ${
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
                  <div className="xl:col-span-5">
                      <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light overflow-hidden">
                          <div className="bg-twilio-dark-gradient p-6 text-white">
                              <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                      <h1
                                          className="text-3xl font-bold font-twilio mb-2"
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
                                      >
                                          {currentStep.description}
                                      </p>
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

                          <div className="p-6">
                              <div className="prose max-w-none space-y-4">
                                  {currentStep.content
                                      .split("\n")
                                      .map((line, index) => {
                                          if (line.startsWith("# ")) {
                                              return (
                                                  <h1
                                                      key={index}
                                                      className="text-3xl font-bold mt-8 mb-6 text-primary-navy border-b-2 border-accent-red-light pb-2"
                                                      style={{ color: "#000D25 !important" }}
                                                  >
                                                      {line.slice(2)}
                                                  </h1>
                                              );
                                          }
                                          if (line.startsWith("## ")) {
                                              return (
                                                  <div key={index} className="mt-6 mb-4">
                                                      <h2
                                                          className="text-xl font-semibold mb-3 text-primary-navy bg-accent-gray-lightest px-4 py-2 rounded-lg border-l-4 border-accent-red-light"
                                                          style={{ color: "#000D25 !important" }}
                                                      >
                                                          {line.slice(3)}
                                                      </h2>
                                                  </div>
                                              );
                                          }
                                          if (line.startsWith("### ")) {
                                              return (
                                                  <h3
                                                      key={index}
                                                      className="text-lg font-medium mt-4 mb-2 text-primary-navy"
                                                      style={{ color: "#000D25 !important" }}
                                                  >
                                                      {line.slice(4)}
                                                  </h3>
                                              );
                                          }
                                          if (line.startsWith("- ")) {
                                              return (
                                                  <li
                                                      key={index}
                                                      className="ml-6 mb-2 text-gray-700 flex items-start"
                                                      style={{ color: "#000D25 !important" }}
                                                  >
                                                      <span className="text-accent-red-light mr-2 mt-1">•</span>
                                                      {line.slice(2)}
                                                  </li>
                                              );
                                          }
                                          if (line.match(/^\d+\./)) {
                                              return (
                                                  <li
                                                      key={index}
                                                      className="ml-6 mb-2 text-gray-700 flex items-start"
                                                      style={{ color: "#000D25 !important" }}
                                                  >
                                                      <span className="text-accent-red-light mr-2 font-semibold">
                                                          {line.match(/^\d+/)?.[0]}.
                                                      </span>
                                                      {line.replace(/^\d+\.\s*/, "")}
                                                  </li>
                                              );
                                          }
                                          if (line.trim() === "") {
                                              return <div key={index} className="h-2" />;
                                          }
                                          return (
                                              <div key={index} className="bg-gray-50 p-4 rounded-lg border-l-2 border-accent-blue mb-4">
                                                  <p 
                                                      className="text-gray-800 leading-relaxed"
                                                      style={{ color: "#000D25 !important" }}
                                                  >
                                                      {line}
                                                  </p>
                                              </div>
                                          );
                                      })}
                              </div>

                              {currentStep.codeSnippet && (
                                  <div className="mt-6 space-y-4">
                                      <h3 className="text-lg font-medium">
                                          Interactive Code Editor
                                      </h3>
                                      <p className="text-sm text-gray-600">
                                          Edit and run the code below to see it
                                          in action. The phone simulator will
                                          update with your results!
                                      </p>

                                      <CodeEditor
                                          initialCode={currentCode}
                                          language="javascript"
                                          onCodeChange={handleCodeChange}
                                          onRunCode={handleRunCode}
                                          isRunning={isRunning}
                                          className="mb-4"
                                      />

                                      <CodeOutput
                                          result={executionResult}
                                          isRunning={isRunning}
                                          className="mb-4"
                                      />
                                  </div>
                              )}

                              {currentStep.prerequisites && (
                                  <div className="mt-6">
                                      <h3 className="text-lg font-medium mb-3">
                                          Prerequisites Checklist
                                      </h3>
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
                                          disabled={currentStepIndex === 0}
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
                                          currentStepIndex ===
                                          workshopSteps.length - 1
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
                  <div className="xl:col-span-4">
                      <div className="sticky top-8 space-y-6">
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

                          {(currentStep.id.includes("journey-stage") ||
                              currentStep.id === "project-overview") && (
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

                          <div className="bg-white rounded-xl shadow-twilio border border-accent-gray-light p-6 min-w-fit">
                              <div className="flex items-center mb-4">
                                  <img
                                      src="/Holding phone.png"
                                      alt="Phone"
                                      className="w-6 h-6 mr-3"
                                  />
                                  <h3
                                      className="font-semibold text-primary-navy"
                                      style={{ color: "#000D25 !important" }}
                                  >
                                      Live Phone Preview
                                  </h3>
                              </div>
                              <p className="text-sm text-accent-gray-dark font-medium mb-6">
                                  Interactive virtual phone simulator 
                                  showing RCS messages
                              </p>
                              <PhoneSimulator
                                  messages={liveMessages}
                                  className="mx-auto"
                              />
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
