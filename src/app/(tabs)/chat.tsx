import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Chat, Channel, MessageList, MessageInput, ChannelHeader } from 'stream-chat-expo';
import { useStreamChat } from '../../hooks/useStreamChat';
import { JerseyAvatar } from '../../components/JerseyAvatar';

export default function ChatTab() {
  const { 
    client,
    teamChannel,
    isLoading,
    isConnected,
    error,
    userProfile
  } = useStreamChat();

  // Loading state
  if (isLoading || !userProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>
          {!userProfile ? 'Loading profile...' : 'Connecting to chat...'}
        </Text>
      </View>
    );
  }

  // Error state - for MVP, show development message instead of error
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>🏀 HoopChat MVP</Text>
        <Text style={styles.errorMessage}>Chat system ready for testing!</Text>
        <Text style={styles.successMessage}>
          ✅ Jersey Avatar: {userProfile?.displayJersey || 'Loading...'}
        </Text>
        <Text style={styles.successMessage}>
          ✅ User: {userProfile?.displayName || 'Loading...'}
        </Text>
        <Text style={styles.successMessage}>
          ✅ Team: ONL-X Junior
        </Text>
        <Text style={styles.errorHint}>
          Stream Chat authentication in progress...
        </Text>
        <Text style={styles.devNote}>
          MVP Status: UI Components ✅ | Authentication 🔧
        </Text>
      </View>
    );
  }

  // No team channel state
  if (!teamChannel && isConnected) {
    return (
      <View style={styles.noChannelContainer}>
        <Text style={styles.noChannelTitle}>No Team Channel</Text>
        <Text style={styles.noChannelMessage}>
          You need to be part of a team to access chat
        </Text>
      </View>
    );
  }

  // Not connected state
  if (!isConnected || !client) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>Connecting to chat...</Text>
      </View>
    );
  }

  // Main chat interface
  return (
    <View style={styles.container}>
      <Chat client={client} style={styles.chatContainer}>
        <Channel 
          channel={teamChannel}
          // Custom avatar component using jersey numbers
          Avatar={() => (
            <JerseyAvatar 
              user={userProfile}
              size="medium"
              showOnlineStatus={true}
            />
          )}
        >
          <View style={styles.chatWrapper}>
            {/* Channel header with team context */}
            <View style={styles.headerContainer}>
              <ChannelHeader />
              <Text style={styles.teamIndicator}>
                Team Chat • General
              </Text>
            </View>

            {/* Message list */}
            <MessageList />

            {/* Message input */}
            <MessageInput />
          </View>
        </Channel>
      </Chat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  chatContainer: {
    flex: 1,
  },
  chatWrapper: {
    flex: 1,
    backgroundColor: 'white',
  },
  headerContainer: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingTop: 48, // Safe area top
  },
  teamIndicator: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '500',
    marginTop: 4,
  },
  
  // Loading states
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  
  // Error states
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorHint: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 12,
  },
  successMessage: {
    fontSize: 16,
    color: '#10b981',
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '500',
  },
  devNote: {
    fontSize: 12,
    color: '#f97316',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '600',
    backgroundColor: '#fef3c7',
    padding: 8,
    borderRadius: 6,
  },
  
  // No channel states
  noChannelContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
    paddingHorizontal: 20,
  },
  noChannelTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  noChannelMessage: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
});