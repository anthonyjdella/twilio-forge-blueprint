export interface User {
  id: string;
  email: string;
  password: string;
  isVerified: boolean;
  verificationToken?: string;
  createdAt: Date;
  updatedAt: Date;
  profile?: UserProfile;
}

export interface UserWithoutPassword {
  id: string;
  email: string;
  isVerified: boolean;
  verificationToken?: string;
  createdAt: Date;
  updatedAt: Date;
  profile?: UserProfile;
}

export interface UserProfile {
  firstName?: string;
  lastName?: string;
  phone?: string;
  company?: string;
  role?: string;
  workshopProgress: WorkshopProgress;
}

export interface WorkshopProgress {
  currentStepId: string;
  completedSteps: string[];
  startedAt: Date;
  lastAccessedAt: Date;
  totalTimeSpent: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  phone: string;
  firstName?: string;
  lastName?: string;
  company?: string;
}

export interface VerifyPhoneRequest {
  phone: string;
  verificationCode: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: User | UserWithoutPassword;
  token?: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export interface TwilioVerifyResponse {
  sid: string;
  status: 'pending' | 'approved' | 'canceled';
  to: string;
}