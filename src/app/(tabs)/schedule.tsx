import { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from "react-native";
import { EventCard } from "../../components/EventCard";
import { EventDetailModal } from "../../components/EventDetailModal";
import {
  useTeamEvents,
  useUpdateRSVP,
  getEventTitle,
  getLocationAddress,
  getEventTypeIcon,
  type EnhancedEvent,
  type RSVPResponse,
} from "../../hooks/useTeamEvents";
import {
  groupEventsByWeek,
  getTodayEventId,
  findNextUpcomingEvent,
} from "../../utils/dateUtils";

export default function ScheduleTab() {
  // TODO: Get actual team ID from user's team membership
  const TEAM_ID = "Ayz0qkvWb6walzY5rYhO0r"; // Precision Heat team for testing

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EnhancedEvent | null>(
    null
  );
  const [modalVisible, setModalVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Fetch team events
  const { data: events = [], isLoading, error } = useTeamEvents(TEAM_ID);
  const { updateRSVP, isUpdating } = useUpdateRSVP();

  // Process events into week groups
  const filteredEvents = events.filter((event) => {
    if (searchQuery === "") return true;

    const searchLower = searchQuery.toLowerCase();
    const eventTitle = getEventTitle(event).toLowerCase();
    const locationName = event.location?.name?.toLowerCase() || "";
    const opponent = event.opponent?.toLowerCase() || "";

    return (
      eventTitle.includes(searchLower) ||
      locationName.includes(searchLower) ||
      opponent.includes(searchLower)
    );
  });

  const weekGroups = groupEventsByWeek(filteredEvents);
  const todayEventId = getTodayEventId(events);
  const nextUpcomingEvent = findNextUpcomingEvent(weekGroups);

  // Create flat list data structure
  type FlatListItem =
    | { type: "header"; weekHeader: string; weekIndex: number }
    | {
        type: "event";
        event: EnhancedEvent;
        weekIndex: number;
        eventIndex: number;
      };

  const flatListData: FlatListItem[] = [];
  weekGroups.forEach((weekGroup, weekIndex) => {
    // Add week header
    flatListData.push({
      type: "header",
      weekHeader: weekGroup.weekHeader,
      weekIndex,
    });

    // Add events for this week
    weekGroup.events.forEach((event, eventIndex) => {
      flatListData.push({
        type: "event",
        event,
        weekIndex,
        eventIndex,
      });
    });
  });

  // Find the flat list index of the next upcoming event
  const getUpcomingEventFlatIndex = (): number => {
    if (!nextUpcomingEvent) return 0;

    let flatIndex = 0;
    for (
      let weekIndex = 0;
      weekIndex <= nextUpcomingEvent.weekIndex;
      weekIndex++
    ) {
      // Add 1 for week header
      flatIndex += 1;

      if (weekIndex === nextUpcomingEvent.weekIndex) {
        // Add the event index within this week
        flatIndex += nextUpcomingEvent.eventIndex;
        break;
      } else {
        // Add all events in this week
        flatIndex += weekGroups[weekIndex].events.length;
      }
    }
    return flatIndex;
  };

  // Auto-scroll to next upcoming event on mount
  useEffect(() => {
    if (flatListData.length > 0 && nextUpcomingEvent) {
      setTimeout(() => {
        const targetIndex = getUpcomingEventFlatIndex();
        flatListRef.current?.scrollToIndex({
          index: targetIndex,
          animated: true,
          viewPosition: 0, // Snap to top of viewable area
        });
      }, 500); // Delay to ensure FlatList is rendered
    }
  }, []);

  // Handle RSVP updates
  const handleRSVPPress = async (
    eventId: string,
    currentRSVP: RSVPResponse | null
  ) => {
    try {
      await updateRSVP({ eventId, response: currentRSVP });

      // Show feedback
      const responseText = currentRSVP
        ? currentRSVP.replace("_", " ")
        : "no response";
      console.log(`RSVP updated to: ${responseText}`);
    } catch (error) {
      console.error("Failed to update RSVP:", error);
      // In production, show user-friendly error message
    }
  };

  // Handle event press to show modal
  const handleEventPress = (event: EnhancedEvent) => {
    setSelectedEvent(event);
    setModalVisible(true);
  };

  // Handle modal close
  const handleModalClose = () => {
    setModalVisible(false);
    setSelectedEvent(null);
  };

  // Scroll to next upcoming event
  const scrollToToday = () => {
    if (flatListData.length > 0 && nextUpcomingEvent) {
      const targetIndex = getUpcomingEventFlatIndex();
      flatListRef.current?.scrollToIndex({
        index: targetIndex,
        animated: true,
        viewPosition: 0, // Snap to top of viewable area
      });
    }
  };

  // Render week header component
  const WeekHeader = ({ weekHeader }: { weekHeader: string }) => (
    <View style={styles.weekHeader}>
      <Text style={styles.weekHeaderText}>{weekHeader}</Text>
    </View>
  );

  // Render individual flat list items
  const renderFlatListItem = ({ item }: { item: FlatListItem }) => {
    if (item.type === "header") {
      return <WeekHeader weekHeader={item.weekHeader} />;
    } else {
      return (
        <EventCard
          event={item.event}
          isToday={item.event._id === todayEventId}
          onRSVPPress={handleRSVPPress}
          onEventPress={handleEventPress}
        />
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#f97316"
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.teamLogo}>
              <Text style={styles.logoText}>🏀</Text>
            </View>
            <Text style={styles.teamName}>Thunder Hawks</Text>
          </View>
          <View style={styles.profilePic}>
            <Text style={styles.profileText}>MJ</Text>
            <View style={styles.onlineDot} />
          </View>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search games, practices..."
          placeholderTextColor="rgba(255, 255, 255, 0.8)"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading events...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Failed to load events</Text>
            <Text style={styles.errorSubtext}>
              Please check your connection and try again
            </Text>
          </View>
        ) : events.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No events scheduled</Text>
            <Text style={styles.emptySubtext}>
              Events will appear here when added
            </Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={flatListData}
            keyExtractor={(item) =>
              item.type === "header"
                ? `header-${item.weekIndex}`
                : `event-${item.event._id}`
            }
            renderItem={renderFlatListItem}
            style={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            onScrollToIndexFailed={(info) => {
              // Fallback for scroll to index failures
              setTimeout(() => {
                flatListRef.current?.scrollToOffset({
                  offset: info.averageItemLength * info.index,
                  animated: true,
                });
              }, 100);
            }}
          />
        )}

        {/* Today FAB */}
        <TouchableOpacity
          style={styles.todayButton}
          className="bg-blue-800"
          onPress={scrollToToday}
        >
          <Text style={styles.todayButtonText}>Next</Text>
        </TouchableOpacity>
      </View>

      {/* Event Detail Modal */}
      <EventDetailModal
        event={selectedEvent}
        isVisible={modalVisible}
        onClose={handleModalClose}
        onRSVPPress={handleRSVPPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a1a",
  },
  header: {
    backgroundColor: "#f97316",
    paddingTop: 44, // Status bar height
    paddingBottom: 16,
    paddingHorizontal: 20,
    display: "none",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  teamLogo: {
    width: 40,
    height: 40,
    backgroundColor: "white",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 20,
  },
  teamName: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
  },
  profilePic: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#667eea",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  profileText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  onlineDot: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    backgroundColor: "#28a745",
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#f97316",
  },
  searchSection: {
    backgroundColor: "#f97316",
    paddingHorizontal: 20,
    paddingBottom: 16,
    display: "none",
  },
  searchBar: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
    color: "white",
    fontSize: 16,
  },
  content: {
    flex: 1,
    position: "relative",
  },
  scrollContainer: {
    flex: 1,
  },
  todayButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#f97316",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  todayButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  weekHeader: {
    backgroundColor: "#333",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#f97316",
    marginBottom: 0,
  },
  weekHeaderText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  loadingText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  errorText: {
    color: "#dc3545",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  errorSubtext: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: {
    color: "#999",
    fontSize: 14,
    textAlign: "center",
  },
});
