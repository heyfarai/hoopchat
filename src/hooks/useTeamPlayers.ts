import { useQuery } from "@tanstack/react-query";
import { sanityClient, queries } from "../lib/sanity";
import { SanityPlayer } from "../types";

interface RosterPlayer {
  _key: string;
  jerseyNumber: number;
  position: string;
  status: string;
  player: SanityPlayer;
}

export const useTeamPlayers = (teamId: string, seasonId?: string) => {
  // Use active season from environment if not provided
  const activeSeasonId = seasonId || process.env.EXPO_PUBLIC_ACTIVE_SEASON_ID;

  return useQuery({
    queryKey: ["teamPlayers", teamId, activeSeasonId],
    queryFn: async (): Promise<SanityPlayer[]> => {
      if (!teamId) {
        return [];
      }

      const query = queries.teamPlayers(teamId, activeSeasonId);

      try {
        const rosterPlayers = await sanityClient.fetch<RosterPlayer[]>(query);

        // Transform roster players to match SanityPlayer interface
        const players =
          rosterPlayers?.map((rosterPlayer) => ({
            ...rosterPlayer.player,
            jerseyNumber: rosterPlayer.jerseyNumber,
            position: rosterPlayer.position,
          })) || [];

        return players;
      } catch (error) {
        console.error("useTeamPlayers: Error fetching players:", error);
        throw error;
      }
    },
    enabled: !!teamId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};
