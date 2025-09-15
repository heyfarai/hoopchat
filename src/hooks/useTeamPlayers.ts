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

interface TeamWithRoster {
  _id: string;
  name: string;
  rosters: Array<{
    _key: string;
    season: {
      _id: string;
      name: string;
      year: number;
    };
    players: RosterPlayer[];
  }>;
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
      console.log("useTeamPlayers: Query:", query);
      try {
        const teamWithRoster = await sanityClient.fetch<TeamWithRoster>(query);
        console.log("useTeamPlayers: Team with roster:", teamWithRoster);
        
        // Extract players from all rosters (or first roster if season-filtered)
        const allPlayers: SanityPlayer[] = [];
        
        if (teamWithRoster?.rosters) {
          for (const roster of teamWithRoster.rosters) {
            if (roster.players) {
              const rosterPlayers = roster.players.map((rosterPlayer) => ({
                ...rosterPlayer.player,
                jerseyNumber: rosterPlayer.jerseyNumber,
                position: rosterPlayer.position,
                status: rosterPlayer.status,
              }));
              allPlayers.push(...rosterPlayers);
            }
          }
        }

        console.log("useTeamPlayers: Transformed players:", allPlayers);
        return allPlayers;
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
