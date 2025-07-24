# CrunchyCal - Anime Episode Calendar

## Overview

CrunchyCal is a full-stack web application that helps anime fans track and sync Crunchyroll episode releases with their Google Calendar. The application automatically fetches episode data from Crunchyroll, allows users to filter content by language preference (sub/dub), and automatically adds episodes to their Google Calendar with customizable notifications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Replit PostgreSQL instance
- **Session Management**: Express sessions with PostgreSQL storage
- **Authentication**: Google OAuth 2.0 integration
- **Task Scheduling**: Node-cron for automated episode syncing
- **Storage**: DatabaseStorage class with full CRUD operations

### Key Components

#### Database Schema
- **Users Table**: Stores user profiles, Google tokens, and preferences
- **Episodes Table**: Tracks Crunchyroll episodes with metadata
- **User Settings Table**: Individual user configuration and tracked series

#### External Integrations
- **Crunchyroll Service**: Web scraping for episode data using Cheerio
- **Google Calendar Service**: OAuth integration for calendar management
- **Scheduler Service**: Automated daily and hourly episode synchronization

#### API Endpoints
- Authentication routes for Google OAuth flow
- Episode CRUD operations with language filtering
- User settings management
- Statistics and analytics endpoints

## Data Flow

1. **User Authentication**: Google OAuth 2.0 flow creates/updates user records
2. **Episode Sync**: Scheduled tasks fetch new episodes from Crunchyroll
3. **Calendar Integration**: Episodes automatically added to user's Google Calendar
4. **Real-time Updates**: Frontend polls for new episodes and updates UI
5. **Settings Sync**: User preferences control filtering and notification behavior

## External Dependencies

### Core Dependencies
- **Database**: Neon PostgreSQL for serverless database hosting
- **Authentication**: Google OAuth 2.0 APIs
- **Web Scraping**: Cheerio for parsing Crunchyroll content
- **UI Components**: Radix UI primitives for accessible components
- **Scheduling**: Node-cron for background task automation

### Development Tools
- **Type Safety**: TypeScript across frontend and backend
- **Schema Validation**: Zod for runtime type checking
- **Database Migrations**: Drizzle Kit for schema management
- **Build Process**: ESBuild for server bundling, Vite for client

## Deployment Strategy

### Build Process
- Frontend: Vite builds optimized static assets to `dist/public`
- Backend: ESBuild bundles server code to `dist/index.js`
- Database: Drizzle migrations applied via `db:push` command

### Environment Configuration
- Development: Uses local development server with Vite middleware
- Production: Serves static files from Express with optimized builds
- Database: Requires `DATABASE_URL` environment variable for Neon connection

### Key Features
- **Automatic Episode Tracking**: Daily sync with Crunchyroll releases
- **Language Filtering**: Support for subtitle/dub preferences
- **Calendar Integration**: Seamless Google Calendar synchronization
- **Responsive Design**: Mobile-first UI with Tailwind CSS
- **Real-time Updates**: Live episode status and sync indicators