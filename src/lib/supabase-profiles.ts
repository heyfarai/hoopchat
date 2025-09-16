import { supabase } from './supabase';
import type {
  UserProfile,
  UserProfileWithRelationships,
  GuardianRelationship,
  TeamMembership,
  EventRSVP,
  CreateUserProfileData,
  UpdateUserProfileData,
  CreateGuardianRelationshipData,
  CreateTeamMembershipData,
  CreateEventRSVPData,
  UpdateEventRSVPData,
  RSVPResponse,
  UserRole,
  TeamRole,
  GuardianType
} from '../types';

// Profile management
export const profileService = {
  // Get current user's profile
  async getCurrentProfile(): Promise<UserProfile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('Error fetching current profile:', error);
      return null;
    }

    return data;
  },

  // Get profile with relationships
  async getProfileWithRelationships(userId: string): Promise<UserProfileWithRelationships | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        guardian_relationships:guardian_relationships!guardian_id(
          *,
          player:profiles!player_id(*)
        ),
        player_relationships:guardian_relationships!player_id(
          *,
          guardian:profiles!guardian_id(*)
        ),
        team_memberships(
          *
        )
      `)
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching profile with relationships:', error);
      return null;
    }

    return data;
  },

  // Get team members for a team
  async getTeamMembers(sanityTeamId: string): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('team_memberships')
      .select(`
        user:profiles(*)
      `)
      .eq('sanity_team_id', sanityTeamId)
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching team members:', error);
      return [];
    }

    return data.map(item => item.user).filter(Boolean);
  },

  // Update current user's profile
  async updateCurrentProfile(updates: UpdateUserProfileData): Promise<UserProfile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating profile:', error);
      return null;
    }

    return data;
  },

  // Create profile (admin only)
  async createProfile(profileData: CreateUserProfileData): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();

    if (error) {
      console.error('Error creating profile:', error);
      return null;
    }

    return data;
  }
};

// Team membership management
export const teamMembershipService = {
  // Get user's team memberships
  async getUserTeamMemberships(userId: string): Promise<TeamMembership[]> {
    const { data, error } = await supabase
      .from('team_memberships')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching team memberships:', error);
      return [];
    }

    return data;
  },

  // Add user to team
  async addUserToTeam(membershipData: CreateTeamMembershipData): Promise<TeamMembership | null> {
    const { data, error } = await supabase
      .from('team_memberships')
      .insert(membershipData)
      .select()
      .single();

    if (error) {
      console.error('Error adding user to team:', error);
      return null;
    }

    return data;
  },

  // Remove user from team
  async removeUserFromTeam(userId: string, sanityTeamId: string): Promise<boolean> {
    const { error } = await supabase
      .from('team_memberships')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('sanity_team_id', sanityTeamId);

    if (error) {
      console.error('Error removing user from team:', error);
      return false;
    }

    return true;
  }
};

// Guardian relationship management
export const guardianService = {
  // Get guardian relationships for a player
  async getPlayerGuardians(playerId: string): Promise<GuardianRelationship[]> {
    const { data, error } = await supabase
      .from('guardian_relationships')
      .select(`
        *,
        guardian:profiles!guardian_id(*)
      `)
      .eq('player_id', playerId);

    if (error) {
      console.error('Error fetching player guardians:', error);
      return [];
    }

    return data;
  },

  // Get players for a guardian
  async getGuardianPlayers(guardianId: string): Promise<GuardianRelationship[]> {
    const { data, error } = await supabase
      .from('guardian_relationships')
      .select(`
        *,
        player:profiles!player_id(*)
      `)
      .eq('guardian_id', guardianId);

    if (error) {
      console.error('Error fetching guardian players:', error);
      return [];
    }

    return data;
  },

  // Create guardian relationship
  async createGuardianRelationship(relationshipData: CreateGuardianRelationshipData): Promise<GuardianRelationship | null> {
    const { data, error } = await supabase
      .from('guardian_relationships')
      .insert(relationshipData)
      .select()
      .single();

    if (error) {
      console.error('Error creating guardian relationship:', error);
      return null;
    }

    return data;
  },

  // Remove guardian relationship
  async removeGuardianRelationship(relationshipId: string): Promise<boolean> {
    const { error } = await supabase
      .from('guardian_relationships')
      .delete()
      .eq('id', relationshipId);

    if (error) {
      console.error('Error removing guardian relationship:', error);
      return false;
    }

    return true;
  }
};

// RSVP management
export const rsvpService = {
  // Get event RSVPs
  async getEventRSVPs(sanityEventId: string): Promise<EventRSVP[]> {
    const { data, error } = await supabase
      .from('event_rsvps')
      .select('*')
      .eq('sanity_event_id', sanityEventId);

    if (error) {
      console.error('Error fetching event RSVPs:', error);
      return [];
    }

    return data;
  },

  // Get user's RSVP for an event
  async getUserEventRSVP(userId: string, sanityEventId: string): Promise<EventRSVP | null> {
    const { data, error } = await supabase
      .from('event_rsvps')
      .select('*')
      .eq('user_id', userId)
      .eq('sanity_event_id', sanityEventId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No RSVP found
        return null;
      }
      console.error('Error fetching user RSVP:', error);
      return null;
    }

    return data;
  },

  // Create or update RSVP
  async upsertRSVP(userId: string, sanityEventId: string, response: RSVPResponse, notes?: string): Promise<EventRSVP | null> {
    const rsvpData: CreateEventRSVPData = {
      user_id: userId,
      sanity_event_id: sanityEventId,
      response,
      notes
    };

    const { data, error } = await supabase
      .from('event_rsvps')
      .upsert(rsvpData)
      .select()
      .single();

    if (error) {
      console.error('Error upserting RSVP:', error);
      return null;
    }

    return data;
  },

  // Delete RSVP
  async deleteRSVP(userId: string, sanityEventId: string): Promise<boolean> {
    const { error } = await supabase
      .from('event_rsvps')
      .delete()
      .eq('user_id', userId)
      .eq('sanity_event_id', sanityEventId);

    if (error) {
      console.error('Error deleting RSVP:', error);
      return false;
    }

    return true;
  },

  // Get user's RSVPs for multiple events
  async getUserRSVPs(userId: string, sanityEventIds: string[]): Promise<Record<string, EventRSVP>> {
    const { data, error } = await supabase
      .from('event_rsvps')
      .select('*')
      .eq('user_id', userId)
      .in('sanity_event_id', sanityEventIds);

    if (error) {
      console.error('Error fetching user RSVPs:', error);
      return {};
    }

    // Convert to lookup object
    return data.reduce((acc, rsvp) => {
      acc[rsvp.sanity_event_id] = rsvp;
      return acc;
    }, {} as Record<string, EventRSVP>);
  }
};

// Helper functions for common operations
export const profileHelpers = {
  // Get display name for a user
  getDisplayName(profile: UserProfile): string {
    if (profile.first_name && profile.last_name) {
      return `${profile.first_name} ${profile.last_name}`;
    }
    if (profile.first_name) return profile.first_name;
    if (profile.email) return profile.email.split('@')[0];
    return 'Unknown User';
  },

  // Get jersey display
  getJerseyDisplay(profile: UserProfile): string | null {
    return profile.jersey_number ? `#${profile.jersey_number}` : null;
  },

  // Check if user is admin of a team
  isTeamAdmin(memberships: TeamMembership[], sanityTeamId: string): boolean {
    return memberships.some(
      membership => 
        membership.sanity_team_id === sanityTeamId && 
        membership.is_active &&
        ['admin', 'coach'].includes(membership.role)
    );
  },

  // Check if user can manage another user (guardian relationship or team admin)
  canManageUser(
    currentUserMemberships: TeamMembership[], 
    currentUserGuardianships: GuardianRelationship[],
    targetUserId: string,
    sanityTeamId?: string
  ): boolean {
    // Check if they're a guardian
    const isGuardian = currentUserGuardianships.some(
      relationship => relationship.player_id === targetUserId
    );
    
    // Check if they're a team admin
    const isTeamAdmin = sanityTeamId ? 
      this.isTeamAdmin(currentUserMemberships, sanityTeamId) : false;

    return isGuardian || isTeamAdmin;
  }
};