import { supabase } from './supabase';
import { 
  CreateUserProfileData, 
  UpdateUserProfileData, 
  CreateTeamMembershipData,
  UserProfile, 
  TeamMembership,
  UserRole,
  TeamRole 
} from '../types';

// Create a new user profile
export async function createUserProfile(data: CreateUserProfileData): Promise<UserProfile> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .insert([data])
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return profile;
}

// Update user profile
export async function updateUserProfile(userId: string, data: UpdateUserProfileData): Promise<UserProfile> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return profile;
}

// Get user profile by ID
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Profile not found
    }
    throw error;
  }

  return profile;
}

// Get user profile by email
export async function getUserProfileByEmail(email: string): Promise<UserProfile | null> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Profile not found
    }
    throw error;
  }

  return profile;
}

// Create team membership
export async function createTeamMembership(data: CreateTeamMembershipData): Promise<TeamMembership> {
  const { data: membership, error } = await supabase
    .from('team_memberships')
    .insert([data])
    .select(`
      *,
      user:profiles(*)
    `)
    .single();

  if (error) {
    throw error;
  }

  return membership;
}

// Update team membership
export async function updateTeamMembership(
  membershipId: string, 
  updates: { role?: TeamRole; is_active?: boolean }
): Promise<TeamMembership> {
  const { data: membership, error } = await supabase
    .from('team_memberships')
    .update(updates)
    .eq('id', membershipId)
    .select(`
      *,
      user:profiles(*)
    `)
    .single();

  if (error) {
    throw error;
  }

  return membership;
}

// Remove team membership
export async function removeTeamMembership(membershipId: string): Promise<boolean> {
  const { error } = await supabase
    .from('team_memberships')
    .delete()
    .eq('id', membershipId);

  if (error) {
    throw error;
  }

  return true;
}

// Get team memberships for a user
export async function getUserTeamMemberships(userId: string): Promise<TeamMembership[]> {
  const { data: memberships, error } = await supabase
    .from('team_memberships')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('joined_at');

  if (error) {
    throw error;
  }

  return memberships || [];
}

// Get team members for a team
export async function getTeamMembers(teamId: string): Promise<TeamMembership[]> {
  const { data: memberships, error } = await supabase
    .from('team_memberships')
    .select(`
      *,
      user:profiles(*)
    `)
    .eq('team_id', teamId)
    .eq('is_active', true)
    .order('role')
    .order('joined_at');

  if (error) {
    throw error;
  }

  return memberships || [];
}

// Get players for a team
export async function getTeamPlayers(teamId: string): Promise<UserProfile[]> {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('team_id', teamId)
    .eq('role', 'player')
    .order('first_name')
    .order('last_name');

  if (error) {
    throw error;
  }

  return profiles || [];
}

// Get coaches and staff for a team
export async function getTeamStaff(teamId: string): Promise<UserProfile[]> {
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('team_id', teamId)
    .in('role', ['coach', 'staff'])
    .order('role')
    .order('first_name')
    .order('last_name');

  if (error) {
    throw error;
  }

  return profiles || [];
}

// Link Sanity player to Supabase profile
export async function linkSanityPlayer(userId: string, sanityPlayerId: string): Promise<UserProfile> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .update({ sanity_player_id: sanityPlayerId })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return profile;
}

// Unlink Sanity player from Supabase profile
export async function unlinkSanityPlayer(userId: string): Promise<UserProfile> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .update({ sanity_player_id: null })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return profile;
}

// Get profile by Sanity player ID
export async function getProfileBySanityId(sanityPlayerId: string): Promise<UserProfile | null> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('sanity_player_id', sanityPlayerId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Profile not found
    }
    throw error;
  }

  return profile;
}

// Validate user role permissions
export function canManageTeam(userRole: UserRole): boolean {
  return ['coach', 'staff'].includes(userRole);
}

export function canManagePlayers(userRole: UserRole): boolean {
  return ['coach', 'staff'].includes(userRole);
}

export function canViewTeamData(userRole: UserRole): boolean {
  return ['player', 'coach', 'staff', 'guardian'].includes(userRole);
}

// Helper function to format user name
export function formatUserName(profile: UserProfile): string {
  if (profile.first_name && profile.last_name) {
    return `${profile.first_name} ${profile.last_name}`;
  }
  if (profile.first_name) {
    return profile.first_name;
  }
  if (profile.last_name) {
    return profile.last_name;
  }
  return profile.email || 'Unknown User';
}

// Helper function to get user display role
export function getUserDisplayRole(role: UserRole): string {
  const roleMap: Record<UserRole, string> = {
    player: 'Player',
    coach: 'Coach',
    staff: 'Staff',
    guardian: 'Guardian'
  };
  return roleMap[role] || role;
}

// Bulk operations for team setup
export async function bulkCreateProfiles(profiles: CreateUserProfileData[]): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .insert(profiles)
    .select('*');

  if (error) {
    throw error;
  }

  return data || [];
}

export async function bulkCreateTeamMemberships(memberships: CreateTeamMembershipData[]): Promise<TeamMembership[]> {
  const { data, error } = await supabase
    .from('team_memberships')
    .insert(memberships)
    .select(`
      *,
      user:profiles(*)
    `);

  if (error) {
    throw error;
  }

  return data || [];
}

// Search profiles by name or email
export async function searchProfiles(query: string, teamId?: string): Promise<UserProfile[]> {
  let queryBuilder = supabase
    .from('profiles')
    .select('*')
    .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%`);

  if (teamId) {
    queryBuilder = queryBuilder.eq('team_id', teamId);
  }

  const { data, error } = await queryBuilder
    .order('first_name')
    .order('last_name')
    .limit(20);

  if (error) {
    throw error;
  }

  return data || [];
}