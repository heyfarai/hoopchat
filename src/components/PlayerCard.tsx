import { View, Text, TouchableOpacity } from 'react-native';
import { SanityPlayer, ParentContact } from '../types';

interface PlayerCardProps {
  player: SanityPlayer;
  onContactPress: (contacts: ParentContact[]) => void;
}

export function PlayerCard({ player, onContactPress }: PlayerCardProps) {
  const { firstName, lastName, position, jerseyNumber, parentContacts } = player;
  
  const hasParentContacts = parentContacts && parentContacts.length > 0;

  return (
    <View className="bg-white rounded-xl shadow-lg p-6 mx-4 my-2">
      {/* Player Avatar Placeholder */}
      <View className="items-center mb-4">
        <View className="w-20 h-20 bg-orange-500 rounded-full items-center justify-center mb-2">
          <Text className="text-white text-2xl font-bold">
            {firstName[0]}{lastName[0]}
          </Text>
        </View>
        {jerseyNumber && (
          <View className="bg-purple-600 rounded-full px-3 py-1">
            <Text className="text-white text-sm font-bold">#{jerseyNumber}</Text>
          </View>
        )}
      </View>

      {/* Player Info */}
      <View className="items-center mb-4">
        <Text className="text-xl font-bold text-gray-900 mb-1">
          {firstName} {lastName}
        </Text>
        {position && (
          <Text className="text-gray-600 text-base">
            {position}
          </Text>
        )}
      </View>

      {/* Contact Button */}
      {hasParentContacts && (
        <TouchableOpacity
          onPress={() => onContactPress(parentContacts)}
          className="bg-orange-500 rounded-lg py-3 px-6 items-center"
        >
          <Text className="text-white font-semibold">
            Contact Parents
          </Text>
        </TouchableOpacity>
      )}

      {/* Player Contact Info */}
      <View className="mt-4 space-y-1">
        {player.email && (
          <Text className="text-gray-600 text-sm">
            📧 {player.email}
          </Text>
        )}
        {player.phone && (
          <Text className="text-gray-600 text-sm">
            📱 {player.phone}
          </Text>
        )}
      </View>
    </View>
  );
}