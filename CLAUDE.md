# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HoopChat is a React Native mobile app built with Expo SDK 52 for youth basketball team communication. The app combines team management, scheduling, messaging, and RSVP functionality.

## Tech Stack

- **Frontend**: Expo SDK 52 + React Native + TypeScript + NativeWind (Tailwind CSS)
- **Backend Services**: Supabase (auth/database), Sanity CMS (content), GetStream Chat (messaging)
- **State Management**: Zustand + TanStack Query (React Query)
- **Authentication**: Supabase Auth with magic links/OTP
- **Notifications**: Expo Push Notifications

## Development Commands

Since this is an Expo project, use these common commands:

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS simulator
npm ios

# Run on Android emulator
npm android

# Type checking
npm typecheck

# Linting
npm lint

# Run tests (if configured)
npm test
```

## Project Structure

```
src/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication flow
│   ├── (tabs)/            # Main app tabs (Home, Schedule, Chat, Roster)
│   └── modals/            # Modal screens
├── components/            # Reusable UI components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and service clients
├── stores/               # Zustand state stores
├── types/                # TypeScript type definitions
└── utils/                # Helper functions
```

## Architecture Overview

### Data Flow

1. **Sanity CMS** manages teams, players, events, and locations (read-only from app)
2. **Supabase** handles user profiles, invitations, RSVPs, and real-time subscriptions
3. **GetStream Chat** manages all messaging (team channels + direct messages)

### Key Services Integration

- Supabase RLS policies control data access based on team membership
- Sanity real-time subscriptions update schedules and team data
- Stream Chat creates auto-channels per team (general, game-planning, off-court)
- Cross-service user tokens maintain authentication across platforms

### Database Schema

- `profiles` table extends Supabase auth with team references
- `teams` table syncs from Sanity with Stream tokens
- `invitations` table manages team join workflow
- `event_rsvps` table tracks attendance responses

## Environment Variables Required

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_SANITY_PROJECT_ID=
EXPO_PUBLIC_SANITY_DATASET=
EXPO_PUBLIC_STREAM_API_KEY=
EXPO_PUBLIC_STREAM_APP_ID=
```

## Key Features Implementation

### Authentication Flow

- Magic link/OTP via Supabase Auth
- Stream user token generation for chat access
- Secure token storage with Expo SecureStore

### Team Invitation System

- Web-based invitation acceptance with deep links
- Email/SMS delivery integration
- Token-based invitation validation

### Real-time Features

- Sanity subscriptions for schedule updates
- Stream Chat for messaging
- Push notifications for events and messages

## Local Development Setup

### Sanity CMS

- Local Sanity CMS project exists in this workspace for schema references and content management
- Use `sanity dev` to run local Sanity Studio
- Schema definitions are in the local Sanity project structure
- Reference local schemas when implementing data models

### MCP Tools Configured

- **GitHub MCP** - Repository management, issues, pull requests
- **Filesystem MCP** - Enhanced file operations across Dev directory
- **Supabase MCP** - Database operations, project management (needs auth setup)
- **Additional tools** - Notion, Fetch, SQLite, PostgreSQL (various auth states)

#### Supabase MCP Authentication

To activate the Supabase MCP server:

1. Get your Supabase Access Token from [Dashboard > Account > Access tokens](https://supabase.com/dashboard/account/tokens)
2. Get your Project Reference from your project settings
3. Configure with: `claude mcp add supabase -e SUPABASE_ACCESS_TOKEN=your_token -- npx -y @supabase/mcp-server-supabase@latest --read-only --project-ref=your_project_ref`

## Development Notes

- Follow React Native + Expo conventions for navigation and components
- Use NativeWind for consistent styling (Tailwind classes)
- Implement proper loading states and error handling for all network requests
- Ensure all user actions respect team-based permissions via RLS policies
