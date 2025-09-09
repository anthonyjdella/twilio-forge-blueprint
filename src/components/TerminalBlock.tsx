'use client';

import { useState } from 'react';

interface TerminalBlockProps {
  code: string;
  language?: string;
  className?: string;
}

export default function TerminalBlock({ code, language = 'bash', className = '' }: TerminalBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <div className={`rounded-xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900 terminal-block ${className}`}>
      {/* Terminal Header */}
      <div className="bg-gray-800 px-4 py-3 flex items-center justify-between border-b border-gray-600">
        <div className="flex items-center space-x-3">
          <div className="flex space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm terminal-dot"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-sm terminal-dot"></div>
            <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm terminal-dot"></div>
          </div>
          <div className="text-gray-300 text-xs font-mono ml-2">Terminal</div>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-gray-400 text-xs font-mono">{language}</div>
          <button
            onClick={handleCopy}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-gray-700 focus:outline-none"
            title="Copy code"
          >
            {copied ? (
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path 
                  fillRule="evenodd" 
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Terminal Content */}
      <pre 
        className="bg-gray-900 text-white overflow-x-auto font-mono text-sm leading-loose tracking-wide terminal-content" 
        style={{ marginTop: '80px', padding: '24px', color: 'white' }}
      >
        <code 
          className="font-mono text-white terminal-code" 
          style={{ paddingLeft: '16px', display: 'block', color: 'white' }}
        >
          {code}
        </code>
      </pre>
    </div>
  );
}