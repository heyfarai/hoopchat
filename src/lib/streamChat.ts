import { StreamChat, User, Channel } from 'stream-chat';
import { EnhancedUserProfile } from '../types';

// Custom user type for HoopChat with basketball context
export interface HoopChatUser {
  id: string;
  name: string;
  image?: string;
  jerseyNumber?: number;
  initials: string;
  role: string;
  teamId?: string;
  isOnline?: boolean;
}

// Stream Chat client singleton
let chatClient: StreamChat | null = null;

export const getStreamChatClient = (): StreamChat => {
  if (!chatClient) {
    const apiKey = process.env.EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY;
    if (!apiKey) {
      throw new Error('EXPO_PUBLIC_STREAMCHAT_ACCESS_KEY is required');
    }
    chatClient = StreamChat.getInstance(apiKey);
  }
  return chatClient;
};

// Convert enhanced user profile to Stream Chat user
export const mapUserToStreamChat = (profile: EnhancedUserProfile): HoopChatUser => {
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

// Basketball-specific channel types
export type ChannelType = 'general' | 'announcements' | 'game-planning' | 'off-court' | 'coaches-only';

// Channel configurations with basketball context
export const CHANNEL_CONFIG = {
  general: {
    name: '🏀 General',
    icon: '🏀',
    description: 'Team-wide discussions and general chat',
    allowedRoles: ['player', 'parent', 'coach', 'manager', 'admin']
  },
  announcements: {
    name: '📢 Announcements', 
    icon: '📢',
    description: 'Important team announcements',
    allowedRoles: ['coach', 'manager', 'admin']
  },
  'game-planning': {
    name: '⚡ Game Planning',
    icon: '⚡',
    description: 'Strategy and game preparation',
    allowedRoles: ['player', 'coach', 'manager', 'admin']
  },
  'off-court': {
    name: '💬 Off Court',
    icon: '💬', 
    description: 'Casual conversations and team bonding',
    allowedRoles: ['player', 'parent', 'coach', 'manager', 'admin']
  },
  'coaches-only': {
    name: '👔 Coaches Only',
    icon: '👔',
    description: 'Private coaching staff discussions',
    allowedRoles: ['coach', 'manager', 'admin']
  }
};

// Generate team channel ID from team ID
export const getTeamChannelId = (teamId: string, channelType: ChannelType = 'general'): string => {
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

// Check if user can access channel based on role
export const canAccessChannel = (userRole: string, channelType: ChannelType): boolean => {
  const config = CHANNEL_CONFIG[channelType];
  return config.allowedRoles.includes(userRole);
};

// Create or get specific team channel
export const createOrGetTeamChannel = async (teamId: string, channelType: ChannelType = 'general', userId?: string) => {
  const client = getStreamChatClient();
  const channelId = getTeamChannelId(teamId, channelType);
  const config = CHANNEL_CONFIG[channelType];
  
  try {
    const channelData: any = {
      name: config.name,
      team_id: teamId,
      basketball_context: channelType,
      channel_type: channelType,
      description: config.description,
      allowed_roles: config.allowedRoles,
    };

    // Add current user as member if provided
    if (userId) {
      channelData.members = [userId];
    }
    
    const channel = client.channel('team', channelId, channelData);
    
    await channel.watch();
    console.log('StreamChat: Team channel ready', channelId, 'with members:', channelData.members);
    return channel;
  } catch (error) {
    console.error('StreamChat: Failed to create/get team channel', error);
    throw error;
  }
};

// Get all available channels for a team and user role
export const getAvailableChannels = async (teamId: string, userRole: string, userId?: string) => {
  const channels: Record<ChannelType, Channel | null> = {
    general: null,
    announcements: null,
    'game-planning': null,
    'off-court': null,
    'coaches-only': null,
  };

  // Create channels the user can access
  for (const [type, config] of Object.entries(CHANNEL_CONFIG)) {
    const channelType = type as ChannelType;
    if (canAccessChannel(userRole, channelType)) {
      try {
        channels[channelType] = await createOrGetTeamChannel(teamId, channelType, userId);
      } catch (error) {
        console.warn(`Failed to create ${channelType} channel:`, error);
      }
    }
  }

  return channels;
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