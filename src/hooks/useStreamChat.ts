import { useState, useEffect } from 'react';
import { StreamChat, Channel } from 'stream-chat';
import { useEnhancedUserProfile } from './useEnhancedUserProfile';
import { getDevUserId, isDevelopmentMode } from '../lib/dev-mode';
import { getStreamChatClient, createOrGetTeamChannel, mapUserToStreamChat } from '../lib/streamChat';
import { supabase } from '../lib/supabase';

export const useStreamChat = () => {
  const userId = getDevUserId();
  const { data: userProfile, isLoading: profileLoading } = useEnhancedUserProfile(userId);
  
  const [client, setClient] = useState<StreamChat | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teamChannel, setTeamChannel] = useState<Channel | null>(null);

  // Function to get Stream Chat token
  const getStreamToken = async () => {
    let authToken;
    
    if (isDevelopmentMode()) {
      // In development mode, use service role key to authenticate with Supabase
      authToken = process.env.EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!authToken) {
        throw new Error('Supabase service role key not configured for development');
      }
      console.log('StreamChat: Using service role key for development authentication');
    } else {
      // Production flow: get user JWT token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('No authenticated session');
      }
      authToken = session.access_token;
    }

    const requestBody = isDevelopmentMode() ? 
      { userId: userProfile?.id } : 
      {};

    const response = await fetch(`${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/stream-chat-token-simple`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to get Stream Chat token');
    }

    return await response.json();
  };

  // Connect to Stream Chat when user profile is loaded
  useEffect(() => {
    if (!userProfile || profileLoading || isConnecting) return;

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
        console.log('StreamChat: Connecting authenticated user', streamUser);
        await streamClient.connectUser(streamUser, token);
        
        setClient(streamClient);
        setIsConnected(true);

        // Create or get team channel if user has team
        if (userProfile.team_id) {
          const channel = await createOrGetTeamChannel(userProfile.team_id);
          setTeamChannel(channel);
        }

      } catch (err) {
        console.error('Stream Chat connection error:', err);
        setError((err as Error).message || 'Failed to connect to chat');
      } finally {
        setIsConnecting(false);
      }
    };

    connectToStreamChat();
  }, [userProfile, profileLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (client) {
        client.disconnectUser().catch(console.error);
      }
    };
  }, [client]);

  return {
    client,
    isConnected,
    isConnecting,
    error,
    isLoading: profileLoading,
    teamChannel,
    userProfile,
  };
};