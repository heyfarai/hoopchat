import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import {
  EnhancedEvent,
  EventAttendee,
  getEventTitle,
  getLocationAddress,
  getEventTypeIcon,
} from "../hooks/useTeamEvents";
import { RSVPResponse } from "../types";
import { useNotifications } from "../hooks/useNotifications";

interface EventDetailModalProps {
  event: EnhancedEvent | null;
  isVisible: boolean;
  onClose: () => void;
  onRSVPPress: (eventId: string, currentRSVP: RSVPResponse | null) => void;
}

export function EventDetailModal({
  event,
  isVisible,
  onClose,
  onRSVPPress,
}: EventDetailModalProps) {
  const { scheduleEventReminder, hasPermission } = useNotifications();
  const [reminderSet, setReminderSet] = useState(false);
  
  if (!event) return null;
  
  const handleSetReminder = async (minutes: number) => {
    if (!hasPermission) {
      Alert.alert(
        "Notifications Required",
        "Please enable notifications to set reminders for events.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Settings", onPress: () => {
            // TODO: Open app settings
            console.log("Open settings");
          }},
        ]
      );
      return;
    }

    try {
      const eventDate = new Date(event.dateTime);
      const eventTitle = getEventTitle(event);
      
      await scheduleEventReminder(eventTitle, eventDate, minutes);
      setReminderSet(true);
      
      Alert.alert(
        "Reminder Set! ⏰",
        `You'll be notified ${minutes} minutes before ${eventTitle}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Error setting reminder:", error);
      Alert.alert("Error", "Failed to set reminder. Please try again.");
    }
  };

  const formatDateTime = (dateTime: string, endDateTime?: string) => {
    const start = new Date(dateTime);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    };

    let timeString = start.toLocaleDateString("en-US", options);

    if (endDateTime) {
      const end = new Date(endDateTime);
      const endTime = end.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      timeString += ` – ${endTime}`;
    }

    return timeString;
  };

  const eventIcon = getEventTypeIcon(event.type);

  const getRSVPCount = (rsvpStatus: RSVPResponse | null) => {
    return event.attendees.filter((attendee) => attendee.rsvp === rsvpStatus)
      .length;
  };

  const renderAttendeesSummary = () => {
    const going = getRSVPCount("going");
    const maybe = getRSVPCount("maybe");
    const notGoing = getRSVPCount("not_going");
    const noResponse = getRSVPCount(null);

    return (
      <View style={styles.attendeesSummary}>
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: "#28a745" }]} />
          <Text style={styles.summaryText}>{going} Going</Text>
        </View>
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: "#ffc107" }]} />
          <Text style={styles.summaryText}>{maybe} Maybe</Text>
        </View>
        <View style={styles.summaryItem}>
          <View style={[styles.summaryDot, { backgroundColor: "#dc3545" }]} />
          <Text style={styles.summaryText}>{notGoing} Not Going</Text>
        </View>
        {noResponse > 0 && (
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: "#666" }]} />
            <Text style={styles.summaryText}>{noResponse} No Response</Text>
          </View>
        )}
      </View>
    );
  };

  const AttendeeItem = ({ attendee }: { attendee: EventAttendee }) => {
    const getRSVPIcon = () => {
      switch (attendee.rsvp) {
        case "going":
          return "✓";
        case "maybe":
          return "?";
        case "not_going":
          return "✗";
        default:
          return "—";
      }
    };

    const getRSVPStyle = () => {
      switch (attendee.rsvp) {
        case "going":
          return [styles.attendeeRSVP, { backgroundColor: "#28a745" }];
        case "maybe":
          return [styles.attendeeRSVP, { backgroundColor: "#ffc107" }];
        case "not_going":
          return [styles.attendeeRSVP, { backgroundColor: "#dc3545" }];
        default:
          return [styles.attendeeRSVP, { backgroundColor: "#666" }];
      }
    };

    const getRoleIcon = () => {
      switch (attendee.role) {
        case "coach":
          return "🏆";
        case "staff":
          return "📋";
        case "guardian":
          return "👨‍👩‍👧‍👦";
        default:
          return attendee.jerseyNumber ? `#${attendee.jerseyNumber}` : "👤";
      }
    };

    return (
      <View style={styles.attendeeItem}>
        <View style={styles.attendeeInfo}>
          <View style={styles.attendeeRole}>
            <Text style={styles.attendeeRoleText}>{getRoleIcon()}</Text>
          </View>
          <View style={styles.attendeeDetails}>
            <Text style={styles.attendeeName}>{attendee.name}</Text>
            <Text style={styles.attendeeRoleLabel}>
              {attendee.role.charAt(0).toUpperCase() + attendee.role.slice(1)}
            </Text>
          </View>
        </View>
        <View style={getRSVPStyle()}>
          <Text style={styles.attendeeRSVPText}>{getRSVPIcon()}</Text>
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Event Details</Text>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Event Icon & Type */}
          <View style={styles.eventHeader}>
            <Text style={styles.eventIcon}>{eventIcon}</Text>
            <View style={styles.eventHeaderText}>
              <Text style={styles.eventTitle}>{getEventTitle(event)}</Text>
              <Text style={styles.eventType}>{event.type.toUpperCase()}</Text>
            </View>
          </View>

          {/* Date & Time */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📅 Date & Time</Text>
            <Text style={styles.sectionContent}>
              {formatDateTime(event.dateTime, event.endDateTime)}
            </Text>
          </View>

          {/* Location */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📍 Location</Text>
            <Text style={styles.locationName}>{event.location?.name}</Text>
            {event.location?.address && (
              <Text style={styles.locationAddress}>
                {getLocationAddress(event)}
              </Text>
            )}
          </View>

          {/* Opponent (for games) */}
          {event.opponent && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🆚 Opponent</Text>
              <Text style={styles.sectionContent}>{event.opponent}</Text>
            </View>
          )}

          {/* RSVP Section */}
          {event.requiresRSVP && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📝 RSVP Required</Text>
              <View style={styles.segmentedControl}>
                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    styles.segmentButtonLeft,
                    event.userRSVP === "going" && styles.segmentButtonSelected,
                  ]}
                  onPress={() =>
                    onRSVPPress(
                      event._id,
                      event.userRSVP === "going" ? null : "going"
                    )
                  }
                >
                  <Text
                    style={[
                      styles.segmentButtonText,
                      event.userRSVP === "going" &&
                        styles.segmentButtonTextSelected,
                    ]}
                  >
                    ✓ Going
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    styles.segmentButtonMiddle,
                    event.userRSVP === "maybe" && styles.segmentButtonSelected,
                  ]}
                  onPress={() =>
                    onRSVPPress(
                      event._id,
                      event.userRSVP === "maybe" ? null : "maybe"
                    )
                  }
                >
                  <Text
                    style={[
                      styles.segmentButtonText,
                      event.userRSVP === "maybe" &&
                        styles.segmentButtonTextSelected,
                    ]}
                  >
                    ? Maybe
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.segmentButton,
                    styles.segmentButtonRight,
                    event.userRSVP === "not_going" &&
                      styles.segmentButtonSelected,
                  ]}
                  onPress={() =>
                    onRSVPPress(
                      event._id,
                      event.userRSVP === "not_going" ? null : "not_going"
                    )
                  }
                >
                  <Text
                    style={[
                      styles.segmentButtonText,
                      event.userRSVP === "not_going" &&
                        styles.segmentButtonTextSelected,
                    ]}
                  >
                    ✗ Not Going
                  </Text>
                </TouchableOpacity>
              </View>
              {!event.userRSVP && (
                <Text style={styles.rsvpHint}>
                  Please select your attendance status
                </Text>
              )}
            </View>
          )}

          {/* Event Reminder Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Set Reminder ⏰</Text>
            <Text style={styles.sectionDescription}>
              Get notified before the event starts
            </Text>
            <View style={styles.reminderButtons}>
              {[15, 30, 60].map((minutes) => (
                <TouchableOpacity
                  key={minutes}
                  style={[styles.reminderButton, reminderSet && styles.reminderButtonDisabled]}
                  onPress={() => handleSetReminder(minutes)}
                  disabled={reminderSet}
                >
                  <Text style={[styles.reminderButtonText, reminderSet && styles.reminderButtonTextDisabled]}>
                    {minutes} min
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {reminderSet && (
              <Text style={styles.reminderSetText}>✅ Reminder set!</Text>
            )}
          </View>

          {/* Attendees Section */}
          {event.attendees && event.attendees.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                👥 Attendees ({event.attendees.length})
              </Text>
              {renderAttendeesSummary()}
              <View style={styles.attendeesList}>
                {event.attendees.map((attendee) => (
                  <AttendeeItem
                    key={attendee.id}
                    attendee={attendee}
                  />
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 60, // Account for status bar
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "white",
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#333",
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  eventHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 24,
  },
  eventIcon: {
    fontSize: 48,
    marginRight: 16,
  },
  eventHeaderText: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "white",
    marginBottom: 4,
  },
  eventType: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f97316",
    letterSpacing: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 16,
    color: "#ccc",
    lineHeight: 24,
  },
  locationName: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: "#999",
    lineHeight: 20,
  },
  segmentedControl: {
    flexDirection: "row",
    backgroundColor: "#333",
    borderRadius: 12,
    padding: 2,
    marginBottom: 12,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentButtonLeft: {
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  segmentButtonMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "#444",
  },
  segmentButtonRight: {
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  segmentButtonSelected: {
    backgroundColor: "#f97316",
  },
  segmentButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ccc",
  },
  segmentButtonTextSelected: {
    color: "white",
  },
  rsvpHint: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    fontStyle: "italic",
  },
  attendeesSummary: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  summaryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  summaryText: {
    fontSize: 14,
    color: "#ccc",
    fontWeight: "500",
  },
  attendeesList: {
    gap: 8,
  },
  attendeeItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#2a2a2a",
    padding: 12,
    borderRadius: 8,
  },
  attendeeInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  attendeeRole: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#444",
    alignItems: "center",
    justifyContent: "center",
  },
  attendeeRoleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  attendeeDetails: {
    flex: 1,
  },
  attendeeName: {
    fontSize: 15,
    fontWeight: "600",
    color: "white",
    marginBottom: 2,
  },
  attendeeRoleLabel: {
    fontSize: 12,
    color: "#999",
    textTransform: "capitalize",
  },
  attendeeRSVP: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  attendeeRSVPText: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
  },
  reminderButtons: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  reminderButton: {
    backgroundColor: "#f97316",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: "center",
  },
  reminderButtonDisabled: {
    backgroundColor: "#444",
  },
  reminderButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  reminderButtonTextDisabled: {
    color: "#999",
  },
  reminderSetText: {
    fontSize: 14,
    color: "#4ade80",
    fontWeight: "500",
    textAlign: "center",
  },
});
