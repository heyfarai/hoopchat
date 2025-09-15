import { RSVPResponse } from '../types';

export interface EventAttendee {
  id: string;
  name: string;
  role: 'player' | 'coach' | 'staff' | 'guardian';
  jerseyNumber?: number;
  rsvp: RSVPResponse | null;
}

export interface MockEvent {
  id: string;
  title: string;
  type: 'practice' | 'game' | 'meeting' | 'tournament';
  dateTime: string; // ISO string
  endDateTime?: string;
  location: {
    name: string;
    address?: string;
  };
  opponent?: string; // For games
  userRSVP: RSVPResponse | null;
  requiresRSVP: boolean;
  attendees: EventAttendee[];
}

// Mock attendee data for reuse
const mockAttendees: EventAttendee[] = [
  { id: 'att-1', name: 'Marcus Johnson', role: 'player', jerseyNumber: 23, rsvp: 'going' },
  { id: 'att-2', name: 'Tyler Chen', role: 'player', jerseyNumber: 7, rsvp: 'going' },
  { id: 'att-3', name: 'Alex Rodriguez', role: 'player', jerseyNumber: 15, rsvp: 'maybe' },
  { id: 'att-4', name: 'Jordan Smith', role: 'player', jerseyNumber: 8, rsvp: 'going' },
  { id: 'att-5', name: 'Devon Williams', role: 'player', jerseyNumber: 12, rsvp: 'not_going' },
  { id: 'att-6', name: 'Coach Mike Thompson', role: 'coach', rsvp: 'going' },
  { id: 'att-7', name: 'Assistant Coach Sarah Lee', role: 'coach', rsvp: 'going' },
  { id: 'att-8', name: 'Team Manager Lisa Brown', role: 'staff', rsvp: 'going' },
  { id: 'att-9', name: 'Ethan Davis', role: 'player', jerseyNumber: 3, rsvp: 'going' },
  { id: 'att-10', name: 'Cameron Wilson', role: 'player', jerseyNumber: 21, rsvp: null },
  { id: 'att-11', name: 'Jayden Garcia', role: 'player', jerseyNumber: 11, rsvp: 'maybe' },
  { id: 'att-12', name: 'Ryan Martinez', role: 'player', jerseyNumber: 5, rsvp: 'going' },
];

export const mockEvents: MockEvent[] = [
  // Past events (Sep 9-15, 2025 week)
  {
    id: 'event-1',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-09-10T18:00:00.000Z', // Tuesday
    endDateTime: '2025-09-10T20:00:00.000Z',
    location: {
      name: 'Sir Wilfrid Laurier Secondary School',
      address: '1515 Tenth Line, Ottawa, ON'
    },
    userRSVP: 'going',
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 10) // First 10 attendees
  },
  {
    id: 'event-2',
    title: 'Game vs Lightning',
    type: 'game',
    dateTime: '2025-09-13T19:30:00.000Z', // Friday
    endDateTime: '2025-09-13T21:30:00.000Z',
    location: {
      name: 'Westside Community Center',
      address: '1274 Richmond Rd, Ottawa, ON'
    },
    opponent: 'Lightning',
    userRSVP: 'going',
    requiresRSVP: true,
    attendees: mockAttendees // All attendees for important game
  },

  // This week (Sep 16-22, 2025)
  {
    id: 'event-3',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-09-17T18:00:00.000Z', // Wednesday
    endDateTime: '2025-09-17T20:00:00.000Z',
    location: {
      name: 'Sir Wilfrid Laurier Secondary School',
      address: '1515 Tenth Line, Ottawa, ON'
    },
    userRSVP: 'going',
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 9) // 9 attendees
  },
  {
    id: 'event-4',
    title: 'Game vs Warriors',
    type: 'game',
    dateTime: '2025-09-18T19:30:00.000Z', // Thursday - Today in your timeline
    endDateTime: '2025-09-18T21:30:00.000Z',
    location: {
      name: 'Westside Community Center',
      address: '1274 Richmond Rd, Ottawa, ON'
    },
    opponent: 'Warriors',
    userRSVP: null,
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 11) // 11 attendees
  },
  {
    id: 'event-5',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-09-20T19:30:00.000Z', // Saturday
    endDateTime: '2025-09-20T21:30:00.000Z',
    location: {
      name: 'Tomlinson Family Foundation Clubhouse',
      address: '440 Coventry Rd, Ottawa, ON'
    },
    userRSVP: null,
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 8) // 8 attendees
  },

  // Next week (Sep 23-29, 2025)
  {
    id: 'event-6',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-09-21T14:30:00.000Z',
    endDateTime: '2025-09-21T16:30:00.000Z',
    location: {
      name: 'Taggart Parkes Family Clubhouse',
      address: '3501 Fallowfield Rd, Ottawa, ON'
    },
    userRSVP: null,
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 7) // 7 attendees
  },
  {
    id: 'event-7',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-09-24T18:00:00.000Z',
    endDateTime: '2025-09-24T20:00:00.000Z',
    location: {
      name: 'Sir Wilfrid Laurier Secondary School',
      address: '1515 Tenth Line, Ottawa, ON'
    },
    userRSVP: null,
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 10) // 10 attendees
  },
  {
    id: 'event-8',
    title: 'Game vs Rockets',
    type: 'game',
    dateTime: '2025-09-27T19:30:00.000Z',
    endDateTime: '2025-09-27T21:30:00.000Z',
    location: {
      name: 'Tomlinson Family Foundation Clubhouse',
      address: '440 Coventry Rd, Ottawa, ON'
    },
    opponent: 'Rockets',
    userRSVP: 'not_going',
    requiresRSVP: true,
    attendees: mockAttendees // All attendees for game
  },

  // Following week (Sep 30 - Oct 6, 2025)
  {
    id: 'event-9',
    title: 'Practice',
    type: 'practice',
    dateTime: '2025-10-01T19:00:00.000Z',
    endDateTime: '2025-10-01T21:00:00.000Z',
    location: {
      name: 'Westside Community Center',
      address: '1274 Richmond Rd, Ottawa, ON'
    },
    userRSVP: null,
    requiresRSVP: true,
    attendees: mockAttendees.slice(0, 9) // 9 attendees
  },
  {
    id: 'event-10',
    title: 'Team Meeting',
    type: 'meeting',
    dateTime: '2025-10-03T18:00:00.000Z',
    endDateTime: '2025-10-03T19:00:00.000Z',
    location: {
      name: 'Westside Community Center',
      address: '1274 Richmond Rd, Ottawa, ON'
    },
    userRSVP: 'maybe',
    requiresRSVP: true,
    attendees: mockAttendees.slice(5, 12) // 7 attendees (coaches + some players)
  }
];

// Helper function to update RSVP (for mock behavior)
export const updateMockRSVP = (eventId: string, response: RSVPResponse | null): MockEvent[] => {
  return mockEvents.map(event => 
    event.id === eventId 
      ? { ...event, userRSVP: response }
      : event
  );
};