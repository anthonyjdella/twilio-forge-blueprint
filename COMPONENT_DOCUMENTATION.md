# Component Documentation

This document provides detailed information about all React components in the Twilio Forge Workshop application.

## 📱 PhoneSimulator Component

**Location:** `src/components/PhoneSimulator.tsx`

**Purpose:** Renders an interactive mobile phone interface that simulates RCS messaging experiences.

### Props Interface
```typescript
interface PhoneSimulatorProps {
  messages?: PhoneMessage[];
  className?: string;
  onUserMessage?: (message: string) => void;
}
```

### Key Features
- **Swipeable Carousel**: Dating app-style card stack with depth effects
- **Dark/Light Mode**: Toggle between themes with persistence
- **Message Types**: Support for text, RCS, carousel, and business contact messages
- **Interactive Elements**: Quick replies, action buttons, and user input
- **Mouse & Touch Support**: Drag gestures and scroll wheel navigation

### Sub-Components

#### CarouselStack
```typescript
interface CarouselStackProps {
  cards: any[];
  onQuickReply?: (reply: string) => void;
  isDarkMode: boolean;
}
```

**Features:**
- Stacked card layout with translateY and scale transforms
- Mouse drag detection with 50px threshold
- Scroll wheel navigation support
- Navigation dots with active state indication
- Performance optimization (only renders visible cards)

**Animation Logic:**
```typescript
const position = index - currentIndex;
const style = {
  transform: `translateY(${position * 4}px) scale(${1 - position * 0.05})`,
  zIndex: cards.length - position,
  opacity: position === 0 ? 1 : 0.8 - (position * 0.2),
};
```

#### MessageBubble
Renders individual message types with appropriate styling and interactions.

**Message Type Routing:**
```typescript
if (message.type === 'rcs' && message.metadata?.quickReplies) {
  return <RCSMessage />;
}
if (message.type === 'carousel' && message.metadata?.cards) {
  return <CarouselMessage />;
}
if (message.type === 'business_contact') {
  return <BusinessContactMessage />;
}
```

### Usage Example
```tsx
<PhoneSimulator
  messages={[
    {
      id: '1',
      type: 'carousel',
      content: 'Choose your route:',
      timestamp: new Date(),
      sender: 'bot',
      metadata: {
        cards: [
          {
            title: 'Express Bus',
            description: 'Fast and direct',
            actions: [{ label: 'Select', action: 'select_express' }]
          }
        ]
      }
    }
  ]}
  onUserMessage={(msg) => console.log('User sent:', msg)}
/>
```

---

## 💻 CodeEditor Component

**Location:** `src/components/CodeEditor.tsx`

**Purpose:** Monaco-based code editor with Twilio workshop-specific functionality.

### Props Interface
```typescript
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
```

### Key Features
- **Monaco Editor Integration**: Full-featured code editor with IntelliSense
- **Template Loading**: Step-specific code templates
- **Real-time Execution**: Run code and see results in phone simulator
- **Keyboard Shortcuts**: Ctrl+Enter to run, Ctrl+S prevention
- **Code Management**: Clear and load template functions

### Template Logic
```typescript
const showLoadTemplateButton = (
  currentStepId === 'build-step-3-content-templates-overview' ||
  currentStepId === 'build-step-31-trip-planning-template' ||
  currentStepId === 'build-step-3-1-trip-planning-template' ||
  currentStepId === 'build-step-32-bus-boarding-template' ||
  currentStepId === 'build-step-3-2-bus-boarding-template'
) && templateCode;
```

### Editor Configuration
```typescript
editor.updateOptions({
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  fontSize: 14,
  lineHeight: 20,
  padding: { top: 10 },
  suggest: {
    showKeywords: true,
    showSnippets: true
  }
});
```

### Usage Example
```tsx
<CodeEditor
  initialCode="console.log('Hello, Twilio!');"
  language="javascript"
  onCodeChange={setCode}
  onRunCode={executeCode}
  isRunning={isExecuting}
  currentStepId="build-step-3-content-templates-overview"
  templateCode={contentTemplateCode}
/>
```

---

## 📄 CodeOutput Component

**Location:** `src/components/CodeOutput.tsx`

