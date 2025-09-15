import React from 'react';
import { JerseyAvatar } from './JerseyAvatar';
import { HoopChatUser } from '../../lib/streamChat';

interface HoopChatAvatarProps {
  user?: Partial<HoopChatUser>;
  size?: 'small' | 'medium' | 'large' | number;
  style?: any;
}

export const HoopChatAvatar: React.FC<HoopChatAvatarProps> = ({
  user,
  size = 'medium',
  style
}) => {
  if (!user) return null;

  // Convert numeric size to string size for our component
  const avatarSize = typeof size === 'number' 
    ? size > 44 ? 'large' : size > 36 ? 'medium' : 'small'
    : size;

  return (
    <JerseyAvatar
      jerseyNumber={user.jerseyNumber}
      name={user.name || 'Unknown User'}
      size={avatarSize}
      style={style}
    />
  );
};