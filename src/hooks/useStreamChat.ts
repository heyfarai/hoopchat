import { useCreateChatClient } from 'stream-chat-expo';
import { useEnhancedUserProfile } from './useEnhancedUserProfile';
import { getDevUserId } from '../lib/dev-mode';
import { mapUserToStreamChat } from '../lib/streamChat';

// For MVP, we'll create a mock token function that returns empty string
// This will trigger the authentication error we're already handling gracefully
const getMockToken = async (): Promise<string> => {
  // In production, this would call your server endpoint to generate a JWT token
  // For now, return empty string to show the authentication is needed
  return '';
};

export const useStreamChat = () => {
  const userId = getDevUserId();
  const { data: userProfile, isLoading: profileLoading } = useEnhancedUserProfile(userId);

  // Create Stream Chat client using the official hook
  const chatClient = useCreateChatClient({
    apiKey: process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY || '',
    userData: userProfile ? mapUserToStreamChat(userProfile) : { id: userId, name: 'Loading...' },
    tokenOrProvider: getMockToken,
  });

  // For now, return a simplified interface that shows authentication is needed
  return {
    client: chatClient,
    isConnected: false, // Always false until auth is properly configured
    isConnecting: false,
    error: 'Authentication required - please configure Stream Chat authentication',
    isLoading: profileLoading,
    teamChannel: null,
    userProfile,
  };
};