**Purpose:** Display code execution results with syntax highlighting and error handling.

### Props Interface
```typescript
interface CodeOutputProps {
  result: CodeExecutionResult | null;
  isRunning?: boolean;
  className?: string;
}
```

### Features
- **Execution Status**: Loading states and success/error indicators
- **Syntax Highlighting**: Formatted output with code blocks
- **Error Display**: Clear error messages with debugging info
- **Performance Metrics**: Execution time and status information

### Usage Example
```tsx
<CodeOutput
  result={{
    success: true,
    output: "Message sent successfully!",
    phoneMessages: [/* phone messages */]
  }}
  isRunning={false}
/>
```

---

## 📝 MarkdownRenderer Component

**Location:** `src/components/MarkdownRenderer.tsx`

**Purpose:** Render GitHub markdown content with syntax highlighting and link handling.

### Props Interface
```typescript
interface MarkdownRendererProps {
  content: string;
  className?: string;
}
```

### Features
- **Markdown Parsing**: Full GitHub-flavored markdown support
- **Syntax Highlighting**: Code blocks with Prism.js
- **Link Handling**: External links open in new tabs
- **Security**: XSS protection and content sanitization

### Usage Example
```tsx
<MarkdownRenderer
  content={`
# Workshop Step 1
This is a markdown content with [links](https://twilio.com) and code:

\`\`\`javascript
console.log('Hello!');
\`\`\`
  `}
/>
```

---

## 🔐 Authentication Components

### AuthModal Component

**Location:** `src/components/auth/AuthModal.tsx`

**Purpose:** Modal dialog for user authentication (login/register/verify).

```typescript
interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register' | 'verify';
  onSuccess?: (user: User) => void;
}
```

### LoginForm Component

**Location:** `src/components/auth/LoginForm.tsx`

**Features:**
- Email/password validation
- JWT token handling
- Error display and recovery
- Loading states

### RegisterForm Component

**Location:** `src/components/auth/RegisterForm.tsx`

**Features:**
- User registration with validation
- Email verification flow
- Password strength requirements
- Form state management

### VerifyEmailForm Component

**Location:** `src/components/auth/VerifyEmailForm.tsx`

**Features:**
- Email verification token input
- Token validation and confirmation
- Success/error state handling

---

## 🎨 Styling Patterns

### Tailwind CSS Classes
```typescript
// Common button styles
const buttonClasses = `
  px-4 py-2 rounded-lg font-medium transition-all duration-200
  bg-twilio-gradient text-white hover:shadow-twilio-lg
  disabled:opacity-50 disabled:cursor-not-allowed
`;

// Card styling
const cardClasses = `
  bg-white rounded-xl shadow-twilio border border-accent-gray-light
  p-6 hover:shadow-lg transition-shadow duration-200
`;

// Phone simulator styling
const phoneClasses = `
  bg-black rounded-3xl p-2 shadow-2xl max-w-xs mx-auto
  phone-simulator-dark
`;
```

### Theme Variables
```css
:root {
  --twilio-red: #F22F46;
  --primary-navy: #000D25;
  --accent-gray-light: #E5E7EB;
  --shadow-twilio: 0 4px 20px rgba(242, 47, 70, 0.15);
}
```

---

## 🔄 State Management Integration

### Progress Store Usage
```typescript
import { useProgressStore } from '@/stores/progress';

function MyComponent() {
  const { progress, setCurrentStep, markStepCompleted } = useProgressStore();
  
  const handleNext = () => {
    markStepCompleted(currentStep.id);
    setCurrentStep(nextStep.id);
  };
}
```

### Auth Store Usage
```typescript
import { useAuthStore } from '@/store/authStore';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  
  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      // Handle success
    } catch (error) {
      // Handle error
    }
  };
}
```

---

## 🧪 Component Testing

### Testing Patterns
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PhoneSimulator } from './PhoneSimulator';

describe('PhoneSimulator', () => {
  const mockMessages = [
    {
      id: '1',
      type: 'text' as const,
      content: 'Hello!',
      timestamp: new Date(),
      sender: 'bot' as const
    }
  ];

  it('renders messages correctly', () => {
    render(<PhoneSimulator messages={mockMessages} />);
    expect(screen.getByText('Hello!')).toBeInTheDocument();
  });

  it('handles user input', async () => {
    const onUserMessage = jest.fn();
    render(
      <PhoneSimulator 
        messages={mockMessages} 
        onUserMessage={onUserMessage} 
      />
    );
    
    const input = screen.getByPlaceholderText('Type a message...');
    const sendButton = screen.getByRole('button');
    
    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(sendButton);
    
    expect(onUserMessage).toHaveBeenCalledWith('Test message');
  });
});
```

