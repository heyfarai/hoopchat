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
        type,
        title,
        game-> {
          _id,
          homeTeam-> { _id, name, shortName },
          awayTeam-> { _id, name, shortName },
          gameDate,
          gameTime,
          status
        },
        dateTime,
        endDateTime,
        arrivalTime,
        location-> {
          _id,
          name,
          address {
            street,
            city,
            state,
            postalCode,
            country
          },
          type,
          timezone,
          capacity
        },
        opponent,
        requiresRSVP,
        rsvpDeadline,
        description,
        instructions,
        status,
        season-> {
          _id,
          name,
          startDate,
          endDate
        },
        team-> {
          _id,
          name,
          shortName,
          colors
        }
      }
    `;
  },

  // Get specific event by ID
  eventById: (eventId: string) => `
    *[_type == "event" && _id == "${eventId}"][0] {
      _id,
      type,
      title,
      game-> {
        _id,
        homeTeam-> { _id, name, shortName },
        awayTeam-> { _id, name, shortName },
        gameDate,
        gameTime,
        status
      },
      dateTime,
      endDateTime,
      arrivalTime,
      location-> {
        _id,
        name,
        address {
          street,
          city,
          state,
          postalCode,
          country
        },
        type,
        timezone,
        capacity
      },
      opponent,
      requiresRSVP,
      rsvpDeadline,
      description,
      instructions,
      status,
      season-> {
        _id,
        name,
        startDate,
        endDate
      },
      team-> {
        _id,
        name,
        shortName,
        colors
      }
    }
  `,

  // Get all teams
  allTeams: () => `
    *[_type == "team"] | order(name asc) {
      _id,
      name,
      shortName,
      colors,
      location {
        city,
        region,
        homeVenue-> {
          _id,
          name
        }
      },
      status
    }
  `,

  // Get team by ID with full details
  teamById: (teamId: string) => `
    *[_type == "team" && _id == "${teamId}"][0] {
      _id,
      name,
      shortName,
      logo,
      colors,
      location {
        city,
        region,
        homeVenue-> {
          _id,
          name,
          address
        }
      },
      headCoach,
      staff[] {
        name,
        role,
        email,
        phone
      },
      status,
      rosters[] {
        _key,
        season-> {
          _id,
          name,
          year,
          startDate,
          endDate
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
            personalInfo {
              dateOfBirth,
              gradYear,
              height,
              weight,
              hometown,
              position
            },
            photo {
              asset-> {
                _id,
                url
              }
            }
          }
        },
        seasonStats {
          wins,
          losses,
          ties,
          pointsFor,
          pointsAgainst
        }
      }
    }
  `,
};