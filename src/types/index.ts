// Supabase Profile types
export type UserRole = 'player' | 'coach' | 'staff' | 'guardian';
export type GuardianType = 'parent' | 'family_member' | 'coach' | 'staff_member' | 'emergency_contact';
export type TeamRole = 'player' | 'coach' | 'assistant_coach' | 'manager' | 'admin';
export type RSVPResponse = 'going' | 'maybe' | 'not_going';

export interface UserProfile {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  role: UserRole;
  sanity_player_id: string | null;
  jersey_number: number | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface GuardianRelationship {
  id: string;
  guardian_id: string;
  player_id: string;
  relationship_type: GuardianType;
  is_primary: boolean;
  created_at: string;
  guardian?: UserProfile;
  player?: UserProfile;
}

export interface TeamMembership {
  id: string;
  user_id: string;
  sanity_team_id: string;
  role: TeamRole;
  is_active: boolean;
  joined_at: string;
  user?: UserProfile;
}

// Enhanced profile with relationships
export interface UserProfileWithRelationships extends UserProfile {
  guardian_relationships?: GuardianRelationship[];
  player_relationships?: GuardianRelationship[];
  team_memberships?: TeamMembership[];
}

// Sanity types
export interface SanityPlayer {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  position?: string;
  jerseyNumber?: number;
  parentContacts?: ParentContact[];
}

export interface ParentContact {
  name: string;
  relationship?: 'mother' | 'father' | 'guardian' | 'emergency_contact';
  phone: string;
  email?: string;
  isPrimary?: boolean;
}

export interface SanityTeam {
  _id: string;
  name: string;
  shortName?: string;
  colors?: {
    primary?: string;
    secondary?: string;
  };
}

export interface SanityEvent {
  _id: string;
  type: 'game' | 'practice' | 'meeting' | 'tournament';
  title?: string; // For non-game events
  game?: SanityGame; // Reference to game when type='game'
  team: SanityTeam;
  dateTime: string;
  endDateTime?: string;
  location: SanityLocation;
  arrivalTime?: string;
  opponent?: string; // For games not in system
  requiresRSVP: boolean;
  rsvpDeadline?: string;
  description?: string;
  instructions?: string;
  status: 'scheduled' | 'cancelled' | 'postponed' | 'completed';
  season?: SanitySeason;
}

export interface SanityGame {
  _id: string;
  homeTeam: SanityTeam;
  awayTeam: SanityTeam;
  gameDate: string;
  gameTime: string;
  location: SanityLocation;
  status: string;
}

export interface SanitySeason {
  _id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface SanityLocation {
  _id: string;
  name: string;
  address?: {
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  type?: 'indoor' | 'outdoor';
  timezone?: string;
  capacity?: number;
}

// Database insert/update types
export interface CreateUserProfileData {
  id: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  team_id?: string;
  role: UserRole;
  sanity_player_id?: string;
}

export interface UpdateUserProfileData {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  team_id?: string;
  role?: UserRole;
  sanity_player_id?: string;
}

export interface CreateGuardianRelationshipData {
  guardian_id: string;
  player_id: string;
  relationship_type: GuardianType;
  is_primary?: boolean;
}

export interface CreateTeamMembershipData {
  user_id: string;
  team_id: string;
  role: TeamRole;
  is_active?: boolean;
}

// Enhanced profile types with Sanity data
export interface SanityPlayerData {
  _id: string;
  name: string;
  firstName: string;
  lastName: string;
  position?: string;
  jerseyNumber?: number;
  personalInfo?: {
    dateOfBirth?: string;
    gradYear?: number;
    height?: string;
    weight?: number;
    hometown?: string;
  };
  seasonStats?: {
    gamesPlayed?: number;
    points?: number;
    rebounds?: number;
    assists?: number;
  };
  photo?: {
    asset: {
      _id: string;
      url: string;
    };
  };
}

export interface EnhancedUserProfile extends UserProfile {
  sanityData?: SanityPlayerData;
  displayName?: string; // Computed: best available name
  displayJersey?: string; // Computed: formatted jersey number
  hasBasketballData?: boolean; // Computed: whether user has Sanity data
}

// Utility types for components
export interface PlayerWithGuardians extends UserProfile {
  guardians: (GuardianRelationship & { guardian: UserProfile })[];
}

export interface GuardianWithPlayers extends UserProfile {
  players: (GuardianRelationship & { player: UserProfile })[];
}

// Enhanced relationship types with Sanity data
export interface EnhancedPlayerWithGuardians extends EnhancedUserProfile {
  guardians: (GuardianRelationship & { guardian: EnhancedUserProfile })[];
}

export interface EnhancedGuardianWithPlayers extends EnhancedUserProfile {
  players: (GuardianRelationship & { player: EnhancedUserProfile })[];
}

// RSVP types
export interface EventRSVP {
  id: string;
  user_id: string;
  sanity_event_id: string;
  response: RSVPResponse;
  created_at: string;
  updated_at: string;
}

export interface CreateEventRSVPData {
  user_id: string;
  sanity_event_id: string;
  response: RSVPResponse;
  notes?: string;
}

export interface UpdateEventRSVPData {
  response: RSVPResponse;
}