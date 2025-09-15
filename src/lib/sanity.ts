import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: process.env.EXPO_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.EXPO_PUBLIC_SANITY_DATASET!,
  apiVersion: '2024-01-01',
  useCdn: true,
});

export const queries = {
  teamPlayers: (teamId: string, seasonId?: string) => {
    const seasonFilter = seasonId ? `&& season._ref == "${seasonId}"` : '';
    return `
      *[_type == "roster" && team._ref == "${teamId}" ${seasonFilter}] {
        _key,
        jerseyNumber,
        position,
        status,
        player-> {
          _id,
          firstName,
          lastName,
          email,
          phone,
          parentContacts[] {
            name,
            relationship,
            phone,
            email,
            isPrimary
          }
        }
      }
    `;
  },
  
  teamEvents: (teamId: string, startDate?: string, endDate?: string) => {
    const dateFilter = startDate && endDate 
      ? `&& dateTime >= "${startDate}" && dateTime <= "${endDate}"` 
      : '';
    return `
      *[_type == "event" && team._ref == "${teamId}" ${dateFilter}] | order(dateTime asc) {
        _id,
        title,
        type,
        dateTime,
        endDateTime,
        location-> {
          _id,
          name,
          address,
          coordinates
        },
        opponent,
        requiresRSVP,
        description,
        status
      }
    `;
  },
};