import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SanityPlayer, ParentContact } from '../types';

interface PlayerListItemProps {
  player: SanityPlayer;
  onContactPress: (contacts: ParentContact[]) => void;
  onPlayerPress?: (player: SanityPlayer) => void;
}

export function PlayerListItem({ player, onContactPress, onPlayerPress }: PlayerListItemProps) {
  const { firstName, lastName, position, jerseyNumber, parentContacts } = player;
  
  const hasParentContacts = parentContacts && parentContacts.length > 0;

  return (
    <TouchableOpacity 
      onPress={() => onPlayerPress?.(player)}
      style={styles.container}
      activeOpacity={0.7}
    >
      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {firstName?.[0] || 'N'}{lastName?.[0] || 'A'}
        </Text>
      </View>

      {/* Player Info */}
      <View style={styles.playerInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.playerName}>
            {firstName || 'Unknown'} {lastName || 'Player'}
          </Text>
          {jerseyNumber !== undefined && jerseyNumber !== null && (
            <View style={styles.jerseyBadge}>
              <Text style={styles.jerseyText}>#{jerseyNumber}</Text>
            </View>
          )}
        </View>
        
        {position && (
          <Text style={styles.position}>
            {position}
          </Text>
        )}
        
        <View style={styles.contactRow}>
          {player.email && (
            <Text style={styles.contactInfo}>
              📧 {player.email}
            </Text>
          )}
          {player.phone && (
            <Text style={styles.contactInfo}>
              📱 {player.phone}
            </Text>
          )}
        </View>
      </View>

      {/* Contact Button */}
      {hasParentContacts && (
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            onContactPress(parentContacts);
          }}
          style={styles.contactButton}
        >
          <Text style={styles.contactButtonText}>
            Contact
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: '#f97316',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  playerInfo: {
    flex: 1,
    marginRight: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  playerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  jerseyBadge: {
    backgroundColor: '#9333ea',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  jerseyText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  position: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    gap: 16,
  },
  contactInfo: {
    fontSize: 12,
    color: '#9ca3af',
  },
  contactButton: {
    backgroundColor: '#f97316',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
});