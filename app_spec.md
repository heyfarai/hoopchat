# HoopChat Technical Specification

## Tech Stack

### Core Framework

- **Expo SDK 52** with Expo Router for navigation
- **React Native** with TypeScript
- **NativeWind** for styling (Tailwind CSS for React Native)

### Backend Services

- **Sanity CMS** - Content management (teams, players, schedules)
- **GetStream Chat SDK** - Real-time messaging and channels
- **Supabase** - Authentication, user management, and real-time subscriptions
- **Expo Push Notifications** - Push notification delivery

### State Management & Data

- **Zustand** - Global state management
- **TanStack Query (React Query)** - Server state management and caching
- **Sanity Client** - CMS data fetching with real-time subscriptions

### Authentication & Security

- **Supabase Auth** - Magic link and OTP authentication
- **Expo SecureStore** - Token storage
- **Row Level Security (RLS)** in Supabase for data protection

## Database Schema (Supabase)

### Core Tables

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  phone TEXT,
  first_name TEXT,
  last_name TEXT,
  role user_role NOT NULL DEFAULT 'player',
  sanity_player_id TEXT, -- Reference to Sanity player document
  team_id UUID REFERENCES teams(id),
  stream_user_token TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Teams table (synced from Sanity)
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sanity_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_name TEXT,
  colors JSONB,
  status TEXT DEFAULT 'active',
  stream_team_token TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invitations table
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES teams(id),
  email TEXT,
  phone TEXT,
  role user_role NOT NULL,
  sanity_player_id TEXT,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  accepted_at TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RSVP responses
CREATE TABLE event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  sanity_event_id TEXT NOT NULL,
  response rsvp_response NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, sanity_event_id)
);

-- Custom types
CREATE TYPE user_role AS ENUM ('player', 'parent', 'coach', 'manager', 'admin');
CREATE TYPE rsvp_response AS ENUM ('going', 'maybe', 'not_going');
```

## Extended Sanity Schemas

### Additional Schema Requirements

```javascript
// schemas/event.js
export default {
  name: 'event',
  title: 'Event',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: Rule => Rule.required()
    },
    {
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Game', value: 'game' },
          { title: 'Practice', value: 'practice' },
          { title: 'Meeting', value: 'meeting' },
          { title: 'Tournament', value: 'tournament' }
        ]
      }
    },
    {
      name: 'team',
      title: 'Team',
      type: 'reference',
      to: [{ type: 'team' }],
      validation: Rule => Rule.required()
    },
    {
      name: 'dateTime',
      title: 'Date & Time',
      type: 'datetime',
      validation: Rule => Rule.required()
    },
    {
      name: 'endDateTime',
      title: 'End Date & Time',
      type: 'datetime'
    },
    {
      name: 'location',
      title: 'Location',
      type: 'reference',
      to: [{ type: 'location' }]
    },
    {
      name: 'opponent',
      title: 'Opponent',
      type: 'string' // For games
    },
    {
      name: 'isRecurring',
      title: 'Recurring Event',
      type: 'boolean',
      initialValue: false
    },
    {
      name: 'recurrenceRule',
      title: 'Recurrence Rule',
      type: 'object',
      hidden: ({ parent }) => !parent?.isRecurring,
      fields: [
        {
          name: 'frequency',
          title: 'Frequency',
          type: 'string',
          options: {
            list: ['weekly', 'biweekly', 'monthly']
          }
        },
        {
          name: 'endDate',
          title: 'End Date',
          type: 'date'
        }
      ]
    },
    {
      name: 'requiresRSVP',
      title: 'Requires RSVP',
      type: 'boolean',
      initialValue: true
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text'
    },
    {
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Scheduled', value: 'scheduled' },
          { title: 'Cancelled', value: 'cancelled' },
          { title: 'Completed', value: 'completed' }
        ]
      },
      initialValue: 'scheduled'
    }
  ]
}

