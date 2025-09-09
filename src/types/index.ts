export interface WorkshopStep {
  id: string;
  title: string;
  description: string;
  content: string;
  codeSnippet?: string;
  expectedOutput?: string;
  phonePreview?: PhoneMessage[];
  resources?: Resource[];
  prerequisites?: string[];
  estimatedTime?: number;
}

export interface PhoneMessage {
  id: string;
  type: 'text' | 'rcs' | 'image' | 'carousel' | 'quick_reply' | 'business_contact';
  content: string;
  timestamp: Date;
  sender: 'user' | 'bot';
  metadata?: {
    mediaUrl?: string;
    quickReplies?: string[];
    cards?: CarouselCard[];
    businessInfo?: {
      name: string;
      description: string;
      logo: string;
      banner: string;
      verified: boolean;
    };
  };
}

export interface CarouselCard {
  title: string;
  description: string;
  imageUrl?: string;
  actions?: { label: string; action: string; url?: string }[];
}

export interface Resource {
  title: string;
  url: string;
  type: 'documentation' | 'code' | 'video' | 'external';
}

export interface WorkshopProgress {
  currentStep: string;
  completedSteps: string[];
  startedAt: Date;
  lastUpdated: Date;
}

export interface CodeExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  phoneMessages?: PhoneMessage[];
}