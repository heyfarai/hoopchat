import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SanityPlayer, ParentContact } from '../types';

interface PlayerCardProps {
  player: SanityPlayer;
  onContactPress: (contacts: ParentContact[]) => void;
  onPlayerPress?: (player: SanityPlayer) => void;
}

export function PlayerCard({ player, onContactPress, onPlayerPress }: PlayerCardProps) {
  const { firstName, lastName, position, jerseyNumber, parentContacts } = player;
  
  const hasParentContacts = parentContacts && parentContacts.length > 0;

  return (
    <TouchableOpacity 
      onPress={() => onPlayerPress?.(player)}
      style={styles.card}
      activeOpacity={0.7}
    >
      {/* Player Avatar Placeholder */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {firstName?.[0] || 'N'}{lastName?.[0] || 'A'}
          </Text>
        </View>
        {jerseyNumber && (
          <View style={styles.jerseyBadge}>
            <Text style={styles.jerseyText}>#{jerseyNumber}</Text>
          </View>
        )}
      </View>

      {/* Player Info */}
      <View style={styles.playerInfo}>
        <Text style={styles.playerName}>
          {firstName || 'Unknown'} {lastName || 'Player'}
        </Text>
        {position && (
          <Text style={styles.position}>
            {position}
          </Text>
        )}
      </View>

      {/* Contact Button */}
      {hasParentContacts && (
        <TouchableOpacity
          onPress={() => onContactPress(parentContacts)}
          style={styles.contactButton}
        >
          <Text style={styles.contactButtonText}>
            Contact Parents
          </Text>
        </TouchableOpacity>
      )}

      {/* Player Contact Info */}
      <View style={styles.contactInfo}>
        {player.email && (
          <Text style={styles.contactText}>
            📧 {player.email}
          </Text>
        )}
        {player.phone && (
          <Text style={styles.contactText}>
            📱 {player.phone}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    padding: 24,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    backgroundColor: '#f97316',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  avatarText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  jerseyBadge: {
    backgroundColor: '#9333ea',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  jerseyText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  playerInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  playerName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  position: {
    fontSize: 16,
    color: '#6b7280',
  },
  contactButton: {
    backgroundColor: '#f97316',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  contactButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  contactInfo: {
    gap: 4,
  },
  contactText: {
    color: '#6b7280',
    fontSize: 14,
  },
});