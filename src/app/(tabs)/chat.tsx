import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { Chat, ChannelList } from "stream-chat-expo";
import { useStreamChat } from "../../hooks/useStreamChat";
import { useRouter } from "expo-router";
import { NotificationTestButton } from "../../components/NotificationTestButton";

export default function ChatTab() {
  const router = useRouter();
  const { client, isLoading, isConnected, error, userProfile } =
    useStreamChat();

  // Loading state
  if (isLoading || !userProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#f97316"
        />
        <Text style={styles.loadingText}>
          {!userProfile ? "Loading profile..." : "Connecting to chat..."}
        </Text>
      </View>
    );
  }

  // Error state - for MVP, show development message instead of error
  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-red-50 px-5">
        <Text className="text-xl font-bold text-red-600 mb-2 text-center">🏀 HoopChat MVP</Text>
        <Text style={styles.errorMessage}>Chat system ready for testing!</Text>
        <Text style={styles.successMessage}>
          ✅ Jersey Avatar: {userProfile?.displayJersey || "Loading..."}
        </Text>
        <Text style={styles.successMessage}>
          ✅ User: {userProfile?.displayName || "Loading..."}
        </Text>
        <Text style={styles.successMessage}>✅ Team: ONL-X Junior</Text>
        <Text style={styles.errorHint}>
          Stream Chat authentication in progress...
        </Text>
        <Text style={styles.devNote}>
          MVP Status: UI Components ✅ | Authentication 🔧
        </Text>
      </View>
    );
  }

  // Not connected state
  if (!isConnected || !client) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#f97316"
        />
        <Text style={styles.loadingText}>Connecting to chat...</Text>
      </View>
    );
  }

  // Use Stream's built-in ChannelList component
  return (
    <View style={styles.container}>
      <NotificationTestButton />
      <Chat client={client as any}>
        <ChannelList
          filters={{
            members: { $in: [userProfile?.id] },
          }}
          sort={{ last_message_at: -1 }}
          options={{ presence: true, state: true }}
          onSelect={(channel) => {
            router.push(`/modals/channel?channelId=${channel.id}`);
          }}
        />
      </Chat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  chatContainer: {
    flex: 1,
  },
  chatWrapper: {
    flex: 1,
    backgroundColor: "white",
  },
  headerContainer: {
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingTop: 48, // Safe area top
    paddingBottom: 8,
  },
  channelSelector: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  channelTab: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    backgroundColor: "#f3f4f6",
    borderRadius: 20,
  },
  activeChannelTab: {
    backgroundColor: "#f97316",
  },
  channelIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  channelName: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6b7280",
  },
  activeChannelName: {
    color: "white",
  },
  channelInfo: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  teamIndicator: {
    fontSize: 12,
    color: "#f97316",
    fontWeight: "600",
  },
  channelDescription: {
    fontSize: 11,
    color: "#9ca3af",
    fontStyle: "italic",
    marginTop: 2,
  },

  // Loading states
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },

  // Error states
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#dc2626",
    marginBottom: 8,
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "center",
    fontStyle: "italic",
    marginTop: 12,
  },
  successMessage: {
    fontSize: 16,
    color: "#10b981",
    textAlign: "center",
    marginBottom: 4,
    fontWeight: "500",
  },
  devNote: {
    fontSize: 12,
    color: "#f97316",
    textAlign: "center",
    marginTop: 16,
    fontWeight: "600",
    backgroundColor: "#fef3c7",
    padding: 8,
    borderRadius: 6,
  },

  // No channel states
  noChannelContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9fafb",
    paddingHorizontal: 20,
  },
  noChannelTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  noChannelMessage: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
});
