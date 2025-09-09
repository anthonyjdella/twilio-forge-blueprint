# Developer Guide

This guide provides detailed technical information for developers working on the Twilio Forge Workshop application.

## 🏗️ Architecture Overview

### Component Architecture
```
┌─────────────────────────────────────────────┐
│                 App Layout                  │
│  ┌─────────────────────────────────────────┐│
│  │            Main Page                    ││
│  │  ┌─────────────┬──────────────────────┐ ││
│  │  │  Sidebar    │   Content Area       │ ││
│  │  │             │  ┌─────────────────┐ │ ││
│  │  │ Navigation  │  │  Markdown       │ │ ││
│  │  │ Progress    │  │  Renderer       │ │ ││
│  │  │             │  └─────────────────┘ │ ││
│  │  │             │  ┌─────────────────┐ │ ││
│  │  │             │  │  Code Editor    │ │ ││
│  │  │             │  └─────────────────┘ │ ││
│  │  └─────────────┴──────────────────────┘ ││
│  └─────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────┐│
│  │           Phone Simulator               ││
│  │  ┌─────────────────────────────────────┐││
│  │  │         Carousel Stack              │││
│  │  │  ┌─────┐ ┌─────┐ ┌─────┐           │││
│  │  │  │Card1│ │Card2│ │Card3│           │││
│  │  │  └─────┘ └─────┘ └─────┘           │││
│  │  └─────────────────────────────────────┘││
│  └─────────────────────────────────────────┘│
└─────────────────────────────────────────────┘
```

### Data Flow
```
GitHub API → useGitHubContent → Workshop Steps → MarkdownRenderer
                                      ↓
User Input → CodeEditor → codeExecutor → PhoneSimulator
                                      ↓
                              Progress Store → Navigation
```

## 🧩 Core Components

### PhoneSimulator.tsx
**Purpose**: Renders interactive mobile phone interface with RCS message simulation

**Key Features**:
- Swipeable carousel cards with depth effects
- Dark/light mode toggle
- Message type handling (text, RCS, carousel, business)
- Mouse drag and scroll wheel support

**Important Functions**:
```typescript
// Card stack with drag interaction
function CarouselStack({ cards, onQuickReply, isDarkMode }: CarouselStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  // Handle mouse drag with threshold detection
  const handleMouseUp = () => {
    const deltaX = currentX - startX;
    const threshold = 50;
    
    if (Math.abs(deltaX) > threshold) {
      // Update card index based on drag direction
    }
  };
}
```

**Performance Considerations**:
- Only renders visible cards (current + next 2) for performance
- Uses `transform` and `scale` for smooth animations
- Implements `overflow: hidden` to prevent scrolling issues

### CodeEditor.tsx
**Purpose**: Monaco editor wrapper with Twilio-specific functionality

**Key Features**:
- Template code loading for specific workshop steps
- Real-time code execution with phone preview
- Keyboard shortcuts (Ctrl+Enter to run)
- Clear code functionality

**Template Logic**:
```typescript
const showLoadTemplateButton = (
  currentStepId === 'build-step-3-content-templates-overview' ||
  currentStepId === 'build-step-31-trip-planning-template' ||
  // ... other step IDs
) && templateCode;
```

### codeExecutor.ts
**Purpose**: Safe JavaScript execution environment with Twilio API mocking

**Security Features**:
- Sandboxed execution context
- No access to global objects
- Safe console implementation
- Error boundary handling

