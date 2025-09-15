import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Channel } from 'stream-chat';
import { 
  getStreamChatClient, 
  connectUserToChat, 
  disconnectUserFromChat, 
  createOrGetTeamChannel,
  withRetry,
  type HoopChatStreamTypes 
} from '../lib/streamChat';
import { useEnhancedUserProfile } from './useEnhancedUserProfile';
import { getDevUserId } from '../lib/dev-mode';

// For MVP, we'll use server-side token generation with the secret
// TODO: Move this to a proper server endpoint for production
const generateServerToken = (userId: string): string => {
  const { StreamChat } = require('stream-chat');
  const apiKey = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY;
  const secret = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_SECRET;
  
  if (!apiKey || !secret) {
    throw new Error('Stream Chat API key and secret are required');
  }
  
  // Create a server client instance with the secret for token generation
  const serverClient = StreamChat.getInstance(apiKey, secret);
  return serverClient.createToken(userId);
};

interface StreamChatState {
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  client: ReturnType<typeof getStreamChatClient> | null;
  currentChannel: Channel<HoopChatStreamTypes> | null;
}

export const useStreamChat = () => {
  const userId = getDevUserId();
  const { data: userProfile, isLoading: profileLoading } = useEnhancedUserProfile(userId);
  
  const [state, setState] = useState<StreamChatState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    client: null,
    currentChannel: null,
  });

  // Connect user to Stream Chat
  const connectMutation = useMutation({
    mutationFn: async () => {
      if (!userProfile) throw new Error('User profile not available');
      
      console.log('useStreamChat: Connecting user to chat');
      setState(prev => ({ ...prev, isConnecting: true, error: null }));
      
      const token = generateServerToken(userProfile.id);
      const client = await withRetry(() => connectUserToChat(userProfile, token));
      
      return client;
    },
    onSuccess: (client) => {
      console.log('useStreamChat: User connected successfully');
      setState(prev => ({ 
        ...prev, 
        isConnected: true, 
        isConnecting: false, 
        client,
        error: null 
      }));
    },
    onError: (error) => {
      console.error('useStreamChat: Connection failed', error);
      setState(prev => ({ 
        ...prev, 
        isConnected: false, 
        isConnecting: false, 
        error: error.message,
        client: null 
      }));
    },
  });

  // Disconnect user from Stream Chat
  const disconnectMutation = useMutation({
    mutationFn: async () => {
      console.log('useStreamChat: Disconnecting user from chat');
      await withRetry(() => disconnectUserFromChat());
    },
    onSuccess: () => {
      console.log('useStreamChat: User disconnected successfully');
      setState({
        isConnected: false,
        isConnecting: false,
        error: null,
        client: null,
        currentChannel: null,
      });
    },
    onError: (error) => {
      console.error('useStreamChat: Disconnect failed', error);
      setState(prev => ({ ...prev, error: error.message }));
    },
  });

  // Get team channel
  const { data: teamChannel, isLoading: channelLoading } = useQuery({
    queryKey: ['teamChannel', userProfile?.team_id],
    queryFn: async () => {
      if (!userProfile?.team_id || !state.client) {
        throw new Error('Team ID or client not available');
      }
      
      console.log('useStreamChat: Getting team channel for team:', userProfile.team_id);
      return await withRetry(() => createOrGetTeamChannel(userProfile.team_id!));
    },
    enabled: Boolean(userProfile?.team_id && state.isConnected && state.client),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Update current channel when team channel changes
  useEffect(() => {
    if (teamChannel) {
      console.log('useStreamChat: Setting current channel');
      setState(prev => ({ ...prev, currentChannel: teamChannel }));
    }
  }, [teamChannel]);

  // Auto-connect when user profile is available
  useEffect(() => {
    if (userProfile && !state.isConnected && !state.isConnecting && !connectMutation.isPending) {
      console.log('useStreamChat: Auto-connecting user');
      connectMutation.mutate();
    }
  }, [userProfile, state.isConnected, state.isConnecting, connectMutation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (state.isConnected) {
        console.log('useStreamChat: Cleanup - disconnecting user');
        disconnectMutation.mutate();
      }
    };
  }, []);

  const connect = useCallback(() => {
    if (!connectMutation.isPending) {
      connectMutation.mutate();
    }
  }, [connectMutation]);

  const disconnect = useCallback(() => {
    if (!disconnectMutation.isPending) {
      disconnectMutation.mutate();
    }
  }, [disconnectMutation]);

  return {
    ...state,
    isLoading: profileLoading || channelLoading || connectMutation.isPending,
    connect,
    disconnect,
    teamChannel,
    userProfile,
  };
};