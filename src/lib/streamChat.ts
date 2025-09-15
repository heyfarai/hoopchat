import { StreamChat } from 'stream-chat';
import type { StreamChatGenerics } from 'stream-chat';
import { EnhancedUserProfile } from '../types';

// Custom Stream Chat generics for type safety
export interface HoopChatStreamTypes extends StreamChatGenerics {
  userType: {
    id: string;
    name: string;
    image?: string;
    jerseyNumber?: number;
    initials: string;
    role: string;
    teamId?: string;
    isOnline?: boolean;
  };
  channelType: {
    team_id: string;
    basketball_context?: 'general' | 'game-planning' | 'announcements' | 'off-court';
  };
}

// Stream Chat client singleton
let chatClient: StreamChat<HoopChatStreamTypes> | null = null;

export const getStreamChatClient = (): StreamChat<HoopChatStreamTypes> => {
  if (!chatClient) {
    const apiKey = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY;
    if (!apiKey) {
      throw new Error('EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY is required');
    }
    chatClient = StreamChat.getInstance<HoopChatStreamTypes>(apiKey);
  }
  return chatClient;
};

// Convert enhanced user profile to Stream Chat user
export const mapUserToStreamChat = (profile: EnhancedUserProfile): HoopChatStreamTypes['userType'] => {
  const initials = profile.displayName 
    ? profile.displayName.split(' ').map(n => n[0]).join('').toUpperCase()
    : 'UN';

  return {
    id: profile.id,
    name: profile.displayName || 'Unknown User',
    jerseyNumber: profile.sanityData?.jerseyNumber,
    initials,
    role: profile.role,
    teamId: profile.team_id || undefined,
  };
};

// Generate team channel ID from team ID
export const getTeamChannelId = (teamId: string, channelType: 'general' | 'announcements' = 'general'): string => {
  return `team-${teamId}-${channelType}`;
};

// Connect user to Stream Chat
export const connectUserToChat = async (profile: EnhancedUserProfile, token: string) => {
  const client = getStreamChatClient();
  const streamUser = mapUserToStreamChat(profile);
  
  try {
    console.log('StreamChat: Connecting user', streamUser.id);
    await client.connectUser(streamUser, token);
    console.log('StreamChat: User connected successfully');
    return client;
  } catch (error) {
    console.error('StreamChat: Failed to connect user', error);
    throw error;
  }
};

// Disconnect user from Stream Chat
export const disconnectUserFromChat = async () => {
  const client = getStreamChatClient();
  try {
    console.log('StreamChat: Disconnecting user');
    await client.disconnectUser();
    console.log('StreamChat: User disconnected successfully');
  } catch (error) {
    console.error('StreamChat: Failed to disconnect user', error);
    throw error;
  }
};

// Create or get team general channel
export const createOrGetTeamChannel = async (teamId: string) => {
  const client = getStreamChatClient();
  const channelId = getTeamChannelId(teamId, 'general');
  
  try {
    const channel = client.channel('team', channelId, {
      name: 'General',
      team_id: teamId,
      basketball_context: 'general',
    });
    
    await channel.watch();
    console.log('StreamChat: Team channel ready', channelId);
    return channel;
  } catch (error) {
    console.error('StreamChat: Failed to create/get team channel', error);
    throw error;
  }
};

// Error handling with retry logic
export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      console.warn(`StreamChat: Operation failed (attempt ${attempt}/${maxRetries})`, error);
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
      }
    }
  }
  
  throw lastError!;
};