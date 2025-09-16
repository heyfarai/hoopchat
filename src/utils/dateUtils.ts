import { EnhancedEvent } from '../hooks/useTeamEvents';

// Get the start of the week (Monday) for a given date
export function getStartOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
  d.setDate(diff);
  // Reset time to midnight to ensure consistent week keys
  d.setHours(0, 0, 0, 0);
  return d;
}

// Get the end of the week (Sunday) for a given date
export function getEndOfWeek(date: Date): Date {
  const startOfWeek = getStartOfWeek(date);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  return endOfWeek;
}

// Format week header like "September 16-22, 2025"
export function formatWeekHeader(startOfWeek: Date): string {
  const endOfWeek = getEndOfWeek(startOfWeek);
  
  const startMonth = startOfWeek.toLocaleDateString('en-US', { month: 'long' });
  const endMonth = endOfWeek.toLocaleDateString('en-US', { month: 'long' });
  const startDay = startOfWeek.getDate();
  const endDay = endOfWeek.getDate();
  const year = startOfWeek.getFullYear();
  
  // If same month: "September 16-22, 2025"
  if (startMonth === endMonth) {
    return `${startMonth} ${startDay}-${endDay}, ${year}`;
  }
  
  // Different months: "September 30 - October 6, 2025"
  return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
}

// Check if a date is today
export function isToday(date: Date): boolean {
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

// Get today's event ID from a list of events
export function getTodayEventId(events: EnhancedEvent[]): string | undefined {
  const todayEvent = events.find(event => isToday(new Date(event.dateTime)));
  return todayEvent?._id;
}

// Group events by week
export interface WeekGroup {
  weekHeader: string;
  events: EnhancedEvent[];
  startOfWeek: Date;
}

export function groupEventsByWeek(events: EnhancedEvent[]): WeekGroup[] {
  // Sort events by date first
  const sortedEvents = [...events].sort((a, b) => 
    new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
  );

  const weekGroups = new Map<string, WeekGroup>();

  sortedEvents.forEach(event => {
    const eventDate = new Date(event.dateTime);
    const startOfWeek = getStartOfWeek(eventDate);
    const weekKey = startOfWeek.toDateString(); // Use date string instead of ISO for consistent keys

    if (!weekGroups.has(weekKey)) {
      const weekHeader = formatWeekHeader(startOfWeek);
      weekGroups.set(weekKey, {
        weekHeader,
        events: [],
        startOfWeek,
      });
    }

    weekGroups.get(weekKey)!.events.push(event);
  });

  // Convert to array and sort by week start date
  const weekGroupsArray = Array.from(weekGroups.values()).sort((a, b) => 
    a.startOfWeek.getTime() - b.startOfWeek.getTime()
  );

  // Sort events within each week by date (oldest first)
  weekGroupsArray.forEach(weekGroup => {
    weekGroup.events.sort((a, b) => 
      new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime()
    );
  });

  return weekGroupsArray;
}

// Find the index of the week that contains today
export function findTodayWeekIndex(weekGroups: WeekGroup[]): number {
  const today = new Date();
  
  for (let i = 0; i < weekGroups.length; i++) {
    const week = weekGroups[i];
    const startOfWeek = week.startOfWeek;
    const endOfWeek = getEndOfWeek(startOfWeek);
    
    if (today >= startOfWeek && today <= endOfWeek) {
      return i;
    }
  }
  
  // If today is not found in any week, return the first week with future events
  const todayTime = today.getTime();
  for (let i = 0; i < weekGroups.length; i++) {
    const hasUpcomingEvents = weekGroups[i].events.some(event => 
      new Date(event.dateTime).getTime() >= todayTime
    );
    if (hasUpcomingEvents) {
      return i;
    }
  }
  
  return 0; // Default to first week
}

// Find the next upcoming event (today or future)
export function findNextUpcomingEvent(weekGroups: WeekGroup[]): { weekIndex: number; eventIndex: number } | null {
  const now = new Date();
  
  for (let weekIndex = 0; weekIndex < weekGroups.length; weekIndex++) {
    const week = weekGroups[weekIndex];
    
    for (let eventIndex = 0; eventIndex < week.events.length; eventIndex++) {
      const event = week.events[eventIndex];
      const eventDate = new Date(event.dateTime);
      
      // Check if this event is today or in the future
      if (eventDate >= now || isToday(eventDate)) {
        return { weekIndex, eventIndex };
      }
    }
  }
  
  return null; // No upcoming events found
}