import { View, Text, TouchableOpacity } from 'react-native';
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
      className="bg-white border-b border-gray-200 px-4 py-3 flex-row items-center"
      activeOpacity={0.7}
    >
      {/* Avatar */}
      <View className="w-12 h-12 bg-orange-500 rounded-full items-center justify-center mr-3">
        <Text className="text-white text-sm font-bold">
          {firstName[0]}{lastName[0]}
        </Text>
      </View>

      {/* Player Info */}
      <View className="flex-1 mr-3">
        <View className="flex-row items-center mb-1">
          <Text className="text-lg font-semibold text-gray-900 mr-2">
            {firstName} {lastName}
          </Text>
          {jerseyNumber && (
            <View className="bg-purple-600 rounded px-2 py-1">
              <Text className="text-white text-xs font-bold">#{jerseyNumber}</Text>
            </View>
          )}
        </View>
        
        {position && (
          <Text className="text-gray-600 text-sm">
            {position}
          </Text>
        )}
        
        <View className="flex-row space-x-4 mt-1">
          {player.email && (
            <Text className="text-gray-500 text-xs">
              📧 {player.email}
            </Text>
          )}
          {player.phone && (
            <Text className="text-gray-500 text-xs">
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
          className="bg-orange-500 rounded-lg px-3 py-2"
        >
          <Text className="text-white text-xs font-semibold">
            Contact
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}