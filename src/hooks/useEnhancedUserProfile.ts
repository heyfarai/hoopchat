import { useMemo } from "react";
import { useUserProfile } from "./useUserProfile";
import { useSanityPlayer } from "./useSanityPlayer";
import { useTeamPlayers } from "./useTeamPlayers";
import { EnhancedUserProfile } from "../types";

export const useEnhancedUserProfile = (userId?: string) => {
  // Get Supabase profile data
  const { 
    data: profile, 
    isLoading: profileLoading, 
    error: profileError 
  } = useUserProfile(userId);

  // Get Sanity player data if available
  const { 
    data: sanityData, 
    isLoading: sanityLoading, 
    error: sanityError 
  } = useSanityPlayer(profile?.sanity_player_id || null);

  // Get team roster data to access jersey numbers
  const { 
    data: teamPlayers, 
    isLoading: teamLoading,
    error: teamError
  } = useTeamPlayers(profile?.team_id || "", profile?.team_id ? process.env.EXPO_PUBLIC_ACTIVE_SEASON_ID : undefined);

  // Compute enhanced profile with derived fields
  const enhancedProfile = useMemo((): EnhancedUserProfile | null => {
    if (!profile) return null;

    // Find the user's roster data to get the correct jersey number
    const rosterPlayer = teamPlayers?.find(player => player._id === profile.sanity_player_id);
    
    // Create enhanced sanity data with jersey number from roster
    const enhancedSanityData = sanityData ? {
      ...sanityData,
      jerseyNumber: rosterPlayer?.jerseyNumber ?? sanityData.jerseyNumber
    } : undefined;

    // Compute display name priority: Sanity name > Supabase name > email
    const displayName = 
      enhancedSanityData?.name || 
      (profile.first_name && profile.last_name 
        ? `${profile.first_name} ${profile.last_name}`.trim()
        : profile.first_name || profile.last_name || profile.email || 'Unknown User'
      );

    // Compute display jersey (formatted jersey number) - use roster data first
    const displayJersey = enhancedSanityData?.jerseyNumber 
      ? `#${enhancedSanityData.jerseyNumber}` 
      : undefined;

    // Check if user has basketball data
    const hasBasketballData = !!enhancedSanityData;

    return {
      ...profile,
      sanityData: enhancedSanityData,
      displayName,
      displayJersey,
      hasBasketballData,
    };
  }, [profile, sanityData, teamPlayers]);

  // Compute loading state - we're loading if profile is loading, or if we have a profile with sanity_player_id but sanity is still loading, or if we have a team_id but team is still loading
  const isLoading = profileLoading || (profile?.sanity_player_id && sanityLoading) || (profile?.team_id && teamLoading);

  // Compute error state - prioritize profile error, then sanity error, then team error
  const error = profileError || sanityError || teamError;

  return {
    data: enhancedProfile,
    isLoading,
    error,
    // Individual loading states for more granular control
    profileLoading,
    sanityLoading,
    teamLoading,
    // Individual errors
    profileError,
    sanityError,
    teamError,
  };
};