### Mock Data Generators
```typescript
export const createMockMessage = (overrides = {}): PhoneMessage => ({
  id: Math.random().toString(),
  type: 'text',
  content: 'Mock message',
  timestamp: new Date(),
  sender: 'bot',
  ...overrides
});

export const createMockCarouselMessage = (cards: any[] = []): PhoneMessage => ({
  id: Math.random().toString(),
  type: 'carousel',
  content: 'Choose an option:',
  timestamp: new Date(),
  sender: 'bot',
  metadata: { cards }
});
```

---

## 📊 Performance Optimization

### React Optimization Patterns
```typescript
// Memoized expensive computations
const processedCards = useMemo(() => {
  return cards.map(card => processCardData(card));
}, [cards]);

// Memoized callbacks to prevent re-renders
const handleCardSwipe = useCallback((direction: 'left' | 'right') => {
  setCurrentIndex(prev => {
    if (direction === 'left' && prev < cards.length - 1) {
      return prev + 1;
    }
    if (direction === 'right' && prev > 0) {
      return prev - 1;
    }
    return prev;
  });
}, [cards.length]);

// Lazy loading for heavy components
const HeavyComponent = lazy(() => import('./HeavyComponent'));
```

### Virtual Scrolling (for large datasets)
```typescript
const VirtualizedList = ({ items, itemHeight = 60 }: VirtualizedListProps) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerHeight = 400;
  
  const visibleStart = Math.floor(scrollTop / itemHeight);
  const visibleEnd = Math.min(
    visibleStart + Math.ceil(containerHeight / itemHeight),
    items.length
  );
  
  const visibleItems = items.slice(visibleStart, visibleEnd);
  
  return (
    <div 
      className="overflow-auto" 
      style={{ height: containerHeight }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ height: items.length * itemHeight, position: 'relative' }}>
        {visibleItems.map((item, index) => (
          <div
            key={visibleStart + index}
            style={{
              position: 'absolute',
              top: (visibleStart + index) * itemHeight,
              height: itemHeight,
              width: '100%'
            }}
          >
            {/* Item content */}
          </div>
        ))}
      </div>
    </div>
  );
};
```

---

## 🛠️ Component Development Guidelines

### File Structure
```
src/components/
├── ComponentName/
│   ├── index.tsx          # Main component
│   ├── ComponentName.tsx  # Implementation
│   ├── types.ts          # TypeScript interfaces
│   ├── hooks.ts          # Component-specific hooks
│   ├── utils.ts          # Helper functions
│   └── __tests__/        # Test files
│       ├── ComponentName.test.tsx
│       └── fixtures.ts
```

### TypeScript Best Practices
```typescript
// Use strict interfaces
interface ComponentProps {
  required: string;
  optional?: number;
  callback: (value: string) => void;
}

// Use proper typing for refs
const elementRef = useRef<HTMLDivElement>(null);

// Use proper event typing
const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  event.preventDefault();
  // Handle click
};

// Use discriminated unions for complex state
type LoadingState = 
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: any }
  | { status: 'error'; error: string };
```

### Accessibility Guidelines
```typescript
// ARIA labels and roles
<button
  role="button"
  aria-label="Close modal"
  aria-pressed={isPressed}
  onClick={handleClick}
>
  <span aria-hidden="true">×</span>
</button>

// Keyboard navigation
const handleKeyDown = (event: React.KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    handleClick();
  }
};

// Focus management
useEffect(() => {
  if (isOpen && modalRef.current) {
    modalRef.current.focus();
  }
}, [isOpen]);
```

---

**This component documentation should be updated as components are modified or new ones are added. Each component should include comprehensive TypeScript interfaces, usage examples, and testing patterns.**