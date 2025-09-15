import { useQuery } from "@tanstack/react-query";
import { sanityClient } from "../lib/sanity";
import { SanityPlayerData } from "../types";

const sanityPlayerQuery = (playerId: string) => `
  *[_type == "player" && _id == "${playerId}"][0] {
    _id,
    firstName,
    lastName,
    "name": coalesce(name, firstName + " " + lastName),
    position,
    jerseyNumber,
    personalInfo {
      dateOfBirth,
      gradYear,
      height,
      weight,
      hometown
    },
    seasonStats {
      gamesPlayed,
      points,
      rebounds,
      assists
    },
    photo {
      asset-> {
        _id,
        url
      }
    }
  }
`;

export const useSanityPlayer = (sanityPlayerId: string | null) => {
  return useQuery({
    queryKey: ["sanityPlayer", sanityPlayerId],
    queryFn: async (): Promise<SanityPlayerData | null> => {
      if (!sanityPlayerId) {
        return null;
      }

      try {
        const query = sanityPlayerQuery(sanityPlayerId);
        console.log("useSanityPlayer: Query:", query);
        
        const player = await sanityClient.fetch<SanityPlayerData | null>(query);
        console.log("useSanityPlayer: Player data:", player);
        
        return player;
      } catch (error) {
        console.error("useSanityPlayer: Error fetching player:", error);
        throw error;
      }
    },
    enabled: !!sanityPlayerId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};