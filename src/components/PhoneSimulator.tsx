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
  
  // Check if we should show business contact profile view
  const showBusinessProfile = messages.some(msg => msg.type === 'business_contact');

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

    // Handle specific quick reply responses
    if (reply === 'Yes, remind me') {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const botResponse: PhoneMessage = {
          id: (Date.now() + 1).toString(),
          type: 'text',
          content: '✅ Perfect! I\'ll send you a reminder 5 minutes before your bus arrives at Main St. Bus Stop.',
          timestamp: new Date(),
          sender: 'bot'
        };
        setAllMessages(prev => [...prev, botResponse]);
      }, 1500);
    } else if (reply === 'No thanks') {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const botResponse: PhoneMessage = {
          id: (Date.now() + 1).toString(),
          type: 'text',
          content: 'No problem! Your trip details are saved. Have a great journey! 🚌',
          timestamp: new Date(),
          sender: 'bot'
        };
        setAllMessages(prev => [...prev, botResponse]);
      }, 1500);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className={`bg-black rounded-3xl p-2 shadow-2xl max-w-xs mx-auto ${isDarkMode ? 'phone-simulator-dark' : 'phone-simulator-light'} ${className}`} style={{ width: 'min(280px, 90vw)', maxWidth: '280px', aspectRatio: '9/19.5' }}>
      {/* Phone Frame */}
      <div className={`rounded-2xl overflow-hidden transition-colors ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
        {/* Status Bar */}
        <div className={`px-6 py-2 flex justify-between items-center text-sm ${isDarkMode ? 'bg-black text-white' : 'bg-white text-black'}`}>
          <div className="flex items-center gap-1">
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
        {showBusinessProfile ? (
          /* Business Contact Header */
          <div className={`px-4 py-3 flex items-center ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-gray-50 text-gray-900'}`}>
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <div className="flex-1">
              <h3 className="font-semibold">Contact info</h3>
            </div>
            <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        ) : (
          /* Regular Chat Header */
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
        )}

        {/* Content Area */}
        {showBusinessProfile ? (
          /* Business Profile Content */
          <BusinessProfileView 
            messages={allMessages} 
            isDarkMode={isDarkMode} 
          />
        ) : (
          /* Messages Area */
          <div className={`overflow-y-auto p-4 space-y-3 ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`} style={{ height: '420px' }}>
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
        )}

        {/* Input Area - Only show for chat mode */}
        {!showBusinessProfile && (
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
        )}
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

  if (message.type === 'business_contact' && message.metadata?.businessInfo) {
    return <BusinessContactMessage message={message} isDarkMode={isDarkMode} />;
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
                className="px-3 py-1 rounded-full text-xs border transition-all duration-200 bg-accent-red-light text-white border-accent-red-medium hover:bg-accent-red-medium hover:shadow-sm"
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
        
        <CarouselStack cards={message.metadata?.cards || []} onQuickReply={onQuickReply} isDarkMode={isDarkMode} />
        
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

function BusinessContactMessage({ message, isDarkMode = false }: MessageBubbleProps) {
  const businessInfo = message.metadata?.businessInfo;
  
  if (!businessInfo) return null;

  return (
    <div className="w-full max-w-sm lg:max-w-lg">
      {/* Business Contact Header - mimics RCS business profile view */}
      <div className={`rounded-2xl overflow-hidden shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white border border-gray-200'}`}>
        {/* Banner Image */}
        <div className="relative h-20 bg-gradient-to-r from-blue-500 to-purple-600 overflow-hidden">
          <div className="absolute inset-0 bg-black/20"></div>
          <div className="absolute bottom-2 left-4 flex items-center gap-3">
            {/* Logo */}
            <div className="w-12 h-12 bg-white rounded-full p-1 shadow-lg">
              <div className="w-full h-full bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
            </div>
            {/* Business Name */}
            <div>
              <div className="flex items-center gap-1">
                <h3 className="text-white font-bold text-lg">{businessInfo.name}</h3>
                {businessInfo.verified && (
                  <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.286.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <p className="text-white text-opacity-90 text-sm">RCS Business Messaging</p>
            </div>
          </div>
        </div>
        
        {/* Business Info */}
        <div className="p-4">
          <p className={`text-sm mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {businessInfo.description}
          </p>
          
          {/* Action Buttons */}
          <div className="flex gap-2">
            <button className="flex-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors">
              Message
            </button>
            <button className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isDarkMode 
                ? 'bg-gray-700 hover:bg-gray-600 text-white border border-gray-600' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
            }`}>
              Call
            </button>
          </div>
          
          {/* RCS Capabilities */}
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span>Rich messaging • Verified business • Read receipts</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className={`text-xs mt-2 text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
        {new Date(message.timestamp).toLocaleTimeString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        })}
      </div>
    </div>
  );
}


interface BusinessProfileViewProps {
  messages: PhoneMessage[];
  isDarkMode: boolean;
}

function BusinessProfileView({ messages, isDarkMode }: BusinessProfileViewProps) {
  const businessMessage = messages.find(msg => msg.type === 'business_contact');
  const businessInfo = businessMessage?.metadata?.businessInfo;
  
  if (!businessInfo) return null;

  return (
    <div className={`overflow-y-auto ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`} style={{ height: '420px' }}>
      {/* Banner Section */}
      <div className="relative h-16 bg-gradient-to-r from-blue-500 to-purple-600 overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
      </div>
      
      {/* Profile Info Section */}
      <div className="relative px-3 -mt-8">
        {/* Profile Picture */}
        <div className="w-16 h-16 bg-white rounded-full p-1 shadow-lg mb-3 mx-auto">
          <div className="w-full h-full bg-gradient-to-br from-red-500 to-orange-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">T</span>
          </div>
        </div>
        
        {/* Business Name & Verification */}
        <div className="mb-3 text-center">
          <div className="flex items-center gap-1 mb-1 justify-center">
            <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {businessInfo.name}
            </h1>
            {businessInfo.verified && (
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.286.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Business account
          </p>
        </div>
        
        {/* Description */}
        <div className="mb-4 text-center">
          <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
            {businessInfo.description}
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-2 mb-4">
          <button className="flex-1 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Message
          </button>
          <button className={`flex-1 px-3 py-2 rounded-full text-sm font-medium transition-colors flex items-center justify-center gap-1 ${
            isDarkMode 
              ? 'bg-gray-800 hover:bg-gray-700 text-white border border-gray-700' 
              : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300'
          }`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            Call
          </button>
        </div>
        
      </div>
    </div>
  );
}

interface CarouselStackProps {
  cards: any[];
  onQuickReply?: (reply: string) => void;
  isDarkMode: boolean;
}

function CarouselStack({ cards, onQuickReply, isDarkMode }: CarouselStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);

  if (cards.length === 0) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setCurrentX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setCurrentX(e.clientX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    
    const deltaX = currentX - startX;
    const threshold = 50; // Minimum drag distance to trigger swipe
    
    if (Math.abs(deltaX) > threshold) {
      if (deltaX > 0 && currentIndex > 0) {
        // Dragged right, go to previous card
        setCurrentIndex(prev => prev - 1);
      } else if (deltaX < 0 && currentIndex < cards.length - 1) {
        // Dragged left, go to next card
        setCurrentIndex(prev => prev + 1);
      }
    }
    
    setIsDragging(false);
    setStartX(0);
    setCurrentX(0);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    
    if (e.deltaY > 0 && currentIndex < cards.length - 1) {
      // Scroll down, next card
      setCurrentIndex(prev => prev + 1);
    } else if (e.deltaY < 0 && currentIndex > 0) {
      // Scroll up, previous card
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <div className="relative h-48 mb-2">
      {/* Card Stack */}
      <div 
        className="relative w-full h-full overflow-hidden cursor-grab select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
      >
        {cards.map((card, index) => {
          // Calculate the position relative to current card
          const position = index - currentIndex;
          
          // Only show current card and next few cards in the stack
          if (position < 0 || position >= 3) return null;

          return (
            <div
              key={index}
              className={`absolute inset-0 transition-all duration-300 ease-out`}
              style={{
                // Stack cards on top of each other with slight offset for depth
                transform: `translateY(${position * 4}px) scale(${1 - position * 0.05})`,
                zIndex: cards.length - position,
                opacity: position === 0 ? 1 : 0.8 - (position * 0.2),
              }}
            >
              <div className={`border rounded-lg p-4 h-full shadow-lg ${
                isDarkMode ? 'border-gray-600 bg-gray-700' : 'border-gray-200 bg-white'
              }`}>
                {card.imageUrl && (
                  <div className="w-full h-24 rounded mb-3 overflow-hidden">
                    <img 
                      src={card.imageUrl} 
                      alt={card.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.className = `w-full h-24 rounded mb-3 flex items-center justify-center ${
                            isDarkMode ? 'bg-gray-600' : 'bg-gray-200'
                          }`;
                          parent.innerHTML = `<span class="text-xs ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}">🖼️ Image</span>`;
                        }
                      }}
                    />
                  </div>
                )}
                <h4 className="font-semibold text-sm mb-2">{card.title}</h4>
                <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {card.description}
                </p>
                
                {card.actions && (
                  <div className="flex flex-col gap-2 mt-auto">
                    {card.actions.map((action: any, actionIndex: number) => (
                      <button
                        key={actionIndex}
                        onClick={() => {
                          if (action.url) {
                            window.open(action.url, '_blank', 'noopener,noreferrer');
                          } else {
                            onQuickReply?.(action.label);
                          }
                        }}
                        className="px-3 py-2 bg-accent-red-light text-white rounded-lg text-xs font-medium hover:bg-accent-red-medium hover:shadow-md transition-all duration-200 shadow-sm cursor-pointer"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Dots */}
      <div className="flex justify-center gap-2 mt-3">
        {cards.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`rounded-full transition-all duration-200 ${
              index === currentIndex 
                ? 'w-3 h-3 bg-accent-red-light shadow-lg border-2 border-white' 
                : isDarkMode 
                  ? 'w-2 h-2 bg-gray-500 hover:bg-gray-400 opacity-60 hover:opacity-80' 
                  : 'w-2 h-2 bg-gray-400 hover:bg-gray-500 opacity-60 hover:opacity-80'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
