import { supabase } from './supabase';
import { 
  CreateGuardianRelationshipData, 
  GuardianRelationship, 
  UserProfile,
  GuardianType 
} from '../types';

// Create a guardian relationship
export async function createGuardianRelationship(data: CreateGuardianRelationshipData) {
  const { data: relationship, error } = await supabase
    .from('guardian_relationships')
    .insert([data])
    .select(`
      *,
      guardian:profiles!guardian_relationships_guardian_id_fkey(*),
      player:profiles!guardian_relationships_player_id_fkey(*)
    `)
    .single();

  if (error) {
    throw error;
  }

  return relationship;
}

// Remove a guardian relationship
export async function removeGuardianRelationship(relationshipId: string) {
  const { error } = await supabase
    .from('guardian_relationships')
    .delete()
    .eq('id', relationshipId);

  if (error) {
    throw error;
  }

  return true;
}

// Update guardian relationship (mainly for changing primary status or relationship type)
export async function updateGuardianRelationship(
  relationshipId: string, 
  updates: { relationship_type?: GuardianType; is_primary?: boolean }
) {
  const { data: relationship, error } = await supabase
    .from('guardian_relationships')
    .update(updates)
    .eq('id', relationshipId)
    .select(`
      *,
      guardian:profiles!guardian_relationships_guardian_id_fkey(*),
      player:profiles!guardian_relationships_player_id_fkey(*)
    `)
    .single();

  if (error) {
    throw error;
  }

  return relationship;
}

// Set a guardian as primary (and unset others)
export async function setPrimaryGuardian(playerId: string, guardianId: string) {
  // First, unset all primary guardians for this player
  const { error: unsetError } = await supabase
    .from('guardian_relationships')
    .update({ is_primary: false })
    .eq('player_id', playerId);

  if (unsetError) {
    throw unsetError;
  }

  // Then set the specified guardian as primary
  const { data: relationship, error: setPrimaryError } = await supabase
    .from('guardian_relationships')
    .update({ is_primary: true })
    .eq('player_id', playerId)
    .eq('guardian_id', guardianId)
    .select(`
      *,
      guardian:profiles!guardian_relationships_guardian_id_fkey(*),
      player:profiles!guardian_relationships_player_id_fkey(*)
    `)
    .single();

  if (setPrimaryError) {
    throw setPrimaryError;
  }

  return relationship;
}

// Get all guardians for a player
export async function getPlayerGuardians(playerId: string): Promise<GuardianRelationship[]> {
  const { data, error } = await supabase
    .from('guardian_relationships')
    .select(`
      *,
      guardian:profiles!guardian_relationships_guardian_id_fkey(*)
    `)
    .eq('player_id', playerId)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
}

// Get all players for a guardian
export async function getGuardianPlayers(guardianId: string): Promise<GuardianRelationship[]> {
  const { data, error } = await supabase
    .from('guardian_relationships')
    .select(`
      *,
      player:profiles!guardian_relationships_player_id_fkey(*)
    `)
    .eq('guardian_id', guardianId)
    .order('is_primary', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
}

// Validate that a player has at least one guardian
export async function validatePlayerHasGuardian(playerId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('guardian_relationships')
    .select('id')
    .eq('player_id', playerId)
    .limit(1);

  if (error) {
    throw error;
  }

  return data && data.length > 0;
}

// Find potential guardians (coaches and staff from the same team)
export async function getPotentialGuardians(teamId: string): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('team_id', teamId)
    .in('role', ['coach', 'staff', 'guardian'])
    .order('role')
    .order('first_name');

  if (error) {
    throw error;
  }

  return data || [];
}

// Bulk assign guardians to multiple players (useful for team setup)
export async function bulkAssignGuardians(
  assignments: Array<{
    guardianId: string;
    playerId: string;
    relationshipType: GuardianType;
    isPrimary?: boolean;
  }>
) {
  const insertData = assignments.map(assignment => ({
    guardian_id: assignment.guardianId,
    player_id: assignment.playerId,
    relationship_type: assignment.relationshipType,
    is_primary: assignment.isPrimary || false,
  }));

  const { data, error } = await supabase
    .from('guardian_relationships')
    .insert(insertData)
    .select(`
      *,
      guardian:profiles!guardian_relationships_guardian_id_fkey(*),
      player:profiles!guardian_relationships_player_id_fkey(*)
    `);

  if (error) {
    throw error;
  }

  return data || [];
}

// Check if a user can be a guardian (has appropriate role)
export function canBeGuardian(userRole: string): boolean {
  return ['coach', 'staff', 'guardian'].includes(userRole);
}

// Check if a user can be a player
export function canBePlayer(userRole: string): boolean {
  return userRole === 'player';
}

// Validate guardian relationship constraints
export async function validateGuardianRelationship(
  guardianId: string, 
  playerId: string
): Promise<{ valid: boolean; reason?: string }> {
  // Check if guardian exists and has appropriate role
  const { data: guardian, error: guardianError } = await supabase
    .from('profiles')
    .select('role, team_id')
    .eq('id', guardianId)
    .single();

  if (guardianError) {
    return { valid: false, reason: 'Guardian not found' };
  }

  if (!canBeGuardian(guardian.role)) {
    return { valid: false, reason: 'User cannot be a guardian' };
  }

  // Check if player exists and is a player
  const { data: player, error: playerError } = await supabase
    .from('profiles')
    .select('role, team_id')
    .eq('id', playerId)
    .single();

  if (playerError) {
    return { valid: false, reason: 'Player not found' };
  }

  if (!canBePlayer(player.role)) {
    return { valid: false, reason: 'User is not a player' };
  }

  // Check if they're on the same team (optional constraint)
  if (guardian.team_id && player.team_id && guardian.team_id !== player.team_id) {
    return { valid: false, reason: 'Guardian and player must be on the same team' };
  }

  // Check if relationship already exists
  const { data: existingRelationship, error: relationshipError } = await supabase
    .from('guardian_relationships')
    .select('id')
    .eq('guardian_id', guardianId)
    .eq('player_id', playerId)
    .single();

  if (existingRelationship) {
    return { valid: false, reason: 'Relationship already exists' };
  }

  return { valid: true };
}

// Helper function to format guardian relationship for display
export function formatGuardianRelationship(relationship: GuardianRelationship): string {
  const guardian = relationship.guardian;
  const relationshipType = relationship.relationship_type;
  const isPrimary = relationship.is_primary;

  if (!guardian) return 'Unknown Guardian';

  const name = guardian.first_name && guardian.last_name 
    ? `${guardian.first_name} ${guardian.last_name}`
    : guardian.email || 'Unknown';

  const typeLabel = relationshipType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  const primaryLabel = isPrimary ? ' (Primary)' : '';

  return `${name} - ${typeLabel}${primaryLabel}`;
}