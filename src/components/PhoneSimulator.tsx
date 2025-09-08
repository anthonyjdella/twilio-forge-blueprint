'use client';

import { useState, useEffect, useRef } from 'react';
import { PhoneMessage } from '@/types';

interface PhoneSimulatorProps {
  messages?: PhoneMessage[];
  className?: string;
  onUserMessage?: (message: string) => void;
}

export default function PhoneSimulator({ messages = [], className = '', onUserMessage }: PhoneSimulatorProps) {
  const [allMessages, setAllMessages] = useState<PhoneMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive - only within phone container
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      const phoneContainer = messagesEndRef.current.closest('.overflow-y-auto');
      if (phoneContainer) {
        phoneContainer.scrollTop = phoneContainer.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [allMessages]);

  // Update messages when props change
  useEffect(() => {
    setAllMessages(messages);
  }, [messages]);

  const handleSendMessage = () => {
    if (!userInput.trim()) return;

    const newMessage: PhoneMessage = {
      id: Date.now().toString(),
      type: 'text',
      content: userInput,
      timestamp: new Date(),
      sender: 'user'
    };

    setAllMessages(prev => [...prev, newMessage]);
    onUserMessage?.(userInput);
    setUserInput('');
    
    // Simulate bot typing response
    if (userInput.toLowerCase().includes('airport') || userInput.toLowerCase().includes('route')) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const botResponse: PhoneMessage = {
          id: (Date.now() + 1).toString(),
          type: 'rcs',
          content: 'Great! Let me find the best routes to the airport for you.',
          timestamp: new Date(),
          sender: 'bot',
          metadata: {
            quickReplies: ['Show Routes', 'Fastest Option', 'Cheapest Option']
          }
        };
        setAllMessages(prev => [...prev, botResponse]);
      }, 2000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleQuickReply = (reply: string) => {
    const newMessage: PhoneMessage = {
      id: Date.now().toString(),
      type: 'text',
      content: reply,
      timestamp: new Date(),
      sender: 'user'
    };

    setAllMessages(prev => [...prev, newMessage]);
    onUserMessage?.(reply);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className={`bg-black rounded-3xl p-2 shadow-2xl w-72 ${isDarkMode ? 'phone-simulator-dark' : 'phone-simulator-light'} ${className}`}>
      {/* Phone Frame */}
      <div className={`rounded-2xl overflow-hidden transition-colors ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        {/* Status Bar */}
        <div className={`px-6 py-2 flex justify-between items-center text-sm ${isDarkMode ? 'bg-black text-white' : 'bg-white text-black'}`}>
          <div className="flex items-center gap-1">
            <div className="flex gap-1">
              <div className={`w-4 h-2 rounded-sm ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
              <div className={`w-4 h-2 rounded-sm opacity-60 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
              <div className={`w-4 h-2 rounded-sm opacity-30 ${isDarkMode ? 'bg-white' : 'bg-black'}`}></div>
            </div>
            <span className="ml-2 text-xs">Twilio</span>
          </div>
          <div className="text-center">
            <div className={`w-20 h-6 rounded-full mx-auto ${isDarkMode ? 'bg-black' : 'bg-gray-200'}`}></div>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              title="Toggle dark mode"
            >
              {isDarkMode ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 01-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
            <div className="text-xs">100%</div>
          </div>
        </div>

        {/* App Header */}
        <div className="bg-twilio-gradient px-4 py-3 flex items-center text-white">
          <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <div className="flex-1">
            <h3 className="font-semibold">TwiliTransit</h3>
            <p className="text-white text-opacity-80 text-sm">Transportation Assistant</p>
          </div>
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold">T</span>
          </div>
        </div>

        {/* Messages Area */}
        <div className={`min-h-96 max-h-96 overflow-y-auto p-4 space-y-3 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
          {allMessages.map((message) => (
            <MessageBubble key={message.id} message={message} onQuickReply={handleQuickReply} isDarkMode={isDarkMode} />
          ))}
          
          {isTyping && (
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                T
              </div>
              <div className={`rounded-2xl rounded-bl-sm px-4 py-2 shadow-sm ${isDarkMode ? 'bg-gray-700' : 'bg-white'}`}>
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className={`border-t p-3 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className={`flex-1 rounded-full px-4 py-2 text-sm outline-none transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 text-white placeholder-gray-400 border border-gray-600' 
                  : 'bg-gray-100 text-gray-900 placeholder-gray-500'
              }`}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!userInput.trim()}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                userInput.trim() 
                  ? 'bg-twilio-gradient hover:shadow-twilio-lg shadow-twilio' 
                  : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: PhoneMessage;
  onQuickReply?: (reply: string) => void;
  isDarkMode?: boolean;
}

function MessageBubble({ message, onQuickReply, isDarkMode = false }: MessageBubbleProps) {
  const isBot = message.sender === 'bot';
  
  if (message.type === 'rcs' && message.metadata?.quickReplies) {
    return <RCSMessage message={message} onQuickReply={onQuickReply} isDarkMode={isDarkMode} />;
  }

  if (message.type === 'carousel' && message.metadata?.cards) {
    return <CarouselMessage message={message} onQuickReply={onQuickReply} isDarkMode={isDarkMode} />;
  }

  return (
    <div className={`flex items-start gap-2 ${isBot ? '' : 'flex-row-reverse'}`}>
      {isBot && (
        <div className="w-8 h-8 bg-twilio-gradient rounded-full flex items-center justify-center text-white text-sm font-bold shadow-twilio">
          T
        </div>
      )}
      <div className={`max-w-sm lg:max-w-lg px-4 py-2 rounded-2xl shadow-sm ${
        isBot 
          ? isDarkMode ? 'bg-gray-700 text-white rounded-bl-sm' : 'bg-white rounded-bl-sm border border-accent-gray-light' 
          : 'bg-twilio-gradient text-white rounded-br-sm shadow-twilio'
      }`}>
        <p className="text-sm">{message.content}</p>
        <div className={`text-xs mt-1 ${
          isBot 
            ? isDarkMode ? 'text-gray-300' : 'text-gray-600'
            : 'text-white text-opacity-80'
        }`}>
          {new Date(message.timestamp).toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          })}
        </div>
      </div>
    </div>
  );
}

function RCSMessage({ message, onQuickReply, isDarkMode = false }: MessageBubbleProps) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-8 h-8 bg-twilio-gradient rounded-full flex items-center justify-center text-white text-sm font-bold shadow-twilio">
        T
      </div>
      <div className={`rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm max-w-sm lg:max-w-lg ${
        isDarkMode ? 'bg-gray-700 text-white' : 'bg-white border border-accent-gray-light'
      }`}>
        <p className="text-sm mb-3">{message.content}</p>
        
        {message.metadata?.quickReplies && (
          <div className="flex flex-wrap gap-2">
            {message.metadata.quickReplies.map((reply, index) => (
              <button
                key={index}
                onClick={() => onQuickReply?.(reply)}
                className={`px-3 py-1 rounded-full text-xs border transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-accent-red-dark text-white border-accent-red-light hover:bg-accent-red-medium'
                    : 'bg-accent-red-light bg-opacity-10 text-twilio-primary border-accent-red-light hover:bg-opacity-20 hover:shadow-sm'
                }`}
              >
                {reply}
              </button>
            ))}
          </div>
        )}
        
        <div className={`text-xs mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          {new Date(message.timestamp).toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          })}
        </div>
      </div>
    </div>
  );
}

function CarouselMessage({ message, onQuickReply, isDarkMode = false }: MessageBubbleProps) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-8 h-8 bg-twilio-gradient rounded-full flex items-center justify-center text-white text-sm font-bold shadow-twilio">
        T
      </div>
      <div className={`rounded-2xl rounded-bl-sm p-3 shadow-sm max-w-sm lg:max-w-lg ${
        isDarkMode ? 'bg-gray-700 text-white' : 'bg-white'
      }`}>
        <p className="text-sm mb-3">{message.content}</p>
        
        <div className="space-y-2">
          {message.metadata?.cards?.map((card, index) => (
            <div key={index} className={`border rounded-lg p-3 ${
              isDarkMode ? 'border-gray-600' : 'border-gray-200'
            }`}>
              {card.imageUrl && (
                <div className={`w-full h-24 rounded mb-2 flex items-center justify-center ${
                  isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
                }`}>
                  <span className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Image</span>
                </div>
              )}
              <h4 className="font-semibold text-sm">{card.title}</h4>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{card.description}</p>
              
              {card.actions && (
                <div className="flex gap-1 mt-2">
                  {card.actions.map((action, actionIndex) => (
                    <button
                      key={actionIndex}
                      onClick={() => onQuickReply?.(action.label)}
                      className="px-2 py-1 bg-twilio-gradient text-white rounded text-xs hover:shadow-twilio transition-all duration-200 shadow-sm"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className={`text-xs mt-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          {new Date(message.timestamp).toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          })}
        </div>
      </div>
    </div>
  );
}