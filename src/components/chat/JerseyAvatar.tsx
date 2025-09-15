import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface JerseyAvatarProps {
  jerseyNumber?: number;
  name: string;
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

export const JerseyAvatar: React.FC<JerseyAvatarProps> = ({
  jerseyNumber,
  name,
  size = 'medium',
  style
}) => {
  // Generate initials from name if no jersey number
  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const sizeStyles = {
    small: { width: 32, height: 32, fontSize: 12 },
    medium: { width: 40, height: 40, fontSize: 14 },
    large: { width: 48, height: 48, fontSize: 16 },
  };

  const currentSize = sizeStyles[size];

  return (
    <View
      style={[
        styles.avatar,
        {
          width: currentSize.width,
          height: currentSize.height,
        },
        style
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontSize: currentSize.fontSize,
          }
        ]}
      >
        {jerseyNumber ? `#${jerseyNumber}` : initials}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: '#f97316',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ea580c',
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
  },
});