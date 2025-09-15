import { View, Text, StyleSheet } from 'react-native';
import { MockEvent } from '../data/mockEvents';
import { EventCard } from './EventCard';
import { RSVPResponse } from '../types';

interface WeekSectionProps {
  weekHeader: string;
  events: MockEvent[];
  todayEventId?: string;
  onRSVPPress: (eventId: string, currentRSVP: RSVPResponse | null) => void;
  onEventPress?: (event: MockEvent) => void;
}

export function WeekSection({ 
  weekHeader, 
  events, 
  todayEventId,
  onRSVPPress, 
  onEventPress 
}: WeekSectionProps) {
  if (events.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Week header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>{weekHeader}</Text>
      </View>

      {/* Events list */}
      <View style={styles.eventsList}>
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            isToday={event.id === todayEventId}
            onRSVPPress={onRSVPPress}
            onEventPress={onEventPress}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  header: {
    backgroundColor: '#333',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#f97316',
  },
  headerText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  eventsList: {
    // No additional styling needed - EventCard handles its own borders
  },
});