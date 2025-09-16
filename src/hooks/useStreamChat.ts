import { useState, useEffect } from "react";
import { StreamChat, Channel, Event } from "stream-chat";
import { useEnhancedUserProfile } from "./useEnhancedUserProfile";
import { useDevUserId } from "./useDevUserId";
import { isDevelopmentMode, onUserSwitch } from "../lib/dev-mode";
import { getStreamChatClient, mapUserToStreamChat } from "../lib/streamChat";
import { supabase } from "../lib/supabase";
import { notificationService } from "../lib/notifications";

export const useStreamChat = () => {
  const { userId, isLoading: userIdLoading } = useDevUserId();
  const { data: userProfile, isLoading: profileLoading } =
    useEnhancedUserProfile(userId);

  const [client, setClient] = useState<StreamChat | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Function to get Stream Chat token
  const getStreamToken = async () => {
    let authToken;

    if (isDevelopmentMode()) {
      // In development mode, use service role key to authenticate with Supabase
      authToken =
        process.env.EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ||
        process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!authToken) {
        throw new Error(
          "Supabase service role key not configured for development"
        );
      }
      console.log(
        "StreamChat: Using service role key for development authentication"
      );
    } else {
      // Production flow: get user JWT token
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("No authenticated session");
      }
      authToken = session.access_token;
    }

    const requestBody = isDevelopmentMode() ? { userId: userProfile?.id } : {};

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stream-chat-token-simple`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to get Stream Chat token");
    }

    return await response.json();
  };

  // Connect to Stream Chat when user profile is loaded
  useEffect(() => {
    if (!userProfile || profileLoading || userIdLoading || isConnecting || isConnected) return;

    const connectToStreamChat = async () => {
      try {
        setIsConnecting(true);
        setError(null);

        // Get token from our backend (works in both dev and production)
        const { token } = await getStreamToken();

        // Get Stream Chat client
        const streamClient = getStreamChatClient();

        // Connect user to Stream Chat with real JWT token
        const streamUser = mapUserToStreamChat(userProfile);
        console.log("StreamChat: Connecting authenticated user", streamUser);
        console.log("StreamChat: About to call connectUser...");

        try {
          await streamClient.connectUser(streamUser, token);
          console.log("StreamChat: connectUser completed successfully");
        } catch (connectError) {
          console.error("StreamChat: connectUser failed:", connectError);
          throw connectError;
        }

        setClient(streamClient);
        setIsConnected(true);
        
        // Set up notification listeners for new messages
        streamClient.on('message.new', (event: Event) => {
          // Only notify if message is not from current user
          if (event.user?.id !== userProfile.id) {
            const senderName = event.user?.name || 'Someone';
            const messageText = event.message?.text || 'New message';
            const channelName = event.channel?.data?.name;
            const channelId = event.channel?.id;

            if (channelId) {
              notificationService.notifyMessage(
                userProfile.id,
                senderName,
                messageText,
                channelId,
                channelName
              ).catch(console.error);
            }
          }
        });

        console.log(
          "StreamChat: ✅ Client connected! Channels configured via Stream dashboard."
        );
      } catch (err) {
        console.error("Stream Chat connection error:", err);
        setError((err as Error).message || "Failed to connect to chat");
      } finally {
        setIsConnecting(false);
      }
    };

    connectToStreamChat();
  }, [userProfile?.id, profileLoading, userIdLoading, isConnected]);

  // Listen for user switches and reconnect
  useEffect(() => {
    const unsubscribe = onUserSwitch(() => {
      console.log(
        "👂 useStreamChat: User switch detected, disconnecting current client..."
      );
      if (client && isConnected) {
        client
          .disconnectUser()
          .then(() => {
            console.log("StreamChat: Disconnected for user switch");
            setClient(null);
            setIsConnected(false);
            // The connection useEffect will handle reconnection with new user
          })
          .catch(console.error);
      }
    });

    return unsubscribe;
  }, [client, isConnected]);

  // Cleanup on unmount - only disconnect when component unmounts completely
  useEffect(() => {
    return () => {
      if (client && isConnected) {
        console.log("StreamChat: Disconnecting client on unmount");
        client.disconnectUser().catch(console.error);
      }
    };
  }, []);

  return {
    client,
    isConnected,
    isConnecting,
    error,
    isLoading: profileLoading || userIdLoading,
    userProfile,
  };
};
