'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';
import { VerifyPhoneForm } from './VerifyEmailForm';

type AuthMode = 'login' | 'register' | 'verify';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: AuthMode;
}

export function AuthModal({ isOpen, onClose, initialMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [pendingPhone, setPendingPhone] = useState<string>('');
  const { clearError } = useAuthStore();

  if (!isOpen) return null;

  const handleModeChange = (newMode: AuthMode) => {
    clearError();
    setMode(newMode);
  };

  const handleRegistrationSuccess = (phone: string) => {
    setPendingPhone(phone);
    setMode('verify');
  };

  const handleClose = () => {
    clearError();
    setMode('login');
    setPendingPhone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 
              className="text-2xl font-bold text-gray-900"
              style={{ color: "#000D25 !important" }}
            >
              {mode === 'login' && 'Welcome Back'}
              {mode === 'register' && 'Create Account'}
              {mode === 'verify' && 'Verify Phone'}
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="space-y-4">
            {mode === 'login' && (
              <LoginForm 
                onSuccess={handleClose}
                onSwitchToRegister={() => handleModeChange('register')}
              />
            )}
            
            {mode === 'register' && (
              <RegisterForm 
                onSuccess={handleRegistrationSuccess}
                onSwitchToLogin={() => handleModeChange('login')}
              />
            )}
            
            {mode === 'verify' && (
              <VerifyPhoneForm 
                phone={pendingPhone}
                onSuccess={handleClose}
                onBack={() => handleModeChange('register')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}