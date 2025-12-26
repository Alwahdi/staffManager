# Purehands Employee Tracking System

## Overview

Purehands Employee Tracking System (ETS) is a mobile-first web application designed to manage employee tracking, time entries, expenses, PTO requests, and fundraising events across multiple regions. The system implements a three-tier role-based access control (RBAC) supporting Employee, Manager, and Director roles with distinct permissions and capabilities.

The application is built as a Single Page Application (SPA) with enterprise-grade responsive design, optimized for both desktop and mobile usage. It serves field workers and office staff across multiple geographic regions (Northeast, Southwest, West, Southeast, Midwest) with real-time tracking and approval workflows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**Routing**: Wouter (lightweight client-side routing)

**UI Component Library**: Shadcn/ui with Radix UI primitives
- Design system based on Material Design principles with enterprise productivity focus
- Mobile-first responsive layouts using Tailwind CSS
- Component variants using class-variance-authority (CVA)
- Consistent spacing using Tailwind units (2, 4, 6, 8)

**State Management**: 
- TanStack Query (React Query) for server state management
- Local component state using React hooks
- Query client configured with no automatic refetching for stable data display

**Styling Approach**:
- Tailwind CSS with custom design tokens
- CSS variables for theming (light/dark mode support)
- Inter font family for optimal readability
- Mobile-first breakpoints with responsive utilities
- Custom elevation effects (hover-elevate, active-elevate-2)

**Form Handling**:
- React Hook Form with Zod validation
- Schema-based validation using drizzle-zod
- Type-safe form submissions

### Backend Architecture

**Runtime**: Node.js with Express.js

**API Design**: RESTful API with conventional HTTP methods
- GET endpoints for data retrieval
- POST endpoints for creating resources
- Filtering by region and status
- Employee-scoped and organization-wide queries

**Request Processing**:
- JSON body parsing with raw body preservation
- URL-encoded form support
- Request logging with timestamps and duration tracking
- Path-based routing in `/api` namespace

**Development vs Production**:
- Development: Vite dev server with HMR and middleware mode
- Production: Static file serving from dist/public directory
- Build process: Client bundle + server bundle (ESM format)

### Data Layer

**ORM**: Drizzle ORM with PostgreSQL dialect

**Database**: Neon Serverless PostgreSQL with WebSocket connections

**Schema Design**:
- Users table with role-based access (employee/manager/director) and employee_id linking
- Employees table with regional assignment and PTO tracking
- Time entries with status workflow (pending/approved/rejected)
- Expenses with attachment support and payment method tracking
- PTO requests with date ranges and leave types
- Fundraising events with goal tracking and document attachments
- Annual Plan items with region-specific planning data (event types, monthly forecasts, goals)

**Data Access Pattern**:
- Repository pattern via DatabaseStorage class implementing IStorage interface
- Type-safe queries using Drizzle's query builder
- Relations defined between users and employees
- UUID primary keys using `gen_random_uuid()`

### Authentication & Authorization

**Role Hierarchy**:
1. **Employee**: View own data, submit time/expenses/PTO
2. **Manager**: All employee permissions + approve/reject direct reports' submissions + edit manager notes
3. **Director**: All manager permissions + organization-wide access + advanced filtering + priority management

**Session Management**: Connect-pg-simple for PostgreSQL-backed sessions

### Key Design Decisions

**Mobile-First Approach**: All layouts designed for mobile before desktop scaling, ensuring field workers have optimal experience

**Regional Organization**: Data filtered and organized by geographic regions with color-coded badges for quick visual identification

**Status Workflows**: Consistent pending → approved/rejected flow across all submission types with manager notes and revision capabilities

**Type Safety**: End-to-end TypeScript with shared schema definitions between client and server, validated at runtime with Zod

**Component Composition**: Reusable card components (TimeEntryCard, ExpenseCard, PTOCard, FundraisingEventCard) with consistent action menus and status displays

**Information Density**: Optimized for quick scanning with priority badges, status colors, and collapsible sections

**Annual Plan Feature**:
- Spreadsheet-like table on desktop with monthly columns (Jan-Dec)
- Mobile-optimized accordion layout for easy viewing and editing on small screens
- Region-specific access: Employees only see their own region's plan, Managers see all regions
- Year selection (2024-2027) with region tabs
- Summary cards showing Total Forecast, Annual Goal, Events/People count

## External Dependencies

### Core Framework Dependencies
- **React 18**: UI library with hooks and concurrent features
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Type-safe development
- **Wouter**: Lightweight client-side routing

### UI Component Libraries
- **Radix UI**: Headless accessible component primitives (30+ components including dialog, dropdown, popover, tabs, etc.)
- **Shadcn/ui**: Pre-built component implementations
- **Lucide React**: Icon library

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with autoprefixer
- **class-variance-authority**: Component variant management
- **clsx & tailwind-merge**: Conditional className utilities

### Data Management
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state and validation
- **Zod**: Schema validation
- **date-fns**: Date manipulation and formatting

### Database & ORM
- **Drizzle ORM**: Type-safe SQL query builder
- **Neon Serverless**: PostgreSQL database provider
- **drizzle-zod**: Schema validation from Drizzle schemas
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **tsx**: TypeScript execution for Node.js
- **esbuild**: Fast JavaScript bundler for production builds
- **Replit plugins**: Development environment integration (cartographer, dev-banner, runtime-error-modal)

### Forms & Validation
- **@hookform/resolvers**: React Hook Form resolver adapters
- **Zod**: Runtime type validation

### Utilities
- **nanoid**: Unique ID generation
- **ws**: WebSocket client for Neon database