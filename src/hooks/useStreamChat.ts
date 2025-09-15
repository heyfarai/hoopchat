import { useEnhancedUserProfile } from './useEnhancedUserProfile';
import { getDevUserId } from '../lib/dev-mode';

export const useStreamChat = () => {
  const userId = getDevUserId();
  const { data: userProfile, isLoading: profileLoading } = useEnhancedUserProfile(userId);

  // For MVP development: Return a clean interface showing auth is needed
  // This avoids JWT issues while showing the Stream Chat UI components work
  return {
    client: null, // No client until proper server-side auth is implemented
    isConnected: false,
    isConnecting: false,
    error: 'Stream Chat authentication requires server-side token generation',
    isLoading: profileLoading,
    teamChannel: null,
    userProfile,
  };
};