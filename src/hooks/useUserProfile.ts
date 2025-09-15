import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import {
  UserProfile,
  UserProfileWithRelationships,
  GuardianRelationship,
  TeamMembership,
} from "../types";

// Basic profile hook
export const useUserProfile = (userId?: string) => {
  return useQuery({
    queryKey: ["userProfile", userId],
    queryFn: async (): Promise<UserProfile | null> => {
      if (!userId) {
        return null;
      }

      try {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (profileError) {
          console.error(
            "useUserProfile: Error fetching user profile:",
            profileError
          );
          throw profileError;
        }

        return profile;
      } catch (error) {
        console.error("useUserProfile: Error fetching user:", error);
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

// Comprehensive profile hook with relationships
export const useUserProfileWithRelationships = (userId?: string) => {
  return useQuery({
    queryKey: ["userProfileWithRelationships", userId],
    queryFn: async (): Promise<UserProfileWithRelationships | null> => {
      if (!userId) {
        return null;
      }

      try {
        console.log(
          "useUserProfileWithRelationships: Fetching comprehensive profile for user ID:",
          userId
        );

        // Get base profile
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (profileError) {
          console.error(
            "useUserProfileWithRelationships: Error fetching user profile:",
            profileError
          );
          throw profileError;
        }

        // Get guardian relationships where user is the guardian
        const { data: guardianRelationships, error: guardianError } =
          await supabase
            .from("guardian_relationships")
            .select(
              `
            *,
            player:profiles!guardian_relationships_player_id_fkey(*)
          `
            )
            .eq("guardian_id", userId);

        if (guardianError) {
          console.error(
            "useUserProfileWithRelationships: Error fetching guardian relationships:",
            guardianError
          );
        }

        // Get player relationships where user is the player
        const { data: playerRelationships, error: playerError } = await supabase
          .from("guardian_relationships")
          .select(
            `
            *,
            guardian:profiles!guardian_relationships_guardian_id_fkey(*)
          `
          )
          .eq("player_id", userId);

        if (playerError) {
          console.error(
            "useUserProfileWithRelationships: Error fetching player relationships:",
            playerError
          );
        }

        // Get team memberships
        const { data: teamMemberships, error: membershipError } = await supabase
          .from("team_memberships")
          .select("*")
          .eq("user_id", userId)
          .eq("is_active", true);

        if (membershipError) {
          console.error(
            "useUserProfileWithRelationships: Error fetching team memberships:",
            membershipError
          );
        }

        const result: UserProfileWithRelationships = {
          ...profile,
          guardian_relationships: guardianRelationships || [],
          player_relationships: playerRelationships || [],
          team_memberships: teamMemberships || [],
        };

        console.log(
          "useUserProfileWithRelationships: Comprehensive profile data:",
          result
        );
        return result;
      } catch (error) {
        console.error(
          "useUserProfileWithRelationships: Error fetching user:",
          error
        );
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

// Hook to get guardian relationships for a player
export const usePlayerGuardians = (playerId?: string) => {
  return useQuery({
    queryKey: ["playerGuardians", playerId],
    queryFn: async (): Promise<GuardianRelationship[]> => {
      if (!playerId) {
        return [];
      }

      const { data, error } = await supabase
        .from("guardian_relationships")
        .select(
          `
          *,
          guardian:profiles!guardian_relationships_guardian_id_fkey(*)
        `
        )
        .eq("player_id", playerId)
        .order("is_primary", { ascending: false })
        .order("created_at", { ascending: true });

      if (error) {
        console.error("usePlayerGuardians: Error fetching guardians:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!playerId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Hook to get players for a guardian
export const useGuardianPlayers = (guardianId?: string) => {
  return useQuery({
    queryKey: ["guardianPlayers", guardianId],
    queryFn: async (): Promise<GuardianRelationship[]> => {
      if (!guardianId) {
        return [];
      }

      const { data, error } = await supabase
        .from("guardian_relationships")
        .select(
          `
          *,
          player:profiles!guardian_relationships_player_id_fkey(*)
        `
        )
        .eq("guardian_id", guardianId)
        .order("is_primary", { ascending: false })
        .order("created_at", { ascending: true });

      if (error) {
        console.error("useGuardianPlayers: Error fetching players:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!guardianId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};

// Hook to get team members
export const useTeamMembers = (teamId?: string) => {
  return useQuery({
    queryKey: ["teamMembers", teamId],
    queryFn: async (): Promise<TeamMembership[]> => {
      if (!teamId) {
        return [];
      }

      const { data, error } = await supabase
        .from("team_memberships")
        .select(
          `
          *,
          user:profiles(*)
        `
        )
        .eq("team_id", teamId)
        .eq("is_active", true)
        .order("role")
        .order("joined_at");

      if (error) {
        console.error("useTeamMembers: Error fetching team members:", error);
        throw error;
      }

      return data || [];
    },
    enabled: !!teamId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
};
