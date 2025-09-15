import { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, ScrollView } from 'react-native';
import { useTeamPlayers } from '../../hooks/useTeamPlayers';
import { PlayerCard } from '../../components/PlayerCard';
import { PlayerListItem } from '../../components/PlayerListItem';
import { ContactModal } from '../../components/ContactModal';
import { PlayerDetailModal } from '../../components/PlayerDetailModal';
import { ParentContact, SanityPlayer } from '../../types';
import { getDevTeamId } from '../../lib/dev-mode';

type ViewMode = 'cards' | 'list';

export default function RosterTab() {
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [selectedContacts, setSelectedContacts] = useState<ParentContact[]>([]);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<SanityPlayer | null>(null);
  const [playerDetailVisible, setPlayerDetailVisible] = useState(false);

  // Get team ID from environment variable
  const teamId = getDevTeamId();
  const { data: players = [], isLoading, error } = useTeamPlayers(teamId || '');

  const handleContactPress = (contacts: ParentContact[]) => {
    setSelectedContacts(contacts);
    setContactModalVisible(true);
  };

  const handlePlayerPress = (player: SanityPlayer) => {
    setSelectedPlayer(player);
    setPlayerDetailVisible(true);
  };

  const closeContactModal = () => {
    setContactModalVisible(false);
    setSelectedContacts([]);
  };

  const closePlayerDetailModal = () => {
    setPlayerDetailVisible(false);
    setSelectedPlayer(null);
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#f97316" />
        <Text className="mt-2 text-gray-600">Loading roster...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-4">
        <Text className="text-xl font-bold text-gray-900 mb-2">Error Loading Roster</Text>
        <Text className="text-gray-600 text-center">
          Unable to load team roster. Please check your connection and try again.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-3 pt-12">
        <View className="flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Team Roster</Text>
          
          {/* View Toggle */}
          <View className="flex-row bg-gray-100 rounded-lg p-1">
            <TouchableOpacity
              onPress={() => setViewMode('cards')}
              className={`px-4 py-2 rounded-md ${
                viewMode === 'cards' ? 'bg-orange-500' : 'bg-transparent'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  viewMode === 'cards' ? 'text-white' : 'text-gray-600'
                }`}
              >
                Cards
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => setViewMode('list')}
              className={`px-4 py-2 rounded-md ${
                viewMode === 'list' ? 'bg-orange-500' : 'bg-transparent'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  viewMode === 'list' ? 'text-white' : 'text-gray-600'
                }`}
              >
                List
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <Text className="text-gray-600 mt-1">
          {players.length} {players.length === 1 ? 'player' : 'players'}
        </Text>
      </View>

      {/* Content */}
      {players.length === 0 ? (
        <View className="flex-1 items-center justify-center px-4">
          <Text className="text-xl font-bold text-gray-900 mb-2">No Players Found</Text>
          <Text className="text-gray-600 text-center">
            This team doesn't have any players yet. Check back later or contact your coach.
          </Text>
        </View>
      ) : viewMode === 'cards' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={320}
          decelerationRate="fast"
          style={{ flex: 1, paddingTop: 16 }}
        >
          {players.map((player) => (
            <View key={player._id} style={{ width: 320 }}>
              <PlayerCard
                player={player}
                onContactPress={handleContactPress}
                onPlayerPress={handlePlayerPress}
              />
            </View>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          data={players}
          keyExtractor={(player) => player._id}
          renderItem={({ item }) => (
            <PlayerListItem
              player={item}
              onContactPress={handleContactPress}
              onPlayerPress={handlePlayerPress}
            />
          )}
          className="flex-1"
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Contact Modal */}
      <ContactModal
        visible={contactModalVisible}
        contacts={selectedContacts}
        onClose={closeContactModal}
      />

      {/* Player Detail Modal */}
      <PlayerDetailModal
        visible={playerDetailVisible}
        player={selectedPlayer}
        onClose={closePlayerDetailModal}
      />
    </View>
  );
}