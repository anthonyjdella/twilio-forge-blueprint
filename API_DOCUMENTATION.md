# API Documentation

This document provides comprehensive information about all API endpoints in the Twilio Forge Workshop application.

## 🔐 Authentication Endpoints

### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully. Please check your email for verification.",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "profile": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "isVerified": false
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid input data
- `409 Conflict`: Email already exists

---

### POST /api/auth/login
Authenticate user and return JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "profile": {
      "firstName": "John",
      "lastName": "Doe"
    },
    "isVerified": true
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing email or password
- `401 Unauthorized`: Invalid credentials
- `403 Forbidden`: Email not verified

---

### POST /api/auth/verify
Verify user email address with verification token.

**Request Body:**
```json
{
  "token": "verification-token-string"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "isVerified": true
  }
}
```

**Error Responses:**
- `400 Bad Request`: Invalid or expired token
- `404 Not Found`: User not found

## 📊 Data Models

### User Model
```typescript
interface User {
  id: string;
  email: string;
  password: string; // Hashed with bcrypt
  profile: {
    firstName: string;
    lastName: string;
  };
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### JWT Payload
```typescript
interface JWTPayload {
  userId: string;
  email: string;
  iat: number; // Issued at
  exp: number; // Expiration
}
```

### Workshop Progress
```typescript
interface WorkshopProgress {
  currentStep: string;
  completedSteps: string[];
  startedAt: Date;
  lastUpdated: Date;
}
```

### Phone Message
```typescript
interface PhoneMessage {
  id: string;
  type: 'text' | 'rcs' | 'carousel' | 'business_contact';
  content: string;
  timestamp: Date;
  sender: 'user' | 'bot';
  metadata?: {
    quickReplies?: string[];
    cards?: CarouselCard[];
    businessInfo?: BusinessInfo;
  };
}
```

### Code Execution Result
```typescript
interface CodeExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  phoneMessages?: PhoneMessage[];
}
```

## 🔧 Internal APIs

### Code Execution Engine

**Function:** `executeCode(code: string): Promise<CodeExecutionResult>`

**Purpose:** Safely execute JavaScript code in sandboxed environment

**Features:**
- Sandboxed execution context
- Mock Twilio API objects
- Console output capturing
- Error handling and recovery

**Example Usage:**
```typescript
const result = await executeCode(`
  const client = require('twilio')(accountSid, authToken);
  
  const message = await client.messages.create({
    from: 'whatsapp:+14155238886',
    to: 'whatsapp:+15551234567',
    body: 'Hello from TwiliTransit!'
  });
  
  console.log('Message sent:', message.sid);
`);
```

**Response:**
```json
{
  "success": true,
  "output": "📤 Twilio message created:\n  To: whatsapp:+15551234567\n  From: whatsapp:+14155238886\n  Body: Hello from TwiliTransit!\nMessage sent: SM1234567890abcdef",
  "phoneMessages": [
    {
      "id": "sim-1234567890-0",
      "type": "text",
      "content": "👋 Hello from TwiliTransit!",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "sender": "bot"
    }
  ]
}
```

---

### Workshop Code Execution

**Function:** `executeWorkshopCode(stepId: string, code: string): Promise<CodeExecutionResult>`

**Purpose:** Execute code with step-specific enhancements and phone simulation

**Supported Steps:**
- `build-step-3-content-templates-overview`
- `build-step-31-trip-planning-template` / `build-step-3-1-trip-planning-template`
- `build-step-32-bus-boarding-template` / `build-step-3-2-bus-boarding-template`

**Enhanced Features:**
- Dynamic content parsing from actual code
- Template variable replacement
- RCS message structure generation
- Carousel card creation

---

### GitHub Content Integration

**Hook:** `useGitHubContent(config: GitHubConfig)`

**Purpose:** Fetch and parse workshop content from GitHub repository

**Configuration:**
```typescript
interface GitHubConfig {
  owner: string;
  repo: string;
  path: string;
  branch: string;
  cacheDuration: number;
  fallbackContent?: WorkshopStep[];
}
```

**Return Value:**
```typescript
{
  content: WorkshopStep[];
  isLoading: boolean;
  error: string | null;
  isUsingFallback: boolean;
  lastUpdated: Date | null;
  refresh: () => void;
}
```

## 🔒 Security Implementation

### Password Hashing
```typescript
import bcrypt from 'bcryptjs';

// Hash password during registration
const saltRounds = 12;
const hashedPassword = await bcrypt.hash(password, saltRounds);

// Verify password during login
const isValid = await bcrypt.compare(password, user.hashedPassword);
```

### JWT Token Management
```typescript
import jwt from 'jsonwebtoken';

