'use client';

import { useState, useEffect } from 'react';
import { CodeExecutionResult } from '@/types';

interface CodeOutputProps {
  result?: CodeExecutionResult | null;
  isRunning?: boolean;
  className?: string;
}

export default function CodeOutput({ result, isRunning = false, className = '' }: CodeOutputProps) {
  const [displayedOutput, setDisplayedOutput] = useState('');
  const [currentLine, setCurrentLine] = useState(0);

  useEffect(() => {
    if (!result || !result.output) {
      setDisplayedOutput('');
      setCurrentLine(0);
      return;
    }

    // Simulate streaming output
    const lines = result.output.split('\n');
    setDisplayedOutput('');
    setCurrentLine(0);

    const streamLines = () => {
      let lineIndex = 0;
      const interval = setInterval(() => {
        if (lineIndex < lines.length) {
          setDisplayedOutput(prev => prev + (lineIndex > 0 ? '\n' : '') + lines[lineIndex]);
          setCurrentLine(lineIndex + 1);
          lineIndex++;
        } else {
          clearInterval(interval);
        }
      }, 200);
    };

    const delay = setTimeout(streamLines, 500);
    return () => {
      clearTimeout(delay);
    };
  }, [result]);

  if (!result && !isRunning) {
    return (
      <div className={`bg-gray-900 text-gray-300 rounded-lg p-4 font-mono text-sm ${className}`}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-xs text-white" style={{ color: '#ffffff !important' }}>Ready to run code</span>
        </div>
        <div className="text-white italic" style={{ color: '#ffffff !important' }}>
          Click "Run Code" to see the output here...
        </div>
      </div>
    );
  }

  if (isRunning) {
    return (
      <div className={`bg-gray-900 text-gray-300 rounded-lg p-4 font-mono text-sm ${className}`}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
          <span className="text-xs text-white" style={{ color: '#ffffff !important' }}>Running code...</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-white" style={{ color: '#ffffff !important' }}>Executing your Twilio code...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-900 text-gray-300 rounded-lg overflow-hidden ${className}`}>
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          </div>
          <span className="text-sm font-medium text-white ml-2" style={{ color: '#ffffff !important' }}>Terminal</span>
        </div>
        
        <div className="flex items-center gap-2">
          {result?.success ? (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs text-green-400">Success</span>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-xs text-red-400">Error</span>
            </div>
          )}
        </div>
      </div>

      {/* Terminal Content */}
      <div className="p-4 font-mono text-sm min-h-32 max-h-64 overflow-y-auto">
        {result?.success ? (
          <div className="space-y-1">
            <div className="text-white" style={{ color: '#ffffff !important' }}>$ node server.js</div>
            <pre className="whitespace-pre-wrap text-white" style={{ color: '#ffffff !important' }}>
              {displayedOutput}
            </pre>
            {currentLine > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span className="text-white text-xs" style={{ color: '#ffffff !important' }}>
                  Code executed successfully
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            <div className="text-white" style={{ color: '#ffffff !important' }}>$ node server.js</div>
            <pre className="whitespace-pre-wrap text-white" style={{ color: '#ffffff !important' }}>
              {result?.error}
            </pre>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-white text-xs" style={{ color: '#ffffff !important' }}>
                Execution failed
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}