'use client';

import { useState, useRef } from 'react';
import Editor from '@monaco-editor/react';

interface CodeEditorProps {
  initialCode?: string;
  language?: string;
  onCodeChange?: (code: string) => void;
  onRunCode?: (code: string) => void;
  isRunning?: boolean;
  className?: string;
  currentStepId?: string;
  templateCode?: string;
}

export default function CodeEditor({
  initialCode = '',
  language = 'javascript',
  onCodeChange,
  onRunCode,
  isRunning = false,
  className = '',
  currentStepId,
  templateCode
}: CodeEditorProps) {
  const [code, setCode] = useState(initialCode);
  const editorRef = useRef(null);

  const handleEditorChange = (value: string | undefined) => {
    const newCode = value || '';
    setCode(newCode);
    onCodeChange?.(newCode);
  };

  const handleRunCode = () => {
    onRunCode?.(code);
  };

  const handleLoadTemplate = () => {
    if (templateCode) {
      setCode(templateCode);
      onCodeChange?.(templateCode);
    }
  };

  const handleClearCode = () => {
    setCode('');
    onCodeChange?.('');
  };

  // Check if this is a step that should show the Load Template button
  const showLoadTemplateButton = (
    currentStepId === 'build-step-3-content-templates-overview' ||
    currentStepId === 'build-step-31-trip-planning-template' ||
    currentStepId === 'build-step-3-1-trip-planning-template' ||
    currentStepId === 'build-step-32-bus-boarding-template' ||
    currentStepId === 'build-step-3-2-bus-boarding-template'
  ) && templateCode;

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;
    
    // Configure Monaco Editor
    editor.updateOptions({
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      fontSize: 14,
      lineHeight: 20,
      padding: { top: 10 }
    });

    // Add keyboard shortcuts using the monaco instance passed to onMount
    if (monaco && monaco.KeyMod && monaco.KeyCode) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
        if (onRunCode) {
          handleRunCode();
        }
      });

      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        // Prevent default save behavior
        return true;
      });
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow border ${className}`}>
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          </div>
          <span className="text-sm font-medium text-gray-600 ml-2">
            {language === 'javascript' ? 'server.js' : 'code.txt'}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 capitalize">{language}</span>
          {onRunCode && (
            <button
              onClick={handleRunCode}
              disabled={isRunning}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                isRunning
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              {isRunning ? (
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  Running...
                </div>
              ) : (
                'Run Code'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="h-96">
        <Editor
          height="100%"
          defaultLanguage={language}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            lineHeight: 20,
            padding: { top: 10, bottom: 10 },
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            lineDecorationsWidth: 5,
            suggest: {
              showKeywords: true,
              showSnippets: true
            },
            quickSuggestions: {
              other: true,
              comments: true,
              strings: true
            }
          }}
        />
      </div>

      {/* Editor Footer */}
      <div className="px-4 py-2 bg-gray-50 border-t rounded-b-lg">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <button
            onClick={handleClearCode}
            className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600 transition-colors font-medium"
          >
            Clear Code
          </button>
          <div className="flex items-center gap-2">
            {showLoadTemplateButton ? (
              <button
                onClick={handleLoadTemplate}
                className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors font-medium"
              >
                Load Template Code
              </button>
            ) : onRunCode ? (
              <button
                onClick={handleRunCode}
                disabled={isRunning}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                  isRunning
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                {isRunning ? (
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    Running...
                  </div>
                ) : (
                  'Run Code'
                )}
              </button>
            ) : (
              <span>Press Ctrl+S to save</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}