// Add to player.js
{
  name: 'parentContacts',
  title: 'Parent Contacts',
  type: 'array',
  of: [
    {
      type: 'object',
      fields: [
        {
          name: 'name',
          title: 'Name',
          type: 'string',
          validation: Rule => Rule.required()
        },
        {
          name: 'relationship',
          title: 'Relationship',
          type: 'string',
          options: {
            list: ['mother', 'father', 'guardian', 'emergency_contact']
          }
        },
        {
          name: 'phone',
          title: 'Phone',
          type: 'string',
          validation: Rule => Rule.required()
        },
        {
          name: 'email',
          title: 'Email',
          type: 'email'
        },
        {
          name: 'isPrimary',
          title: 'Primary Contact',
          type: 'boolean',
          initialValue: false
        }
      ]
    }
  ]
}
```

## App Architecture

### Folder Structure

```
src/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Auth flow
│   ├── (tabs)/            # Main app tabs
│   └── modals/            # Modal screens
├── components/            # Reusable components
├── hooks/                 # Custom hooks
├── lib/                   # Utilities and clients
├── stores/               # Zustand stores
├── types/                # TypeScript definitions
└── utils/                # Helper functions
```

## Phase 1: Foundation (Weeks 1-2)

### Core Setup

- [ ] Expo project setup with TypeScript and NativeWind. Use getStream's expo chat template as a reference to inform Stream integration
- [ ] Supabase project configuration with RLS policies
- [ ] Sanity client integration with real-time subscriptions
- [ ] Basic app navigation structure
- [ ] Authentication flow (magic link/OTP)

### Key Components

```typescript
// Basic auth hook
export const useAuth = () => {
  // Supabase auth integration
  // Stream user token management
};

// Sanity real-time hook
export const useSanitySubscription = (query: string) => {
  // Real-time data fetching from Sanity
};
```

### Deliverables

- Working auth flow
- Basic navigation
- Data fetching infrastructure

## Phase 2: Team Invitation System (Week 3)

### Invitation Web Page

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Join HoopChat Team</title>
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    />
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-gradient-to-br from-purple-600 to-purple-800 min-h-screen">
    <div class="container mx-auto px-4 py-16">
      <div
        class="max-w-md mx-auto bg-white rounded-xl shadow-2xl overflow-hidden"
      >
        <div class="bg-orange-500 p-6 text-center">
          <div class="text-4xl mb-2">🏀</div>
          <h1 class="text-2xl font-bold text-white">HoopChat</h1>
        </div>
        <div class="p-6">
          <div id="invitation-content">
            <h2 class="text-xl font-bold mb-4">You're Invited!</h2>
            <p class="text-gray-600 mb-6">
              Join <span id="team-name"></span> on HoopChat
            </p>
            <div class="space-y-4">
              <input
                type="email"
                id="email"
                placeholder="Email address"
                class="w-full p-3 border rounded-lg"
              />
              <input
                type="tel"
                id="phone"
                placeholder="Phone number"
                class="w-full p-3 border rounded-lg"
              />
              <button
                onclick="acceptInvitation()"
                class="w-full bg-orange-500 text-white p-3 rounded-lg font-semibold"
              >
                Accept Invitation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <script>
      async function acceptInvitation() {
        const token = new URLSearchParams(window.location.search).get("token");
        const email = document.getElementById("email").value;
        const phone = document.getElementById("phone").value;

        try {
          const response = await fetch("/api/accept-invitation", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, email, phone }),
          });

          if (response.ok) {
            window.location.href = "hoopchat://invite/accepted";
          }
        } catch (error) {
          console.error("Failed to accept invitation:", error);
        }
      }
    </script>
  </body>
</html>
```

### Features

- [ ] Team admin can create invitations
- [ ] Email/SMS invitation delivery
- [ ] Web-based invitation acceptance
- [ ] Deep link to app after acceptance

