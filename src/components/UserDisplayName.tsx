import { View, Text, StyleSheet, TextStyle, ViewStyle } from 'react-native';
import { EnhancedUserProfile } from '../types';

interface UserDisplayNameProps {
  profile: EnhancedUserProfile;
  showJersey?: boolean;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  nameStyle?: TextStyle;
  jerseyStyle?: TextStyle;
  loading?: boolean;
}

export function UserDisplayName({ 
  profile, 
  showJersey = true, 
  size = 'medium',
  style,
  nameStyle,
  jerseyStyle,
  loading = false
}: UserDisplayNameProps) {
  if (loading) {
    return (
      <View style={[styles.container, styles[size], style]}>
        <Text style={[styles.loadingText, styles[`${size}Text`]]}>
          Loading...
        </Text>
      </View>
    );
  }

  const displayName = profile.displayName || 'Unknown User';
  const showJerseyNumber = showJersey && profile.displayJersey;

  return (
    <View style={[styles.container, styles[size], style]}>
      <Text style={[styles.name, styles[`${size}Text`], nameStyle]}>
        {displayName}
      </Text>
      {showJerseyNumber && (
        <View style={styles.jerseyContainer}>
          <Text style={[styles.jersey, styles[`${size}Jersey`], jerseyStyle]}>
            {profile.displayJersey}
          </Text>
        </View>
      )}
    </View>
  );
}

// Variant for just the name text (inline usage)
export function UserDisplayNameText({ 
  profile, 
  showJersey = false, 
  size = 'medium',
  style,
  loading = false
}: Omit<UserDisplayNameProps, 'nameStyle' | 'jerseyStyle'>) {
  if (loading) {
    return (
      <Text style={[styles[`${size}Text`], styles.loadingText, style]}>
        Loading...
      </Text>
    );
  }

  const displayName = profile.displayName || 'Unknown User';
  const jerseyText = showJersey && profile.displayJersey ? ` ${profile.displayJersey}` : '';

  return (
    <Text style={[styles[`${size}Text`], style]}>
      {displayName}{jerseyText}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  // Size variants for containers
  small: {
    gap: 4,
  },
  medium: {
    gap: 6,
  },
  large: {
    gap: 8,
  },

  // Name text styles
  name: {
    fontWeight: '600',
    color: '#111827',
  },
  
  // Size variants for text
  smallText: {
    fontSize: 14,
    lineHeight: 18,
  },
  mediumText: {
    fontSize: 16,
    lineHeight: 22,
  },
  largeText: {
    fontSize: 20,
    lineHeight: 28,
  },

  // Jersey container
  jerseyContainer: {
    backgroundColor: '#f97316',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },

  // Jersey text styles
  jersey: {
    color: 'white',
    fontWeight: '600',
  },

  // Size variants for jersey
  smallJersey: {
    fontSize: 11,
    lineHeight: 14,
  },
  mediumJersey: {
    fontSize: 12,
    lineHeight: 16,
  },
  largeJersey: {
    fontSize: 14,
    lineHeight: 18,
  },

  // Loading state
  loadingText: {
    color: '#9ca3af',
    fontStyle: 'italic',
  },
});