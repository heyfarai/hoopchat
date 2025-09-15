import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { EnhancedUserProfile } from '../types';

interface JerseyAvatarProps {
  user: EnhancedUserProfile;
  size?: 'small' | 'medium' | 'large';
  showOnlineStatus?: boolean;
  style?: ViewStyle;
}

const AVATAR_SIZES = {
  small: { 
    container: 32, 
    text: 12, 
    onlineDot: 8,
    onlineOffset: -2 
  },
  medium: { 
    container: 40, 
    text: 14, 
    onlineDot: 10,
    onlineOffset: -3 
  },
  large: { 
    container: 56, 
    text: 18, 
    onlineDot: 12,
    onlineOffset: -4 
  },
};

export function JerseyAvatar({ 
  user, 
  size = 'medium', 
  showOnlineStatus = false,
  style 
}: JerseyAvatarProps) {
  const avatarSize = AVATAR_SIZES[size];
  
  // Prioritize jersey number, fallback to initials
  const displayContent = user.sanityData?.jerseyNumber 
    ? `#${user.sanityData.jerseyNumber}` 
    : getInitials(user);
    
  const isJerseyNumber = Boolean(user.sanityData?.jerseyNumber);

  return (
    <View style={[{ position: 'relative' }, style]}>
      <View 
        style={[
          styles.avatarContainer,
          {
            width: avatarSize.container,
            height: avatarSize.container,
            borderRadius: avatarSize.container / 2,
          }
        ]}
      >
        <Text 
          style={[
            styles.avatarText,
            {
              fontSize: avatarSize.text,
              fontWeight: isJerseyNumber ? '700' : '600',
            }
          ]}
        >
          {displayContent}
        </Text>
      </View>
      
      {showOnlineStatus && (
        <View 
          style={[
            styles.onlineIndicator,
            {
              width: avatarSize.onlineDot,
              height: avatarSize.onlineDot,
              borderRadius: avatarSize.onlineDot / 2,
              top: avatarSize.onlineOffset,
              right: avatarSize.onlineOffset,
            }
          ]}
        />
      )}
    </View>
  );
}

// Helper function to generate initials
const getInitials = (user: EnhancedUserProfile): string => {
  if (user.displayName) {
    return user.displayName
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  
  // Fallback to first/last name from Supabase
  if (user.first_name && user.last_name) {
    return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
  }
  
  if (user.first_name) {
    return user.first_name.slice(0, 2).toUpperCase();
  }
  
  return 'UN'; // Unknown user
};

const styles = StyleSheet.create({
  avatarContainer: {
    backgroundColor: '#f97316', // HoopChat orange
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  avatarText: {
    color: 'white',
    fontWeight: '600',
    textAlign: 'center',
    includeFontPadding: false,
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: '#10b981', // Green online indicator
    borderWidth: 2,
    borderColor: 'white',
  },
});