// Generate token
const token = jwt.sign(
  { userId: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Verify token
const decoded = jwt.verify(token, process.env.JWT_SECRET) as JWTPayload;
```

### Input Validation
```typescript
import { z } from 'zod';

const RegisterSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required')
});
```

## 🚀 Mock API Implementation

### Twilio Messages API
```typescript
const mockTwilio = {
  messages: {
    create: (options: any) => {
      // Log message creation
      outputLines.push(`📤 Twilio message created:`);
      outputLines.push(`  To: ${options.to || '[missing]'}`);
      outputLines.push(`  From: ${options.from || '[missing]'}`);
      outputLines.push(`  Body: ${options.body || '[missing]'}`);
      
      // Store for phone simulation
      twilioMessages.push({
        to: options.to,
        from: options.from,
        body: options.body,
        contentSid: options.contentSid,
        contentVariables: options.contentVariables,
        timestamp: new Date()
      });
      
      return Promise.resolve({ 
        sid: 'SM' + Math.random().toString(36).substr(2, 32) 
      });
    }
  }
};
```

### Content Template API
```typescript
const mockContentAPI = {
  v1: {
    contents: {
      create: (options: any) => {
        outputLines.push(`📋 Twilio Content Template created:`);
        outputLines.push(`  FriendlyName: ${options.friendlyName}`);
        outputLines.push(`  Language: ${options.language}`);
        
        const templateSid = 'HX' + Math.random().toString(36).substr(2, 32);
        
        return Promise.resolve({
          sid: templateSid,
          friendlyName: options.friendlyName,
          language: options.language
        });
      }
    }
  }
};
```

## 📱 Phone Simulator Integration

### Message Type Conversion
```typescript
function convertTwilioMessageToPhoneMessage(twilioMsg: any, index: number): PhoneMessage {
  let messageType: 'text' | 'rcs' | 'carousel' = 'text';
  let content = twilioMsg.body || 'Message sent successfully';
  let metadata: any = undefined;
  
  // Handle RCS content templates
  if (twilioMsg.contentSid) {
    messageType = 'rcs';
    
    if (twilioMsg.contentVariables) {
      const variables = JSON.parse(twilioMsg.contentVariables);
      
      // Handle carousel content
      if (variables.routes || variables.cards) {
        messageType = 'carousel';
        metadata = {
          cards: variables.routes.map((item: any) => ({
            title: item.title,
            description: item.description,
            actions: [{ label: item.action, action: `select_${item.id}` }]
          }))
        };
      }
      
      // Handle quick replies
      else if (variables.quickReplies) {
        metadata = {
          quickReplies: variables.quickReplies
        };
      }
    }
  }
  
  return {
    id: `sim-${Date.now()}-${index}`,
    type: messageType,
    content: content,
    timestamp: new Date(),
    sender: 'bot',
    metadata: metadata
  };
}
```

## 🔍 Error Handling

### API Error Response Format
```typescript
interface APIError {
  success: false;
  error: string;
  code?: string;
  details?: any;
}
```

### Common Error Codes
- `INVALID_INPUT`: Request validation failed
- `USER_NOT_FOUND`: User doesn't exist
- `INVALID_CREDENTIALS`: Wrong email/password
- `EMAIL_NOT_VERIFIED`: Account not verified
- `TOKEN_EXPIRED`: JWT token expired
- `INTERNAL_ERROR`: Server error

### Error Handling Example
```typescript
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validatedData = RegisterSchema.parse(body);
    
    // Process registration...
    
    return NextResponse.json({ success: true, user });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }
    
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## 🧪 Testing APIs

### Authentication Testing
```bash
# Register new user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testPassword123",
    "firstName": "Test",
    "lastName": "User"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testPassword123"
  }'
```

### Code Execution Testing
```typescript
const testCode = `
const client = require('twilio')(accountSid, authToken);

const message = await client.messages.create({
  from: 'whatsapp:+14155238886',
  to: 'whatsapp:+15551234567',
  body: 'Test message'
});

console.log('Test completed');
`;

const result = await executeCode(testCode);
console.log('Execution result:', result);
```

## 📊 Performance Considerations

### Caching Strategy
- **GitHub Content**: 5-minute cache to reduce API calls
- **User Sessions**: JWT tokens cached in memory
- **Phone Messages**: Session-based memory cache

### Rate Limiting
- **GitHub API**: Respects GitHub rate limits
- **Authentication**: No rate limiting (add if needed)
- **Code Execution**: Per-session throttling

### Optimization Tips
- Use `useMemo` for expensive computations
- Implement proper error boundaries
- Cache parsed markdown content
- Minimize re-renders with `useCallback`

---

**This API documentation is maintained alongside the codebase. Please update when adding new endpoints or modifying existing ones.**