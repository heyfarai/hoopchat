import { useCreateChatClient } from 'stream-chat-expo';
import { StreamChat } from 'stream-chat';
import { useEnhancedUserProfile } from './useEnhancedUserProfile';
import { getDevUserId } from '../lib/dev-mode';
import { mapUserToStreamChat } from '../lib/streamChat';

// Development token generator using secret key
const generateDevToken = async (userId: string): Promise<string> => {
  const apiKey = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY;
  const secret = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_SECRET;
  
  if (!apiKey || !secret) {
    throw new Error('Stream Chat API key and secret are required');
  }

  try {
    // Create server instance with secret to generate token
    const serverClient = StreamChat.getInstance(apiKey, secret);
    return serverClient.createToken(userId);
  } catch (error) {
    console.error('Token generation failed:', error);
    throw error;
  }
};

export const useStreamChat = () => {
  const userId = getDevUserId();
  const { data: userProfile, isLoading: profileLoading } = useEnhancedUserProfile(userId);

  // Create token provider that uses the user ID
  const tokenProvider = async () => {
    if (!userProfile?.id) {
      throw new Error('User ID not available for token generation');
    }
    return generateDevToken(userProfile.id);
  };

  // Create Stream Chat client using the official hook
  const chatClient = useCreateChatClient({
    apiKey: process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY || '',
    userData: userProfile ? (mapUserToStreamChat(userProfile) as any) : ({ id: userId, name: 'Loading...' } as any),
    tokenOrProvider: tokenProvider,
  });

  return {
    client: chatClient,
    isConnected: !!chatClient,
    isConnecting: false,
    error: null,
    isLoading: profileLoading,
    teamChannel: null, // We'll add channel logic later
    userProfile,
  };
};