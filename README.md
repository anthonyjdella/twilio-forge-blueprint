# Twilio Forge: Messaging Reimagined

An interactive workshop application for learning Rich Communication Services (RCS) messaging with Twilio. Build engaging messaging experiences with interactive content, carousels, and rich media.

![Twilio Forge Workshop](https://img.shields.io/badge/Twilio-Forge%20Workshop-F22F46?style=for-the-badge&logo=twilio)

## 🚀 Features

### 📱 Interactive Phone Simulator
- **Real-time RCS Preview**: Virtual phone showing live message previews
- **Swipeable Carousel Messages**: Dating app-style card stack with drag/scroll support
- **Dark/Light Mode Toggle**: Seamless theme switching
- **Message Types**: Text, RCS cards, carousels, and business contact profiles
- **Interactive Elements**: Quick replies, action buttons, and rich media

### 💻 Live Code Editor
- **Monaco Editor Integration**: Full-featured code editor with syntax highlighting
- **Real-time Execution**: Run code and see results instantly in the phone simulator
- **Template Loading**: One-click code templates for workshop steps
- **Dynamic Content Parsing**: Code changes reflect immediately in phone preview
- **Multi-language Support**: JavaScript, TypeScript, and more

### 🎯 Workshop Experience
- **Progressive Learning**: Step-by-step guided workshop with navigation
- **GitHub Content Sync**: Automatic content updates from repository
- **Progress Tracking**: Mark steps complete and track workshop progress
- **Interactive Resources**: Direct links to Twilio documentation and guides
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

### 🔐 Authentication System
- **User Registration/Login**: Secure JWT-based authentication
- **Email Verification**: Account verification system
- **Protected Content**: Access control for premium features
- **User Profiles**: Persistent user settings and progress

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org) with App Router
- **Language**: TypeScript
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)
- **Code Editor**: [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- **Markdown**: [Marked](https://marked.js.org/) with syntax highlighting
- **Authentication**: JWT with bcrypt password hashing
- **API Integration**: Twilio messaging APIs

## 🚀 Getting Started

### Prerequisites
- Node.js 18.0 or later
- npm, yarn, pnpm, or bun package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd twilio-forge-website/app
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables** (optional)
   ```bash
   cp .env.example .env.local
   ```
   
   Configure GitHub content integration:
   ```env
   NEXT_PUBLIC_GITHUB_OWNER=your-username
   NEXT_PUBLIC_GITHUB_REPO=your-repo
   NEXT_PUBLIC_GITHUB_PATH=RUNBOOK.md
   NEXT_PUBLIC_GITHUB_BRANCH=main
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (auth, content)
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main workshop page
├── components/            # React components
│   ├── auth/              # Authentication components
│   ├── CodeEditor.tsx     # Monaco editor wrapper
│   ├── CodeOutput.tsx     # Code execution results
│   ├── PhoneSimulator.tsx # Virtual phone with carousel
│   └── MarkdownRenderer.tsx
├── config/                # Configuration files
│   └── github.ts          # GitHub content settings
├── hooks/                 # Custom React hooks
│   └── useGitHubContent.ts
├── stores/                # Zustand state management
│   └── progress.ts        # Workshop progress
├── types/                 # TypeScript definitions
├── utils/                 # Utility functions
│   └── codeExecutor.ts    # Safe code execution
└── store/                 # Additional stores
    └── authStore.ts       # Authentication state
```

## 🎨 Key Components

### PhoneSimulator
Interactive mobile phone interface with:
- **Carousel Stack**: Swipeable cards with depth effects
- **Message Types**: Text, RCS, carousel, business profiles
- **Drag & Scroll**: Mouse and wheel support for desktop
- **Visual Feedback**: Navigation dots, animations

### CodeEditor
Monaco-powered code editor featuring:
- **Syntax Highlighting**: JavaScript/TypeScript support
- **Template Loading**: Pre-built code snippets
- **Real-time Execution**: Instant preview in phone
- **Code Management**: Clear, load, and run functions

### Dynamic Content System
- **GitHub Integration**: Sync workshop content from repository
- **Markdown Processing**: Rich text rendering with links
- **Code Parsing**: Extract and execute code snippets
- **Phone Simulation**: Real-time message preview

## 🔧 Configuration

### GitHub Content Integration
Configure automatic content syncing in `src/config/github.ts`:

```typescript
export const GITHUB_CONFIG = {
  owner: 'your-username',
  repo: 'your-repo-name',
  path: 'RUNBOOK.md',
  branch: 'main',
  cacheDuration: 5 * 60 * 1000, // 5 minutes
};
```

### Workshop Steps
Content is automatically parsed from GitHub markdown with:
- Headers become step titles
- Code blocks become executable snippets
- Links become external resources
- Lists become prerequisites

## 🎯 Workshop Features

### Build Step 3: Content Templates Overview
- **Carousel Messages**: Multi-card RCS content
- **Dynamic Variables**: Template variable replacement
- **Rich Media**: Images and interactive elements

### Build Step 3.1: Trip Planning Template
- **RCS Cards**: Interactive cards with quick replies
- **Action Buttons**: User interaction handling
- **Template Variables**: Dynamic content injection

### Build Step 3.2: Bus Boarding Template
- **Notification Cards**: Time-sensitive messaging
- **Multiple Actions**: Reply and URL actions
- **Real-time Updates**: Live status messages

## 🔐 Authentication

JWT-based authentication system with:
- **Registration**: Email and password signup
- **Login**: Secure session management
- **Email Verification**: Account activation
- **Protected Routes**: Access control

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Deploy on Vercel
1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on push

### Environment Variables
```env
# GitHub Content (optional)
NEXT_PUBLIC_GITHUB_OWNER=username
NEXT_PUBLIC_GITHUB_REPO=repo-name

# Authentication (required for auth features)
JWT_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
```

## 🧪 Development

### Code Structure
- **Components**: Reusable UI components with TypeScript
- **Hooks**: Custom React hooks for data fetching
- **Stores**: Zustand for global state management
- **Utils**: Helper functions and business logic

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Theme**: Twilio brand colors and gradients
- **Responsive Design**: Mobile-first approach
- **Dark Mode**: System preference support

### Testing
```bash
npm run lint    # ESLint code quality
npm run build   # Production build test
```

## 📖 Documentation

### Complete Documentation Suite
- **[README.md](./README.md)** - Main project overview and getting started guide
- **[DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md)** - Comprehensive technical guide for developers
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - Complete API reference and examples
- **[COMPONENT_DOCUMENTATION.md](./COMPONENT_DOCUMENTATION.md)** - Detailed component reference
- **[GITHUB_CONTENT.md](./GITHUB_CONTENT.md)** - GitHub content integration guide
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Step-by-step Vercel deployment guide
- **[TEMPLATE_GUIDE.md](./TEMPLATE_GUIDE.md)** - 🆕 Complete guide for creating custom workshops

### Quick Reference
- **Architecture**: See DEVELOPER_GUIDE.md for system overview
- **API Endpoints**: See API_DOCUMENTATION.md for all routes
- **Components**: See COMPONENT_DOCUMENTATION.md for React components
- **GitHub Sync**: See GITHUB_CONTENT.md for content management
- **Workshop Guide**: Interactive tutorial within the application

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is private and proprietary to Twilio, Inc.

## 🆘 Support

For support and questions:
- Check the interactive workshop guide
- Review component documentation
- Contact the development team

---

**Built with ❤️ for the Twilio Developer Experience**
