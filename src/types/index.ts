// Sanity types
export interface SanityPlayer {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  position?: string;
  jerseyNumber?: number;
  parentContacts?: ParentContact[];
}

export interface ParentContact {
  name: string;
  relationship?: 'mother' | 'father' | 'guardian' | 'emergency_contact';
  phone: string;
  email?: string;
  isPrimary?: boolean;
}

export interface SanityTeam {
  _id: string;
  name: string;
  shortName?: string;
  colors?: {
    primary?: string;
    secondary?: string;
  };
}

export interface SanityEvent {
  _id: string;
  title: string;
  type: 'game' | 'practice' | 'meeting' | 'tournament';
  dateTime: string;
  endDateTime?: string;
  team: SanityTeam;
  location?: SanityLocation;
  opponent?: string;
  requiresRSVP: boolean;
  description?: string;
  status: 'scheduled' | 'cancelled' | 'completed';
}

export interface SanityLocation {
  _id: string;
  name: string;
  address?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}