'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

interface RegisterFormProps {
  onSuccess: (email: string) => void;
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    firstName: '',
    lastName: '',
    company: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const { register, isLoading, error } = useAuthStore();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'confirmPassword' || name === 'password') {
      setPasswordError('');
    }
  };

  const validatePassword = () => {
    if (formData.password !== formData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return false;
    }
    if (formData.password.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePassword()) {
      return;
    }

    const result = await register({
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      firstName: formData.firstName || undefined,
      lastName: formData.lastName || undefined,
      company: formData.company || undefined,
    });

    if (result.success) {
      onSuccess(formData.phone);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label 
            htmlFor="firstName" 
            className="block text-sm font-medium text-gray-700 mb-1"
            style={{ color: "#000D25 !important" }}
          >
            First Name
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            value={formData.firstName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
            placeholder="John"
          />
        </div>
        <div>
          <label 
            htmlFor="lastName" 
            className="block text-sm font-medium text-gray-700 mb-1"
            style={{ color: "#000D25 !important" }}
          >
            Last Name
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            value={formData.lastName}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
            placeholder="Doe"
          />
        </div>
      </div>

      <div>
        <label 
          htmlFor="email" 
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{ color: "#000D25 !important" }}
        >
          Email Address *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
          placeholder="john@example.com"
        />
      </div>

      <div>
        <label 
          htmlFor="phone" 
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{ color: "#000D25 !important" }}
        >
          Phone Number *
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
          placeholder="+1234567890"
        />
        <div className="mt-2 space-y-1">
          <p className="text-xs text-gray-600" style={{ color: "#000D25 !important" }}>
            Include country code (e.g., +1 for US)
          </p>
          <p className="text-xs text-gray-500" style={{ color: "#666666 !important" }}>
            📱 You will receive a verification text message. Standard message and data rates may apply.
          </p>
          <p className="text-xs text-gray-400" style={{ color: "#999999 !important" }}>
            Powered by <span className="font-medium">Twilio Verify</span> - secure phone verification
          </p>
        </div>
      </div>

      <div>
        <label 
          htmlFor="company" 
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{ color: "#000D25 !important" }}
        >
          Company
        </label>
        <input
          id="company"
          name="company"
          type="text"
          value={formData.company}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
          placeholder="Your Company"
        />
      </div>

      <div>
        <label 
          htmlFor="password" 
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{ color: "#000D25 !important" }}
        >
          Password *
        </label>
        <input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
          placeholder="At least 8 characters"
        />
      </div>

      <div>
        <label 
          htmlFor="confirmPassword" 
          className="block text-sm font-medium text-gray-700 mb-1"
          style={{ color: "#000D25 !important" }}
        >
          Confirm Password *
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:border-accent-red-medium"
          placeholder="Confirm your password"
        />
        {passwordError && (
          <p className="text-red-600 text-sm mt-1">{passwordError}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-accent-red-medium text-white py-2 px-4 rounded-md hover:bg-accent-red-dark focus:outline-none focus:ring-2 focus:ring-accent-red-medium focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Creating Account...' : 'Create Account'}
      </button>

      <div className="text-center text-sm">
        <span style={{ color: "#000D25 !important" }}>
          Already have an account?{' '}
        </span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-accent-red-medium hover:text-accent-red-dark font-medium"
        >
          Sign in
        </button>
      </div>
    </form>
  );
}