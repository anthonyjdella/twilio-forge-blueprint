'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

interface VerifyPhoneFormProps {
  phone: string;
  onSuccess: () => void;
  onBack: () => void;
}

export function VerifyPhoneForm({ phone, onSuccess, onBack }: VerifyPhoneFormProps) {
  const [verificationCode, setVerificationCode] = useState('');
  const { verifyPhone, isLoading, error } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await verifyPhone({ phone, verificationCode });
    if (result.success) {
      onSuccess();
    }
  };

  const handleResendCode = async () => {
    // TODO: Implement resend functionality
    console.log('Resending verification code to:', phone);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="w-16 h-16 bg-accent-red-light rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-sm">
          <span style={{ color: "#000D25 !important" }}>
            We've sent a verification code to <strong>{phone}</strong>. 
            Please check your phone and enter the code below.
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <div>
          <label 
            htmlFor="verificationCode" 
            className="block text-sm font-medium text-gray-700 mb-1"
            style={{ color: "#000D25 !important" }}
          >
            Verification Code
          </label>
          <input
            id="verificationCode"
            type="text"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium text-center text-lg font-mono"
            placeholder="Enter verification code"
            maxLength={10}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || verificationCode.length < 4}
          className="w-full bg-accent-red-medium text-white py-2 px-4 rounded-md hover:bg-accent-red-dark focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Verifying...' : 'Verify Phone'}
        </button>

        <div className="text-center space-y-2">
          <button
            type="button"
            onClick={handleResendCode}
            className="text-accent-red-medium hover:text-accent-red-dark text-sm font-medium"
          >
            Didn't receive the code? Resend
          </button>
          
          <div>
            <button
              type="button"
              onClick={onBack}
              className="text-gray-600 hover:text-gray-800 text-sm"
              style={{ color: "#000D25 !important" }}
            >
              ← Back to registration
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}