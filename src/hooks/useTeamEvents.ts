import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sanityClient, queries } from '../lib/sanity';
import { profileService, rsvpService } from '../lib/supabase-profiles';
import type { SanityEvent, EventRSVP, UserProfile } from '../types';

// Enhanced event type that combines Sanity data with RSVP info
export interface EnhancedEvent extends SanityEvent {
  userRSVP: RSVPResponse | null;
  attendees: EventAttendee[];
}

export interface EventAttendee {
  id: string;
  name: string;
  role: 'player' | 'coach' | 'staff' | 'guardian';
  jerseyNumber?: number;
  rsvp: RSVPResponse | null;
}

export type RSVPResponse = 'going' | 'maybe' | 'not_going';

// Hook to get team events with RSVP data
export function useTeamEvents(
  teamId: string, 
  startDate?: string, 
  endDate?: string
) {
  return useQuery({
    queryKey: ['teamEvents', teamId, startDate, endDate],
    queryFn: async (): Promise<EnhancedEvent[]> => {
      // Fetch events from Sanity
      const sanityEvents: SanityEvent[] = await sanityClient.fetch(
        queries.teamEvents(teamId, startDate, endDate)
      );

      if (!sanityEvents.length) {
        return [];
      }

      // Get current user's profile
      const currentUser = await profileService.getCurrentProfile();
      if (!currentUser) {
        // Return events without RSVP data if user not authenticated
        return sanityEvents.map(event => ({
          ...event,
          userRSVP: null,
          attendees: []
        }));
      }

      // Get team members
      const teamMembers = await profileService.getTeamMembers(teamId);

      // Get all event IDs
      const eventIds = sanityEvents.map(event => event._id);

      // Get current user's RSVPs for all events
      const userRSVPs = await rsvpService.getUserRSVPs(currentUser.id, eventIds);

      // Get all RSVPs for all events to build attendee lists
      const allRSVPsPromises = eventIds.map(eventId => 
        rsvpService.getEventRSVPs(eventId)
      );
      const allRSVPsArrays = await Promise.all(allRSVPsPromises);
      
      // Create lookup of RSVPs by event ID
      const rsvpsByEvent: Record<string, EventRSVP[]> = {};
      allRSVPsArrays.forEach((rsvps, index) => {
        rsvpsByEvent[eventIds[index]] = rsvps;
      });

      // Combine Sanity events with RSVP data
      const enhancedEvents: EnhancedEvent[] = sanityEvents.map(event => {
        const userRSVP = userRSVPs[event._id]?.response || null;
        const eventRSVPs = rsvpsByEvent[event._id] || [];

        // Build attendees list from team members and their RSVPs
        const attendees: EventAttendee[] = teamMembers.map(member => {
          const memberRSVP = eventRSVPs.find(rsvp => rsvp.user_id === member.id);
          return {
            id: member.id,
            name: getDisplayName(member),
            role: member.role,
            jerseyNumber: member.jersey_number || undefined,
            rsvp: memberRSVP?.response || null
          };
        });

        return {
          ...event,
          userRSVP,
          attendees
        };
      });

      return enhancedEvents;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook to get a specific event with RSVP data
export function useEvent(eventId: string) {
  return useQuery({
    queryKey: ['event', eventId],
    queryFn: async (): Promise<EnhancedEvent | null> => {
      // Fetch event from Sanity
      const sanityEvent: SanityEvent = await sanityClient.fetch(
        queries.eventById(eventId)
      );

      if (!sanityEvent) {
        return null;
      }

      // Get current user's profile
      const currentUser = await profileService.getCurrentProfile();
      if (!currentUser) {
        return {
          ...sanityEvent,
          userRSVP: null,
          attendees: []
        };
      }

      // Get team members
      const teamMembers = await profileService.getTeamMembers(sanityEvent.team._id);

      // Get user's RSVP for this event
      const userRSVP = await rsvpService.getUserEventRSVP(currentUser.id, eventId);

      // Get all RSVPs for this event
      const eventRSVPs = await rsvpService.getEventRSVPs(eventId);

      // Build attendees list
      const attendees: EventAttendee[] = teamMembers.map(member => {
        const memberRSVP = eventRSVPs.find(rsvp => rsvp.user_id === member.id);
        return {
          id: member.id,
          name: getDisplayName(member),
          role: member.role,
          jerseyNumber: member.jersey_number || undefined,
          rsvp: memberRSVP?.response || null
        };
      });

      return {
        ...sanityEvent,
        userRSVP: userRSVP?.response || null,
        attendees
      };
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to handle RSVP updates
export function useUpdateRSVP() {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: async ({ 
      eventId, 
      response 
    }: { 
      eventId: string; 
      response: RSVPResponse | null; 
    }) => {
      const currentUser = await profileService.getCurrentProfile();
      if (!currentUser) {
        throw new Error('User not authenticated');
      }

      if (response === null) {
        // Delete RSVP
        return await rsvpService.deleteRSVP(currentUser.id, eventId);
      } else {
        // Create or update RSVP
        return await rsvpService.upsertRSVP(currentUser.id, eventId, response);
      }
    },
    onSuccess: () => {
      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['teamEvents'] });
      queryClient.invalidateQueries({ queryKey: ['event'] });
    }
  });

  return {
    updateRSVP: mutateAsync,
    isUpdating: isPending
  };
}

// Helper function to get display name
function getDisplayName(profile: UserProfile): string {
  if (profile.first_name && profile.last_name) {
    return `${profile.first_name} ${profile.last_name}`;
  }
  if (profile.first_name) return profile.first_name;
  if (profile.email) return profile.email.split('@')[0];
  return 'Unknown User';
}

// Format event title based on type and data
export function getEventTitle(event: SanityEvent): string {
  if (event.type === 'game' && event.game) {
    const { homeTeam, awayTeam } = event.game;
    return `${homeTeam.name} vs ${awayTeam.name}`;
  }
  
  if (event.title) {
    return event.title;
  }
  
  // Fallback titles
  switch (event.type) {
    case 'practice':
      return 'Practice';
    case 'meeting':
      return 'Team Meeting';
    case 'tournament':
      return 'Tournament';
    default:
      return 'Team Event';
  }
}

// Format location address
export function getLocationAddress(event: SanityEvent): string {
  const { location } = event;
  if (!location.address) {
    return location.name;
  }

  const { street, city, state } = location.address;
  return `${street}, ${city}, ${state}`;
}

// Get event type icon
export function getEventTypeIcon(type: SanityEvent['type']): string {
  switch (type) {
    case 'game':
      return '🏀';
    case 'practice':
      return '🏃‍♂️';
    case 'meeting':
      return '👥';
    case 'tournament':
      return '🏆';
    default:
      return '📅';
  }
}