# Overview

This is a comprehensive billing and subscription management platform built with React, Express.js, TypeScript, and PostgreSQL. The application provides both customer-facing features for managing subscriptions and payments, and administrative tools for managing plans, users, and support tickets. It integrates with Stripe for payment processing and includes a full support ticket system for customer service.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React SPA with TypeScript**: Uses React 18 with TypeScript for type safety and modern component patterns
- **Vite Build System**: Fast development server and optimized production builds with hot module replacement
- **UI Components**: shadcn/ui component library built on Radix UI primitives for consistent, accessible interface components
- **Styling**: Tailwind CSS with custom CSS variables for theme management and responsive design
- **Client-Side Routing**: Wouter for lightweight, declarative routing without React Router overhead
- **State Management**: React Query (TanStack Query) for server state management, caching, and synchronization
- **Forms**: React Hook Form with Zod validation for type-safe form handling and validation

## Backend Architecture
- **Express.js Server**: RESTful API server with middleware for logging, JSON parsing, and error handling
- **TypeScript**: Full type safety across server-side code with shared schemas
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations and migrations
- **Authentication**: Replit Auth integration with session management using PostgreSQL session store
- **API Design**: RESTful endpoints organized by domain (auth, plans, subscriptions, invoices, tickets)

## Data Storage Solutions
- **PostgreSQL Database**: Primary data store using Neon serverless PostgreSQL
- **Drizzle ORM**: Type-safe database access with schema validation and migration support
- **Session Storage**: PostgreSQL-backed sessions table for authentication persistence
- **Database Schema**: Comprehensive schema covering users, plans, subscriptions, invoices, support tickets, and messages

## Authentication and Authorization
- **Replit Auth**: OAuth-based authentication with OpenID Connect integration
- **Session Management**: Secure session handling with PostgreSQL session store and configurable TTL
- **Role-Based Access**: Admin role system with route-level protection for administrative functions
- **Middleware Protection**: Authentication middleware for API routes requiring user authentication

## External Dependencies

### Payment Processing
- **Stripe Integration**: Complete payment processing with Stripe Elements for secure card collection
- **Subscription Management**: Automated billing cycles, invoice generation, and payment method updates
- **Webhook Support**: Stripe webhooks for real-time payment status updates and subscription changes

### Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database with connection pooling
- **Connection Management**: WebSocket-based connections for serverless environments

### Development Tools
- **Replit Platform**: Development environment integration with banner injection and error overlays
- **TypeScript Compilation**: Strict type checking with path mapping and module resolution
- **Build Pipeline**: Production builds using esbuild for server code and Vite for client assets

### UI and Styling
- **Google Fonts**: Inter font family loaded from Google Fonts CDN
- **Radix UI Primitives**: Accessible, unstyled UI components as foundation for custom components
- **Lucide Icons**: Consistent icon set throughout the application interface

### Authentication Services
- **OpenID Connect**: Industry-standard authentication protocol integration
- **Replit Identity Provider**: Replit's OAuth service for user authentication and profile management