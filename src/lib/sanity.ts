import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: process.env.EXPO_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.EXPO_PUBLIC_SANITY_DATASET!,
  apiVersion: '2024-01-01',
  useCdn: true,
});

export const queries = {
  teamPlayers: (teamId: string, seasonId?: string) => {
    // Rosters are embedded in team documents, not separate documents
    if (seasonId) {
      return `
        *[_type == "team" && _id == "${teamId}"] {
          _id,
          name,
          rosters[season._ref == "${seasonId}"] {
            _key,
            season-> {
              _id,
              name,
              year
            },
            players[] {
              _key,
              jerseyNumber,
              position,
              status,
              player-> {
                _id,
                firstName,
                lastName,
                name,
                email,
                phone,
                personalInfo,
                parentContacts[] {
                  name,
                  relationship,
                  phone,
                  email,
                  isPrimary
                }
              }
            }
          }
        }[0]
      `;
    } else {
      return `
        *[_type == "team" && _id == "${teamId}"] {
          _id,
          name,
          rosters[] {
            _key,
            season-> {
              _id,
              name,
              year
            },
            players[] {
              _key,
              jerseyNumber,
              position,
              status,
              player-> {
                _id,
                firstName,
                lastName,
                name,
                email,
                phone,
                personalInfo,
                parentContacts[] {
                  name,
                  relationship,
                  phone,
                  email,
                  isPrimary
                }
              }
            }
          }
        }[0]
      `;
    }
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