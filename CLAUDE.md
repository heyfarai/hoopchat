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

## Profile Table Design

Overview

    Build a comprehensive user profiles system where basketball stats live in Sanity CMS and
    authentication/relationships live in Supabase.

    Database Schema Design

    1. User Roles & Profiles Table

    -- Core profiles table
    CREATE TABLE profiles (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      email TEXT,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      team_id UUID,
      role user_role_enum NOT NULL,
      sanity_player_id TEXT, -- Links to Sanity player document
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    -- User roles enum
    CREATE TYPE user_role_enum AS ENUM ('player', 'coach', 'staff', 'guardian');

    2. Guardian Relationships Table

    -- Guardian-player relationships
    CREATE TABLE guardian_relationships (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      guardian_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      player_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      relationship_type guardian_type_enum NOT NULL,
      is_primary BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(guardian_id, player_id)
    );

    -- Guardian relationship types
    CREATE TYPE guardian_type_enum AS ENUM ('parent', 'family_member', 'coach',
    'staff_member', 'emergency_contact');

    3. Team Membership Table

    -- Team memberships (many-to-many)
    CREATE TABLE team_memberships (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      team_id UUID NOT NULL,
      role team_role_enum NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      joined_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(user_id, team_id, role)
    );

    CREATE TYPE team_role_enum AS ENUM ('player', 'coach', 'assistant_coach', 'manager',
    'admin');

    Implementation Steps

    1. Database Setup

    - Create migration with user profiles tables and relationships
    - Set up RLS policies for team-based access control
    - Create indexes for performance

    2. TypeScript Types

    - Update existing types to include new user profile interfaces
    - Create guardian relationship types
    - Update Sanity types to work with Supabase profiles

    3. Profile Management System

    - Create/update useUserProfile hook for comprehensive profile data
    - Build guardian relationship management functions
    - Implement team membership utilities

    4. Authentication Integration

    - Update auth flows to create profiles automatically
    - Ensure Sanity player data syncs with Supabase profiles
    - Handle guardian invitation/approval workflow

    5. Business Logic Constraints

    - Enforce "every player must have at least one guardian" rule
    - Implement guardian permission levels
    - Create approval workflows for sensitive operations

    6. UI Components

    - Update existing player components to use new profile system
    - Create guardian management interface
    - Build team membership administration

    Key Features

    1. Player-Guardian Relationships: Every player must be connected to guardians
    2. Role-Based Permissions: Different access levels based on user roles
    3. Team-Based Access Control: RLS policies ensure users only see their team data
    4. Flexible Guardian Types: Support for parents, coaches, staff, emergency contacts
    5. Sanity Integration: Basketball stats/performance data remains in Sanity
    6. Multi-Team Support: Users can belong to multiple teams with different roles

HoopChat MVP Chat Implementation Plan │
│ │
│ Revised Focus: Core Chat Functionality First │
│ │
│ Based on senior dev feedback, implementing minimal viable chat with proper foundations, then iterating │
│ based on usage patterns. │
│ │
│ Sprint 1: Stream Chat Foundation (1-2 days) │
│ │
│ 1.1 Stream Client Setup │
│ │
│ - File: src/lib/streamChat.ts - Stream Chat client initialization │
│ - Integration: Use existing auth system for user tokens (investigate server-side token generation needs) │
│ - Error Handling: Connection failures, offline scenarios, retry logic │
│ - Testing: Basic connection and auth flow │
│ │
│ 1.2 Basic User Integration │
│ │
│ - Extend: EnhancedUserProfile with Stream Chat user mapping │
│ - Avatar System: Jersey number avatars using existing UserDisplayName pattern │
│ - Fallback: Initials for users without jersey numbers │
│ - Online Status: Basic presence indication │
│ │
│ 1.3 Single Team Channel MVP │
│ │
│ - Channel: Create one #general team channel │
│ - Members: Auto-add based on existing team_id from user profiles │
│ - Basic Permissions: Team members can read/write │
│ - Build, test, commit: Core chat infrastructure working │
│ │
│ Sprint 2: Core Chat UI (2-3 days) │
│ │
│ 2.1 Replace Chat Tab │
│ │
│ - File: Update src/app/(tabs)/chat.tsx with actual chat interface │
│ - UI: Single channel view first, then expand to list view │
│ - Components: Message list, input field, jersey number avatars │
│ - Styling: Consistent with existing orange theme (#f97316) │
│ │
│ 2.2 Essential Components │
│ │
│ - JerseyAvatar: src/components/JerseyAvatar.tsx - Jersey number or initials │
│ - MessageBubble: Custom styled message components │
│ - ChannelHeader: Basic channel info display │
│ - TypeScript: Proper interfaces for all Stream Chat integrations │
│ │
│ 2.3 State Management Decision │
│ │
│ - Choice: Integrate with existing React Query pattern (consistency with app) │
│ - Hook: useStreamChat - single hook for chat state management │
│ - Avoid: Multiple state management patterns (Context + Zustand confusion) │
│ - Build, test, commit: Basic chat UI functional │
│ │
│ Sprint 3: Essential Features (2-3 days) │
│ │
│ 3.1 Channel List Interface │
│ │
│ - UI: Chat list with search bar, compose button │
│ - Sections: Start with "Team Channels" section only │
│ - Unread Badges: Basic unread message indicators │
│ - Navigation: Channel selection and message view │
│ │
│ 3.2 Direct Messages Foundation │
│ │
│ - Feature: Basic 1-on-1 chat creation │
│ - Integration: Use enhanced user profiles for member selection │
│ - Permissions: Respect existing team membership system │
│ - Jersey Numbers: Consistent avatar system across all chat types │
│ │
│ 3.3 Core Team Channels │
│ │
│ - Channels: #general, #announcements (coach-only posting) │
│ - Auto-Creation: Based on user's team_id │
│ - Permissions: Role-based using existing UserRole system │
│ - Build, test, commit: Complete basic chat ecosystem │
│ │
│ Sprint 4: Iterate Based on Usage (ongoing) │
│ │
│ 4.1 Performance & Polish │
│ │
│ - Optimization: Message pagination, memory management │
│ - Error Boundaries: Robust error handling for real-time features │
│ - Loading States: Proper loading indicators throughout │
│ - Push Notifications: Basic mention and DM notifications │
│ │
│ 4.2 Basketball-Specific Enhancements │
│ │
│ - Group Chats: "Starting Five", "Carpool Crew" (if users request) │
│ - Channel Expansion: #game-planning, #off-court (based on engagement) │
│ - Advanced Features: Only add if core usage is strong │
│ │
│ Technical Architecture Decisions │
│ │
│ Authentication Strategy │
│ │
│ // Start simple, evolve if needed │
│ interface StreamChatAuth { │
│ userId: string; // Supabase user ID │
│ token: string; // Stream token (investigate: client vs server generation) │
│ userData: { │
│ name: string; │
│ jerseyNumber?: number; │
│ initials: string; │
│ }; │
│ } │
│ │
│ Jersey Avatar System │
│ │
│ interface JerseyAvatarProps { │
│ user: EnhancedUserProfile; │
│ size?: 'small' | 'medium' | 'large'; │
│ showOnlineStatus?: boolean; │
│ } │
│ // Display: Jersey number in orange circle, fallback to initials │
│ │
│ State Management │
│ │
│ // Integrate with existing React Query pattern │
│ const useStreamChat = (channelId: string) => { │
│ // Single hook for all chat state │
│ // Consistent with existing useTeamPlayers, useUserProfile pattern │
│ }; │
│ │
│ Error Handling Strategy │
│ │
│ - Connection Issues: Retry logic with exponential backoff │
│ - Token Expiry: Auto-refresh integration with Supabase auth │
│ - Offline Mode: Queue messages, sync when online │
│ - Error Boundaries: Prevent chat crashes from breaking entire app │
│ │
│ Success Metrics │
│ │
│ 1. Core Functionality: Messages send/receive reliably │
│ 2. User Adoption: Team members actively using #general channel │
│ 3. Performance: No noticeable app slowdown │
│ 4. Jersey System: Users recognize teammates by jersey numbers │
│ │
│ Technical Debt Prevention │
│ │
│ - TypeScript First: All components and hooks properly typed │
│ - Testing: Unit tests for chat utilities, integration tests for flows │
│ - Documentation: Clear integration points with existing systems │
│ - Monitoring: Error tracking for real-time features │
│ │
│ This MVP approach focuses on getting core chat working solidly before adding basketball-specific features. │
│ Jersey number avatars provide immediate basketball context without complexity.

Stream Chat Production Requirements

1. Real Stream Chat API Keys

// Instead of hardcoded dev keys:
const streamApiKey = Deno.env.get('STREAM_API_KEY') // Real production key
const streamSecretKey = Deno.env.get('STREAM_SECRET_KEY') // Real production secret

2. Proper JWT Signing

// Instead of our dev approach:
import { create, getNumericDate } from 'https://deno.land/x/djwt/mod.ts'

const jwt = await create(
{ alg: 'HS256', typ: 'JWT' },
{
user*id: userId,
iat: getNumericDate(new Date()),
exp: getNumericDate(new Date(Date.now() + 24 * 60 \_ 60 \* 1000))
},
streamSecretKey // Real secret for signing
)

3. Authentication Flow

// Production should verify real user sessions:
if (isDevelopmentMode()) {
// Use service role like we do now
} else {
// Get real user from Supabase auth session
const { data: { user } } = await supabaseClient.auth.getUser()
if (!user) return unauthorized()
userId = user.id
}

4. Environment Variables

The production function would need:

- Real Stream Chat API credentials from your Stream dashboard
- Keep the same Supabase setup we already have

Schedule Tab Implementation Plan │ │
│ │ │ │
│ │ 1. Data Layer Implementation │ │
│ │ │ │
│ │ Create RSVP System │ │
│ │ │ │
│ │ - Supabase Migration: Create event_rsvps table with user_id, sanity_event_id, response fields │ │
│ │ - Hook: useEventRSVPs(teamId) for fetching user RSVP responses │ │
│ │ - Mutation: useUpdateRSVP(eventId, response) for updating RSVP status │ │
│ │ │ │
│ │ Event Data Fetching │ │
│ │ │ │
│ │ - Hook: useTeamEvents(teamId) using Sanity client with real-time subscriptions │ │
│ │ - GROQ Query: Fetch events with location references, sorted by dateTime │ │
│ │ - Integration: Combine Sanity events with Supabase RSVP data │ │
│ │ │ │
│ │ 2. Component Architecture │ │
│ │ │ │
│ │ Core Components │ │
│ │ │ │
│ │ - ScheduleTab.tsx: Main container with search, week grouping logic │ │
│ │ - WeekSection.tsx: Week header + grouped events │ │
│ │ - EventListItem.tsx: Individual event card with date box, details, RSVP status │ │
│ │ - EventDetailModal.tsx: Full event details with location map, RSVP options │ │
│ │ - TodayFloatingButton.tsx: Quick navigation to today's events │ │
│ │ │ │
│ │ UI Components │ │
│ │ │ │
│ │ - DateBox.tsx: Reusable date display (day number + day name) │ │
│ │ - RSVPStatusIndicator.tsx: Visual RSVP status (✓, ✗, ?) │ │
│ │ - EventSearchBar.tsx: Search/filter functionality │ │
│ │ │ │
│ │ 3. Timeline Layout Implementation │ │
│ │ │ │
│ │ Week Grouping Logic │ │
│ │ │ │
│ │ - Monday-start weeks: Group events by ISO week (Monday start) │ │
│ │ - Dynamic headers: Generate "Sep 16-22, 2025" format headers │ │
│ │ - Past/Future events: Include all events, not just upcoming │ │
│ │ │ │
│ │ Today Highlighting │ │
│ │ │ │
│ │ - Auto-scroll: useEffect + FlatList.scrollToIndex to scroll to today │ │
│ │ - Special styling: Orange background for today's events │ │
│ │ - Today badge: "Today ↑" badge overlay │ │
│ │ │ │
│ │ RSVP Visual System │ │
│ │ │ │
│ │ - Status mapping: going → green ✓, not_going → red ✗, maybe/null → gray ? │ │
│ │ - Interactive: Tap RSVP indicator to open detail modal with options │ │
│ │ │ │
│ │ 4. Features Implementation │ │
│ │ │ │
│ │ Search & Filter │ │
│ │ │ │
│ │ - Real-time search: Filter events by title, type, opponent, location │ │
│ │ - Debounced input: Optimize performance with search debouncing │ │
│ │ - Clear functionality: Easy search reset │ │
│ │ │ │
│ │ Auto-Navigation │ │
│ │ │ │
│ │ - Scroll to today: On tab focus, scroll to current date │ │
│ │ - Today FAB: Floating action button for quick today navigation │ │
│ │ - Smooth animation: Use animated scrolling for better UX │ │
│ │ │ │
│ │ Event Detail Modal │ │
│ │ │ │
│ │ - Full event info: Date, time, location with map integration │ │
│ │ - RSVP management: Allow users to update their RSVP status │ │
│ │ - Calendar integration: "Add to Calendar" functionality │ │
│ │ - Directions link: Open Maps app for location directions │ │
│ │ │ │
│ │ 5. Styling & Animation │ │
│ │ │ │
│ │ Theme Integration │ │
│ │ │ │
│ │ - Orange accent: Use #f97316 theme color for highlights │ │
│ │ - Dark timeline: Match the dark theme from HTML example │ │
│ │ - Consistent spacing: Follow existing app design patterns │ │
│ │ │ │
│ │ Micro-interactions │ │
│ │ │ │
│ │ - Event tap: Scale animation on event press │ │
│ │ - RSVP updates: Success feedback animations │ │
│ │ - Loading states: Skeleton loading for event list │ │
│ │ - Pull-to-refresh: Standard refresh pattern │ │
│ │ │ │
│ │ 6. Data Flow Integration │ │
│ │ │ │
│ │ Real-time Updates │ │
│ │ │ │
│ │ - Sanity subscriptions: Live event updates from CMS │ │
│ │ - RSVP sync: Real-time RSVP updates across team │ │
│ │ - Optimistic updates: Immediate UI feedback for RSVP changes │ │
│ │ │ │
│ │ Offline Support │ │
│ │ │ │
│ │ - Cached events: React Query caching for offline viewing │ │
│ │ - RSVP queue: Queue RSVP updates when offline │ │
│ │ - Sync on reconnect: Automatic sync when connection restored │ │
│ │ │ │
│ │ 7. Performance Optimizations │ │
│ │ │ │
│ │ Large Event Lists │ │
│ │ │ │
│ │ - Virtual scrolling: FlatList with proper optimization │ │
│ │ - Week-based rendering: Only render visible weeks │ │
│ │ - Image lazy loading: Lazy load location images/maps │ │
│ │ │ │
│ │ Memory Management │ │
│ │ │ │
│ │ - Event pagination: Load events in chunks if needed │ │
│ │ - Image caching: Cache event and location images │ │
│ │ - Component memoization: Prevent unnecessary re-renders │ │
│ │ │ │
│ │ Implementation Order │ │
│ │ │ │
│ │ 1. Data layer: RSVP table, hooks, and event fetching │ │
│ │ 2. Basic timeline: Week grouping and event list rendering │ │
│ │ 3. Event cards: Individual event styling and today highlighting │ │
│ │ 4. RSVP system: Status indicators and update functionality │ │
│ │ 5. Detail modal: Full event details and interactions │ │
│ │ 6. Search & navigation: Filter functionality and today button │ │
│ │ 7. Polish & optimization: Animations, loading states, performance tuning │ │
│ │ │ │
│ │ This plan creates a fully-featured schedule tab that matches your timeline design while │ │
│ │ integrating seamlessly with the existing HoopChat architecture.

### Phase 1: Basic Timeline (1-2 days)

Phase 1: Basic Timeline (1-2 days)

Goal: Replace the placeholder schedule tab with a working event list

1. Simple event fetching: Create useTeamEvents() hook that fetches from Sanity
2. Basic list: FlatList of events with minimal styling (title, date, time)
3. No RSVP, no grouping - just get events showing

Value: Users can see their team schedule immediately

Phase 2: Timeline UX (1 day)

Goal: Make it look like your design

1. Week grouping: Group events by week with headers
2. Event cards: Style individual events to match the design
3. Today highlighting: Special styling for today's events
4. Auto-scroll to today: Users land on relevant content

Value: Beautiful, usable schedule that users actually want to use

Phase 3: RSVP Core (1 day)

Goal: Essential RSVP functionality

1. Database: Just the event_rsvps table migration
2. Read-only RSVP: Show user's existing RSVP status (✓, ✗, ?)
3. Simple toggle: Tap to cycle through going/maybe/not going
4. No detail modal yet - just inline updates

Value: Core team coordination feature working

Phase 4: Polish & Detail (ongoing)

Add features based on user feedback:

- Event detail modal
- Search functionality
- Calendar integration
- Better animations

Key Senior Dev Principles:

1. Ship working software first - don't build everything at once
2. Validate assumptions - maybe users don't need complex search initially
3. Defer complexity - RSVP can start simple, search can be added later
4. Focus on user value - seeing the schedule is more valuable than perfect animations