## Phase 3: Core App Features (Weeks 4-6)

### Home Tab

- [ ] Team stats and overview
- [ ] Next event RSVP card
- [ ] Message summary (channels/DMs)
- [ ] Weather app-style navigation

### Schedule Tab

- [ ] Weekly event groupings (Monday start)
- [ ] Event detail modal with map
- [ ] RSVP functionality
- [ ] "Notify team" button (1 hour before events)
- [ ] Device calendar sync

### Chat Implementation

- [ ] GetStream integration
- [ ] Auto-created team channels (general, game-planning, off-court)
- [ ] DM restrictions (parents only for minors)
- [ ] Content flagging system

### Roster Views

- [ ] Card view (swipeable player cards)
- [ ] List view toggle
- [ ] Parent contact integration

## Phase 4: Advanced Features (Weeks 7-8)

### Real-time & Notifications

- [ ] Push notification setup
- [ ] Real-time schedule updates
- [ ] RSVP reminder system
- [ ] Game day reminders

### Enhanced UX

- [ ] Offline support with data caching
- [ ] Pull-to-refresh patterns
- [ ] Loading states and error handling
- [ ] Accessibility improvements

## Phase 5: Polish & Launch Prep (Week 9)

### Final Features

- [ ] Content moderation tools
- [ ] Admin dashboard features
- [ ] Performance optimization
- [ ] App store preparation

### Testing & Deployment

- [ ] End-to-end testing
- [ ] Beta testing with real teams
- [ ] Production deployment
- [ ] Analytics integration

## Key Integrations

### GetStream Chat Setup

```typescript
export const streamClient = StreamChat.getInstance(STREAM_API_KEY);

export const setupStreamUser = async (user: Profile) => {
  await streamClient.connectUser(
    {
      id: user.id,
      name: `${user.first_name} ${user.last_name}`,
      role: user.role,
    },
    user.stream_user_token
  );
};

export const createTeamChannels = async (teamId: string) => {
  const channels = ["general", "game-planning", "off-court"];

  for (const channelName of channels) {
    const channel = streamClient.channel("team", `${teamId}-${channelName}`, {
      name: channelName,
      members: [], // Add team members
    });
    await channel.create();
  }
};
```

### Notification Service

```typescript
export const scheduleEventReminders = async (event: Event) => {
  // Schedule notifications 24h, 2h, and 30min before event
  const reminderTimes = [24 * 60, 2 * 60, 30]; // minutes before

  reminderTimes.forEach((minutesBefore) => {
    const triggerTime = new Date(
      event.dateTime.getTime() - minutesBefore * 60000
    );

    Notifications.scheduleNotificationAsync({
      content: {
        title: `${event.title} in ${
          minutesBefore < 60 ? minutesBefore + "m" : minutesBefore / 60 + "h"
        }`,
        body: event.location?.name || "Check event details",
      },
      trigger: { date: triggerTime },
    });
  });
};
```

## Development Notes

### Package mgmt

- [ ] Use npm for package management

### Environment Variables

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_SANITY_PROJECT_ID=
EXPO_PUBLIC_SANITY_DATASET=
EXPO_PUBLIC_STREAM_API_KEY=
EXPO_PUBLIC_STREAM_APP_ID=
```

### Key Libraries

```json
{
  "dependencies": {
    "expo": "^52.0.0",
    "expo-router": "^4.0.0",
    "@supabase/supabase-js": "^2.45.0",
    "stream-chat-expo": "^5.0.0",
    "@sanity/client": "^6.0.0",
    "zustand": "^4.5.0",
    "@tanstack/react-query": "^5.0.0",
    "nativewind": "^4.0.0",
    "expo-notifications": "^0.28.0",
    "expo-calendar": "^13.0.0"
  }
}
```

This phased approach ensures logical progression while maintaining development momentum. Each phase builds upon the previous one, allowing for early testing and feedback.
