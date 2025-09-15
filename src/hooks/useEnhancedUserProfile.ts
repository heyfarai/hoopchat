import { useMemo } from "react";
import { useUserProfile } from "./useUserProfile";
import { useSanityPlayer } from "./useSanityPlayer";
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

  // Compute enhanced profile with derived fields
  const enhancedProfile = useMemo((): EnhancedUserProfile | null => {
    if (!profile) return null;

    // Compute display name priority: Sanity name > Supabase name > email
    const displayName = 
      sanityData?.name || 
      (profile.first_name && profile.last_name 
        ? `${profile.first_name} ${profile.last_name}`.trim()
        : profile.first_name || profile.last_name || profile.email || 'Unknown User'
      );

    // Compute display jersey (formatted jersey number)
    const displayJersey = sanityData?.jerseyNumber 
      ? `#${sanityData.jerseyNumber}` 
      : undefined;

    // Check if user has basketball data
    const hasBasketballData = !!sanityData;

    return {
      ...profile,
      sanityData: sanityData || undefined,
      displayName,
      displayJersey,
      hasBasketballData,
    };
  }, [profile, sanityData]);

  // Compute loading state - we're loading if profile is loading, or if we have a profile with sanity_player_id but sanity is still loading
  const isLoading = profileLoading || (profile?.sanity_player_id && sanityLoading);

  // Compute error state - prioritize profile error, then sanity error
  const error = profileError || sanityError;

  return {
    data: enhancedProfile,
    isLoading,
    error,
    // Individual loading states for more granular control
    profileLoading,
    sanityLoading,
    // Individual errors
    profileError,
    sanityError,
  };
};