**Code Parsing**:
```typescript
// Dynamic content extraction from user code
const titleMatch = code.match(/title:\s*['\"`]([^'\"`]+)['\"`]/);
const bodyMatch = code.match(/body:\s*['\"`]((?:[^'\"`\\]|\\.)*?)['\"`]/);

// Handle multiple quote types and apostrophes
const actionMatches = actionsContent.matchAll(
  /type:\s*"reply"[\s\S]*?title:\s*"([^"]*)"[\s\S]*?payload:\s*"([^"]+)"/g
);
```

**Mock API Implementation**:
```typescript
const mockTwilio = {
  messages: {
    create: (options: any) => {
      // Store message for phone simulation
      twilioMessages.push({
        to: options.to,
        from: options.from,
        body: options.body,
        contentSid: options.contentSid,
        contentVariables: options.contentVariables,
        timestamp: new Date()
      });
      
      return Promise.resolve({ sid: 'SM' + Math.random().toString(36) });
    }
  }
};
```

## 🗂️ State Management

### Progress Store (Zustand)
```typescript
interface ProgressStore {
  progress: WorkshopProgress;
  setCurrentStep: (stepId: string) => void;
  markStepCompleted: (stepId: string) => void;
  resetProgress: () => void;
}
```

**Navigation Logic**:
```typescript
// Safe navigation to prevent index errors
const safeCurrentStepIndex = currentStepIndex === -1 ? 0 : currentStepIndex;

const goToNextStep = () => {
  if (safeCurrentStepIndex < activeWorkshopSteps.length - 1) {
    setCurrentStep(activeWorkshopSteps[safeCurrentStepIndex + 1].id);
  }
};
```

### Auth Store
```typescript
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<void>;
}
```

## 🔌 API Integration

### GitHub Content Hook
```typescript
export function useGitHubContent(config: GitHubConfig) {
  const [content, setContent] = useState<WorkshopStep[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Fetch with caching and fallback
  const fetchContent = useCallback(async () => {
    try {
      const response = await fetch(githubUrl);
      const data = await response.text();
      const parsedContent = parseMarkdownToSteps(data);
      setContent(parsedContent);
    } catch (err) {
      setError(err.message);
      // Use fallback content if available
    }
  }, [config]);
}
```

### Authentication API Routes
```typescript
// /api/auth/login
export async function POST(request: Request) {
  const { email, password } = await request.json();
  
  // Validate credentials
  const isValid = await bcrypt.compare(password, user.password);
  
  if (isValid) {
    const token = jwt.sign({ userId: user.id }, JWT_SECRET);
    return NextResponse.json({ token, user });
  }
}
```

## 🎨 Styling Architecture

### Tailwind Configuration
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        'twilio-red': '#F22F46',
        'primary-navy': '#000D25',
        'accent-gray-light': '#E5E7EB',
      },
      backgroundImage: {
        'twilio-gradient': 'linear-gradient(135deg, #F22F46 0%, #B10F23 100%)',
      }
    }
  }
}
```

### Custom CSS Classes
```css
.phone-simulator-dark {
  @apply bg-gray-900 text-white;
}

.nav-current {
  @apply bg-twilio-gradient text-white shadow-twilio;
}

.carousel-card {
  transform: translateY(var(--offset)) scale(var(--scale));
  z-index: var(--z-index);
  opacity: var(--opacity);
}
```

## 🧪 Testing Strategy

### Component Testing
```typescript
// Example test structure
describe('PhoneSimulator', () => {
  it('should render carousel messages correctly', () => {
    const messages = [
      { id: '1', type: 'carousel', content: 'Test', metadata: { cards: [] } }
    ];
    
    render(<PhoneSimulator messages={messages} />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### Code Execution Testing
```typescript
describe('codeExecutor', () => {
  it('should parse template variables correctly', async () => {
    const code = `title: "Hi {{1}}!"`;
    const result = await executeWorkshopCode('test-step', code);
    
    expect(result.phoneMessages[0].content).toContain('Hi Alex!');
  });
});
```

## 🔧 Development Workflow

### Local Development
1. **Hot Reload**: Next.js automatically reloads on file changes
2. **Type Checking**: TypeScript compilation in real-time
3. **Linting**: ESLint integration with IDE

### Code Quality
```bash
# Run linting
npm run lint

# Type checking
npx tsc --noEmit

# Build verification
npm run build
```

### Git Workflow
```bash
# Feature branch
git checkout -b feature/new-component

# Commit with descriptive message
git commit -m "feat: add swipeable carousel with drag support"

# Push and create PR
git push origin feature/new-component
```

## 🚀 Performance Optimization

### Code Splitting
```typescript
// Dynamic imports for large components
const PhoneSimulator = dynamic(() => import('./PhoneSimulator'), {
  loading: () => <div>Loading...</div>
});
```

### Memoization
```typescript
// Expensive computations
const processedSteps = useMemo(() => {
  return githubContent.map(step => processMarkdown(step));
}, [githubContent]);
```

### Caching Strategy
- **GitHub Content**: 5-minute cache for API calls
- **Static Assets**: Next.js automatic optimization
- **Phone Messages**: Memory cache for session

## 🐛 Debugging Guide

### Common Issues

**1. Carousel Cards Not Stacking**
```typescript
// Check CSS positioning
.carousel-container {
  position: relative;
  overflow: hidden; // Important!
}

.carousel-card {
  position: absolute;
  inset: 0;
}
```

**2. Code Execution Failures**
```typescript
// Add error boundaries
try {
  const result = executeCode(code);
} catch (error) {
  console.error('Code execution failed:', error);
  setExecutionResult({
    success: false,
    error: error.message
  });
}
```

**3. Template Code Not Loading**
```typescript
// Verify step ID matching
const showLoadTemplateButton = currentStepId === 'exact-step-id' && templateCode;
```

### Debug Tools
- **React DevTools**: Component inspection
- **Console Logging**: Execution flow tracking
- **Network Tab**: API call monitoring
- **TypeScript Compiler**: Type error detection

## 📊 Performance Monitoring

### Metrics to Track
- **Page Load Time**: Initial render performance
- **Code Execution Time**: JavaScript evaluation speed
- **Carousel Animation FPS**: Smooth interaction
- **Memory Usage**: Component lifecycle management

### Optimization Techniques
- **Lazy Loading**: Load components on demand
- **Virtual Scrolling**: Handle large datasets
- **Debounced Updates**: Reduce unnecessary re-renders
- **Image Optimization**: Next.js automatic image handling

## 🔐 Security Considerations

### Code Execution Safety
- **Sandboxed Environment**: No access to window/global
- **Input Validation**: Sanitize user code
- **Error Boundaries**: Graceful failure handling
- **CSP Headers**: Content Security Policy

### Authentication Security
- **JWT Tokens**: Secure session management
- **Password Hashing**: bcrypt with salt
- **HTTPS Only**: Secure transmission
- **Input Validation**: Zod schema validation

## 📚 Additional Resources

- **Next.js Documentation**: https://nextjs.org/docs
- **Tailwind CSS**: https://tailwindcss.com/docs
- **Monaco Editor API**: https://microsoft.github.io/monaco-editor/api/
- **Twilio RCS Documentation**: https://www.twilio.com/docs/rcs
- **Zustand State Management**: https://github.com/pmndrs/zustand

---

**For technical questions or contributions, please refer to the main README.md and contact the development team.**