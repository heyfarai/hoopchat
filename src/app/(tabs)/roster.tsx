import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useTeamPlayers } from "../../hooks/useTeamPlayers";
import { PlayerCard } from "../../components/PlayerCard";
import { PlayerListItem } from "../../components/PlayerListItem";
import { ContactModal } from "../../components/ContactModal";
import { PlayerDetailModal } from "../../components/PlayerDetailModal";
import { ParentContact, SanityPlayer } from "../../types";
import { getDevTeamId } from "../../lib/dev-mode";

type ViewMode = "cards" | "list";

export default function RosterTab() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedContacts, setSelectedContacts] = useState<ParentContact[]>([]);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<SanityPlayer | null>(
    null
  );
  const [playerDetailVisible, setPlayerDetailVisible] = useState(false);

  // Get team ID from environment variable
  const teamId = getDevTeamId();
  const { data: players = [], isLoading, error } = useTeamPlayers(teamId || "");

  const handleContactPress = (contacts: ParentContact[]) => {
    setSelectedContacts(contacts);
    setContactModalVisible(true);
  };

  const handlePlayerPress = (player: SanityPlayer) => {
    setSelectedPlayer(player);
    setPlayerDetailVisible(true);
  };

  const closeContactModal = () => {
    setContactModalVisible(false);
    setSelectedContacts([]);
  };

  const closePlayerDetailModal = () => {
    setPlayerDetailVisible(false);
    setSelectedPlayer(null);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#f97316"
        />
        <Text style={styles.loadingText}>Loading roster...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Error Loading Roster</Text>
        <Text style={styles.errorMessage}>
          Unable to load team roster. Please check your connection and try
          again.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          {/* View Toggle */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              onPress={() => setViewMode("cards")}
              style={[
                styles.toggleButton,
                viewMode === "cards" && styles.toggleButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.toggleText,
                  viewMode === "cards" && styles.toggleTextActive,
                ]}
              >
                Cards
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setViewMode("list")}
              style={[
                styles.toggleButton,
                viewMode === "list" && styles.toggleButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.toggleText,
                  viewMode === "list" && styles.toggleTextActive,
                ]}
              >
                List
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.playerCount}>
          {players.length} {players.length === 1 ? "player" : "players"}
        </Text>
      </View>

      {/* Content */}
      {players.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Players Found</Text>
          <Text style={styles.emptyMessage}>
            This team doesn't have any players yet. Check back later or contact
            your coach.
          </Text>
        </View>
      ) : viewMode === "cards" ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={320}
          decelerationRate="fast"
          style={styles.cardsContainer}
        >
          {players.map((player) => (
            <View
              key={player._id}
              style={styles.cardWrapper}
            >
              <PlayerCard
                player={player}
                onContactPress={handleContactPress}
                onPlayerPress={handlePlayerPress}
              />
            </View>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={players}
          keyExtractor={(player) => player._id}
          renderItem={({ item }) => (
            <PlayerListItem
              player={item}
              onContactPress={handleContactPress}
              onPlayerPress={handlePlayerPress}
            />
          )}
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Contact Modal */}
      <ContactModal
        visible={contactModalVisible}
        contacts={selectedContacts}
        onClose={closeContactModal}
      />

      {/* Player Detail Modal */}
      <PlayerDetailModal
        visible={playerDetailVisible}
        player={selectedPlayer}
        onClose={closePlayerDetailModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
  },
  loadingText: {
    marginTop: 8,
    color: "#6b7280",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  errorMessage: {
    color: "#6b7280",
    textAlign: "center",
  },
  header: {
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 48,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
  },
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    padding: 4,
  },
  toggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: "transparent",
  },
  toggleButtonActive: {
    backgroundColor: "#f97316",
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6b7280",
  },
  toggleTextActive: {
    color: "white",
  },
  playerCount: {
    color: "#6b7280",
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  emptyMessage: {
    color: "#6b7280",
    textAlign: "center",
  },
  cardsContainer: {
    flex: 1,
    paddingTop: 16,
  },
  cardWrapper: {
    width: 320,
  },
  listContainer: {
    flex: 1,
  },
});
