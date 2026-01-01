# PurehandsTracker

## Overview

PurehandsTracker is an Employee Tracking System (ETS) built for Purehands organization. It's a mobile-first web application for managing employee time entries, expenses, PTO requests, and fundraising events across multiple regions. The system supports role-based access with Employee and Manager roles, where managers can approve/reject submissions and access organization-wide dashboards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, bundled with Vite
- Single Page Application using Wouter for client-side routing
- TanStack Query (React Query) for server state management with no automatic refetching
- React Hook Form with Zod validation for form handling

**UI Components**: Shadcn/ui with Radix UI primitives
- Component variants managed with class-variance-authority (CVA)
- Path aliases configured: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

**Styling**: Tailwind CSS with custom design tokens
- CSS variables for theming with light/dark mode support
- Mobile-first responsive design approach
- Custom elevation effects and Material Design-inspired aesthetics
- Inter font family via Google Fonts CDN

### Backend Architecture

**Runtime**: Node.js with Express.js
- RESTful API with conventional HTTP methods
- Session-based authentication using express-session with MemoryStore
- Role-based middleware: `requireAuth` and `requireManager` for route protection

**API Structure**: Routes defined in `server/routes.ts`
- Authentication endpoints: `/api/auth/login`, `/api/auth/logout`, `/api/auth/check`
- Resource endpoints for employees, time entries, expenses, PTO requests, fundraising events, and annual plan items
- All data operations go through a storage interface in `server/storage.ts`

### Data Layer

**ORM**: Drizzle ORM with PostgreSQL dialect
- Schema defined in `shared/schema.ts` using Drizzle's pgTable definitions
- Schema validation with drizzle-zod for type-safe inserts
- Database connection via Neon serverless PostgreSQL client

**Database Tables**:
- `users` - Authentication with role-based access (employee/manager)
- `employees` - Employee profiles with region assignment and PTO tracking
- `time_entries` - Work hours with location, project, priority, and approval status
- `expenses` - Expense reports with categories and receipt tracking
- `pto_requests` - Time-off requests with approval workflow
- `fundraising_events` - Event management with goals and status tracking
- `annual_plan_items` - Regional quarterly planning items

### Build System

**Development**: Vite dev server with HMR, proxied through Express
**Production**: 
- Client built with Vite to `dist/public`
- Server bundled with esbuild to `dist/index.cjs`
- Build script in `script/build.ts` bundles specific dependencies to reduce cold start times

## External Dependencies

**Database**: PostgreSQL via Neon serverless (`@neondatabase/serverless`)
- Requires `DATABASE_URL` environment variable
- WebSocket connection for serverless compatibility

**Authentication**: 
- bcrypt for password hashing
- express-session with MemoryStore for session management
- Optional `SESSION_SECRET` environment variable

**UI Libraries**:
- Full Radix UI primitive suite for accessible components
- Lucide React for icons
- date-fns for date formatting
- Embla Carousel, Recharts for specialized UI needs

**Development Tools**:
- Replit-specific Vite plugins for error overlay and dev experience
- drizzle-kit for database migrations (`npm run db:push`)

**Email Service** (for Cash Count PDF notifications):
- Uses nodemailer and pdfkit for generating and emailing cash count PDFs
- Requires SMTP configuration via environment variables:
  - `SMTP_HOST` - SMTP server host (e.g., smtp.gmail.com)
  - `SMTP_PORT` - SMTP port (default: 587)
  - `SMTP_USER` - SMTP username/email
  - `SMTP_PASS` - SMTP password or app-specific password
  - `SMTP_FROM` - From email address (optional, defaults to SMTP_USER)
  - `HR_EMAIL` - Recipient email for cash count PDFs (default: mohawow@gmail.com)