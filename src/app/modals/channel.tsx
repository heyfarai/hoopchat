import { View, StyleSheet } from "react-native";
import {
  Chat,
  Channel,
  MessageList,
  MessageInput,
  Thread,
} from "stream-chat-expo";
import { useLocalSearchParams, Stack } from "expo-router";
import { useStreamChat } from "../../hooks/useStreamChat";
import { useEffect, useState } from "react";
import { Channel as StreamChannel } from "stream-chat";
import { HoopChatAvatar } from "../../components/chat/HoopChatAvatar";

export default function ChannelScreen() {
  const { channelId } = useLocalSearchParams<{ channelId: string }>();
  const { client } = useStreamChat();
  const [channel, setChannel] = useState<StreamChannel | null>(null);
  const [thread, setThread] = useState<any>(null);

  useEffect(() => {
    if (!client || !channelId) return;

    const getChannel = async () => {
      try {
        // Get the channel by ID
        const streamChannel = client.channel("team", channelId);
        await streamChannel.watch();
        setChannel(streamChannel);
      } catch (error) {
        console.error("Failed to load channel:", error);
      }
    };

    getChannel();
  }, [client, channelId]);

  if (!channel) {
    return <View style={styles.loading} />;
  }

  if (thread) {
    return (
      <View style={styles.container}>
        <Stack.Screen
          options={{
            title: "Thread",
            headerBackTitle: channel.data?.name || "Channel",
          }}
        />
        <Chat client={client as any}>
          <Channel
            channel={channel as any}
            MessageAvatar={HoopChatAvatar}
            threadList
          >
            <Thread
              thread={thread}
              onThreadDismount={() => setThread(null)}
            />
          </Channel>
        </Chat>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: (channel.data as any)?.name || "Channel",
          headerBackTitle: "Chat",
        }}
      />
      <Chat client={client as any}>
        <Channel
          channel={channel as any}
          MessageAvatar={HoopChatAvatar}
        >
          <MessageList onThreadSelect={(thread) => setThread(thread)} />
          <MessageInput
            additionalTextInputProps={{
              returnKeyType: "send",
              blurOnSubmit: false,
            }}
          />
        </Channel>
      </Chat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  loading: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
});
