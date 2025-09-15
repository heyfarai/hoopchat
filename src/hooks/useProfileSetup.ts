import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { createUserProfile, linkSanityPlayer } from '../lib/profileManagement';
import { UserProfile, CreateUserProfileData, UserRole } from '../types';

interface ProfileSetupData {
  first_name: string;
  last_name: string;
  phone?: string;
  role: UserRole;
  team_id?: string;
  sanity_player_id?: string;
}

export function useProfileSetup() {
  const queryClient = useQueryClient();

  const setupProfile = useMutation({
    mutationFn: async (data: ProfileSetupData): Promise<UserProfile> => {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        throw new Error('User not authenticated');
      }

      // Check if profile already exists
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (existingProfile) {
        throw new Error('Profile already exists');
      }

      // Create the profile
      const profileData: CreateUserProfileData = {
        id: user.id,
        email: user.email || '',
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
        role: data.role,
        team_id: data.team_id,
        sanity_player_id: data.sanity_player_id,
      };

      const profile = await createUserProfile(profileData);

      return profile;
    },
    onSuccess: (profile) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userProfile', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['userProfileWithRelationships', profile.id] });
      
      if (profile.team_id) {
        queryClient.invalidateQueries({ queryKey: ['teamMembers', profile.team_id] });
      }
    },
  });

  return {
    setupProfile: setupProfile.mutate,
    setupProfileAsync: setupProfile.mutateAsync,
    isLoading: setupProfile.isPending,
    error: setupProfile.error,
    isSuccess: setupProfile.isSuccess,
  };
}

export function useCompleteProfileSetup() {
  const queryClient = useQueryClient();

  const completeSetup = useMutation({
    mutationFn: async (data: ProfileSetupData & { invitationToken?: string }): Promise<UserProfile> => {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        throw new Error('User not authenticated');
      }

      // Create or update profile
      const profileData: CreateUserProfileData = {
        id: user.id,
        email: user.email || '',
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
        role: data.role,
        team_id: data.team_id,
        sanity_player_id: data.sanity_player_id,
      };

      let profile: UserProfile;

      try {
        // Try to create new profile
        profile = await createUserProfile(profileData);
      } catch (error) {
        // If profile exists, update it instead
        const { data: updatedProfile, error: updateError } = await supabase
          .from('profiles')
          .update({
            first_name: data.first_name,
            last_name: data.last_name,
            phone: data.phone,
            role: data.role,
            team_id: data.team_id,
            sanity_player_id: data.sanity_player_id,
          })
          .eq('id', user.id)
          .select('*')
          .single();

        if (updateError) {
          throw updateError;
        }

        profile = updatedProfile;
      }

      // Handle invitation token if provided
      if (data.invitationToken) {
        // Process invitation acceptance logic here
        // This would involve validating the token and updating invitation status
        console.log('Processing invitation token:', data.invitationToken);
      }

      return profile;
    },
    onSuccess: (profile) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userProfile', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['userProfileWithRelationships', profile.id] });
      
      if (profile.team_id) {
        queryClient.invalidateQueries({ queryKey: ['teamMembers', profile.team_id] });
      }
    },
  });

  return {
    completeSetup: completeSetup.mutate,
    completeSetupAsync: completeSetup.mutateAsync,
    isLoading: completeSetup.isPending,
    error: completeSetup.error,
    isSuccess: completeSetup.isSuccess,
  };
}

// Hook for updating existing profile
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  const updateProfile = useMutation({
    mutationFn: async (data: Partial<ProfileSetupData> & { userId: string }): Promise<UserProfile> => {
      const { userId, ...updateData } = data;

      const { data: profile, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', userId)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return profile;
    },
    onSuccess: (profile) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userProfile', profile.id] });
      queryClient.invalidateQueries({ queryKey: ['userProfileWithRelationships', profile.id] });
      
      if (profile.team_id) {
        queryClient.invalidateQueries({ queryKey: ['teamMembers', profile.team_id] });
      }
    },
  });

  return {
    updateProfile: updateProfile.mutate,
    updateProfileAsync: updateProfile.mutateAsync,
    isLoading: updateProfile.isPending,
    error: updateProfile.error,
    isSuccess: updateProfile.isSuccess,
  };
}

// Helper hook to check if profile setup is required
export function useProfileSetupStatus(userId?: string) {
  const isSetupRequired = (profile: UserProfile | null): boolean => {
    if (!profile) return true;
    
    // Profile is complete if it has required basic information
    return !profile.first_name || !profile.last_name || !profile.role;
  };

  const isProfileIncomplete = (profile: UserProfile | null): boolean => {
    if (!profile) return true;
    
    // More strict check for complete profile
    const hasBasicInfo = profile.first_name && profile.last_name && profile.role;
    const hasTeamInfo = profile.team_id;
    
    // For players, we might require additional setup like guardian relationships
    if (profile.role === 'player') {
      return !hasBasicInfo || !hasTeamInfo;
    }
    
    return !hasBasicInfo;
  };

  return {
    isSetupRequired,
    isProfileIncomplete,
  };
}