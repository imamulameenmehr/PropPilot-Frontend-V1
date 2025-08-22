# PropPilot Frontend

A modern, enterprise-level frontend application for PropPilot - an AI-powered property management SaaS platform.

## 🚀 Features

### Authentication & User Management
- **Multi-step signup flow** with email verification
- **OCR document upload** for ID verification
- **Role-based access control** (RBAC) with different user roles:
  - Owner: Full access to all features
  - Manager: Property and tenant management
  - Tenant: Limited access to own lease and maintenance
  - Vendor: Access to assigned maintenance requests

### Core Modules
- **Dashboard**: Overview with key metrics and recent activity
- **Properties**: Property portfolio management
- **Units**: Individual unit management
- **Tenants**: Tenant information and management
- **Leases**: Lease agreement management
- **Maintenance**: Maintenance request tracking
- **Payments**: Payment processing and tracking
- **Analytics**: Performance metrics and reporting
- **Documents**: Document management and OCR
- **Settings**: System configuration

### Technical Features
- **Modern React 18** with Next.js 14
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Zustand** for state management
- **React Query** for server state
- **Framer Motion** for animations
- **Responsive design** for all devices
- **Role-based navigation** and permissions

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Server State**: React Query (TanStack Query)
- **UI Components**: Custom components with Radix UI primitives
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **HTTP Client**: Axios
- **Build Tool**: Next.js built-in

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── login/            # Login page
│   ├── onboarding/       # Organization setup
│   ├── properties/       # Properties page
│   └── sign-up/          # Signup flow pages
├── components/            # Reusable components
│   ├── auth/             # Authentication components
│   ├── dashboard/        # Dashboard-specific components
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   └── ui/               # Base UI components
├── hooks/                 # Custom React hooks
├── lib/                   # Library configurations
├── stores/                # Zustand stores
├── types/                 # TypeScript type definitions
└── utils/                 # Utility functions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend server running (see backend documentation)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the frontend directory:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb configuration with Next.js rules
- **Prettier**: Automatic code formatting
- **Husky**: Git hooks for code quality

### State Management

The application uses **Zustand** for client state management:

- **Auth Store**: User authentication and session management
- **Organization Store**: Organization data and settings
- **UI Store**: UI state and preferences

### API Integration

All API calls are centralized in `src/lib/api.ts` with:
- Axios instance with interceptors
- Automatic token management
- Error handling and retry logic
- Type-safe API responses

## 🔐 Authentication Flow

### Signup Process
1. **Email Verification**: User enters email, receives verification link
2. **Document Upload**: Optional OCR document upload for ID verification
3. **Account Creation**: Complete signup with personal information
4. **Organization Setup**: Create and configure organization

### Login Process
1. **Credentials**: Email and password authentication
2. **JWT Token**: Secure token-based authentication
3. **Role-based Redirect**: Redirect based on user role and onboarding status

## 🎨 UI/UX Design

### Design System
- **Color Palette**: Blue-based primary colors with semantic color coding
- **Typography**: Inter font family for readability
- **Spacing**: Consistent 4px grid system
- **Components**: Reusable, accessible UI components

### Responsive Design
- **Mobile-first** approach
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Touch-friendly** interactions
- **Progressive enhancement**

### Accessibility
- **WCAG 2.1 AA** compliance
- **Keyboard navigation** support
- **Screen reader** compatibility
- **High contrast** support

## 🔒 Security Features

- **JWT Authentication** with secure token storage
- **Role-based access control** (RBAC)
- **Input validation** with Zod schemas
- **XSS protection** with proper escaping
- **CSRF protection** with token validation
- **Secure headers** and HTTPS enforcement

## 📱 Mobile Support

- **Progressive Web App** (PWA) capabilities
- **Offline support** with service workers
- **Touch gestures** and mobile-optimized interactions
- **Responsive layouts** for all screen sizes

## 🧪 Testing

### Testing Strategy
- **Unit Tests**: Component and utility function testing
- **Integration Tests**: API integration and user flows
- **E2E Tests**: Complete user journey testing
- **Accessibility Tests**: Screen reader and keyboard navigation

### Testing Tools
- **Jest**: Unit and integration testing
- **React Testing Library**: Component testing
- **Cypress**: End-to-end testing
- **MSW**: API mocking for tests

## 🚀 Deployment

### Production Build
```bash
npm run build
npm run start
```

### Environment Variables
- `NEXT_PUBLIC_API_URL`: Backend API endpoint
- `NEXT_PUBLIC_APP_ENV`: Environment (development, staging, production)

### Deployment Platforms
- **Vercel**: Recommended for Next.js applications
- **Netlify**: Alternative deployment option
- **Docker**: Containerized deployment
- **AWS/GCP**: Cloud platform deployment

## 📊 Performance

### Optimization Features
- **Code splitting** with dynamic imports
- **Image optimization** with Next.js Image component
- **Bundle analysis** and optimization
- **Lazy loading** for non-critical components
- **Service worker** for caching

### Performance Metrics
- **Lighthouse Score**: Target 90+ for all categories
- **Core Web Vitals**: Optimized for LCP, FID, and CLS
- **Bundle Size**: Optimized for fast loading
- **Caching Strategy**: Efficient caching for static assets

## 🔧 Configuration

### Tailwind CSS
- **Custom color palette** for brand consistency
- **Component variants** for consistent styling
- **Responsive utilities** for mobile-first design
- **Dark mode support** (planned feature)

### Next.js Configuration
- **App Router** for modern routing
- **API Routes** for backend integration
- **Static Generation** for performance
- **Image Optimization** for media handling

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

### Code Standards
- **TypeScript**: Strict mode compliance
- **ESLint**: No linting errors
- **Prettier**: Consistent formatting
- **Tests**: Maintain test coverage
- **Documentation**: Update relevant docs

## 📚 Documentation

### Additional Resources
- **API Documentation**: See backend documentation
- **Component Library**: Storybook documentation (planned)
- **Design System**: Figma design files
- **User Guide**: End-user documentation

### Support
- **Issues**: GitHub issue tracker
- **Discussions**: GitHub discussions
- **Wiki**: Project wiki for detailed guides
- **Email**: Support email for enterprise users

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js Team** for the amazing framework
- **Tailwind CSS** for the utility-first CSS framework
- **Zustand** for lightweight state management
- **React Query** for server state management
- **Lucide** for beautiful icons
- **Framer Motion** for smooth animations

---

**PropPilot Frontend** - Building the future of property management, one component at a time. 🏠✨
