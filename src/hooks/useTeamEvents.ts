import { useQuery } from "@tanstack/react-query";
import { sanityClient, queries } from "../lib/sanity";
import { SanityEvent } from "../types";

export const useTeamEvents = (teamId: string, startDate?: string, endDate?: string) => {
  return useQuery({
    queryKey: ["teamEvents", teamId, startDate, endDate],
    queryFn: async (): Promise<SanityEvent[]> => {
      if (!teamId) {
        return [];
      }

      const query = queries.teamEvents(teamId, startDate, endDate);
      try {
        const events = await sanityClient.fetch<SanityEvent[]>(query);
        return events || [];
      } catch (error) {
        console.error("useTeamEvents: Error fetching events:", error);
        throw error;
      }
    },
    enabled: !!teamId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
};