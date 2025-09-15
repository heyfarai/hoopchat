import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MockEvent } from '../data/mockEvents';
import { RSVPResponse } from '../types';

interface EventCardProps {
  event: MockEvent;
  isToday?: boolean;
  onRSVPPress: (eventId: string, currentRSVP: RSVPResponse | null) => void;
  onEventPress?: (event: MockEvent) => void;
}

export function EventCard({ event, isToday = false, onRSVPPress, onEventPress }: EventCardProps) {
  const eventDate = new Date(event.dateTime);
  const dayNumber = eventDate.getDate();
  const dayName = eventDate.toLocaleDateString('en-US', { weekday: 'short' });
  const time = eventDate.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: false 
  });
  
  // Format end time if available
  const endTime = event.endDateTime 
    ? new Date(event.endDateTime).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: false 
      })
    : null;

  const timeDisplay = endTime ? `${time} – ${endTime}` : time;

  // Event title with opponent for games
  const eventTitle = event.type === 'game' && event.opponent 
    ? `${event.title} vs ${event.opponent}`
    : event.title;

  // RSVP indicator
  const getRSVPStyle = () => {
    switch (event.userRSVP) {
      case 'going':
        return [styles.rsvpStatus, styles.rsvpConfirmed];
      case 'not_going':
        return [styles.rsvpStatus, styles.rsvpDeclined];
      case 'maybe':
        return [styles.rsvpStatus, styles.rsvpMaybe];
      default:
        return [styles.rsvpStatus, styles.rsvpPending];
    }
  };

  const getRSVPText = () => {
    switch (event.userRSVP) {
      case 'going':
        return '✓';
      case 'not_going':
        return '✗';
      case 'maybe':
        return '?';
      default:
        return '?';
    }
  };

  return (
    <TouchableOpacity 
      onPress={() => onEventPress?.(event)}
      style={[
        styles.container,
        isToday && styles.todayContainer
      ]}
      activeOpacity={0.7}
    >
      {/* Today badge */}
      {isToday && (
        <View style={styles.todayBadge}>
          <Text style={styles.todayBadgeText}>Today ↑</Text>
        </View>
      )}

      {/* Date box */}
      <View style={[
        styles.dateBox,
        isToday && styles.todayDateBox
      ]}>
        <Text style={[
          styles.dateNumber,
          isToday && styles.todayDateText
        ]}>
          {dayNumber}
        </Text>
        <Text style={[
          styles.dateDay,
          isToday && styles.todayDateText
        ]}>
          {dayName}
        </Text>
      </View>

      {/* Event details */}
      <View style={styles.eventDetails}>
        <Text style={[
          styles.eventTime,
          isToday && styles.todayEventTime
        ]}>
          {timeDisplay}
        </Text>
        <Text style={[
          styles.eventTitle,
          isToday && styles.todayEventTitle
        ]}>
          {eventTitle}
        </Text>
        <Text style={[
          styles.eventLocation,
          isToday && styles.todayEventLocation
        ]}>
          {event.location.name}
        </Text>
      </View>

      {/* RSVP status */}
      {event.requiresRSVP && (
        <TouchableOpacity
          onPress={() => onRSVPPress(event.id, event.userRSVP)}
          style={getRSVPStyle()}
        >
          <Text style={styles.rsvpText}>
            {getRSVPText()}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2a2a2a',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  todayContainer: {
    backgroundColor: '#f97316',
  },
  todayBadge: {
    position: 'absolute',
    top: 8,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  todayBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  dateBox: {
    backgroundColor: '#444',
    borderRadius: 12,
    padding: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  todayDateBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dateNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    lineHeight: 24,
  },
  dateDay: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  todayDateText: {
    color: 'white',
  },
  eventDetails: {
    flex: 1,
    gap: 2,
  },
  eventTime: {
    color: '#4a9eff',
    fontSize: 16,
    fontWeight: '600',
  },
  todayEventTime: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  eventTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  todayEventTitle: {
    color: 'white',
  },
  eventLocation: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    lineHeight: 18,
  },
  todayEventLocation: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  rsvpStatus: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  rsvpConfirmed: {
    backgroundColor: '#28a745',
    borderStyle: 'solid',
    borderColor: '#28a745',
  },
  rsvpDeclined: {
    backgroundColor: '#dc3545',
    borderStyle: 'solid',
    borderColor: '#dc3545',
  },
  rsvpMaybe: {
    backgroundColor: '#ffc107',
    borderStyle: 'solid',
    borderColor: '#ffc107',
  },
  rsvpPending: {
    backgroundColor: 'transparent',
  },
  rsvpText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});