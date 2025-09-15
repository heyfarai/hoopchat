import { Modal, View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SanityPlayer, ParentContact } from '../types';

interface PlayerDetailModalProps {
  visible: boolean;
  player: SanityPlayer | null;
  onClose: () => void;
}

export function PlayerDetailModal({ visible, player, onClose }: PlayerDetailModalProps) {
  if (!player) return null;

  const { firstName, lastName, position, jerseyNumber, parentContacts, email, phone } = player;
  const hasParentContacts = parentContacts && parentContacts.length > 0;

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleEmail = (emailAddress: string) => {
    Linking.openURL(`mailto:${emailAddress}`);
  };

  const handleSMS = (phoneNumber: string) => {
    Linking.openURL(`sms:${phoneNumber}`);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white border-b border-gray-200 px-4 py-3 pt-12">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-gray-900">Player Details</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-orange-500 font-semibold text-lg">Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1">
          {/* Player Profile Card */}
          <View className="bg-white mx-4 mt-4 rounded-xl shadow-sm p-6">
            {/* Avatar and Basic Info */}
            <View className="items-center mb-6">
              <View className="w-24 h-24 bg-orange-500 rounded-full items-center justify-center mb-3">
                <Text className="text-white text-3xl font-bold">
                  {firstName[0]}{lastName[0]}
                </Text>
              </View>
              
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                {firstName} {lastName}
              </Text>
              
              <View className="flex-row items-center space-x-3">
                {position && (
                  <Text className="text-lg text-gray-600">
                    {position}
                  </Text>
                )}
                {jerseyNumber && (
                  <View className="bg-purple-600 rounded-full px-3 py-1">
                    <Text className="text-white text-sm font-bold">#{jerseyNumber}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Player Direct Contact */}
            {(email || phone) && (
              <>
                <View className="border-t border-gray-200 pt-4 mb-4">
                  <Text className="text-lg font-semibold text-gray-900 mb-3">
                    Direct Contact
                  </Text>
                  
                  <View className="space-y-3">
                    {phone && (
                      <View className="flex-row items-center justify-between">
                        <Text className="text-gray-700 flex-1">📱 {phone}</Text>
                        <View className="flex-row space-x-2">
                          <TouchableOpacity
                            onPress={() => handleCall(phone)}
                            className="bg-green-500 rounded-lg px-3 py-2"
                          >
                            <Text className="text-white font-semibold text-sm">Call</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => handleSMS(phone)}
                            className="bg-blue-500 rounded-lg px-3 py-2"
                          >
                            <Text className="text-white font-semibold text-sm">Text</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    )}
                    
                    {email && (
                      <View className="flex-row items-center justify-between">
                        <Text className="text-gray-700 flex-1">📧 {email}</Text>
                        <TouchableOpacity
                          onPress={() => handleEmail(email)}
                          className="bg-gray-600 rounded-lg px-3 py-2"
                        >
                          <Text className="text-white font-semibold text-sm">Email</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              </>
            )}

            {/* Parent/Guardian Contacts */}
            {hasParentContacts && (
              <View className="border-t border-gray-200 pt-4">
                <Text className="text-lg font-semibold text-gray-900 mb-3">
                  Parent/Guardian Contacts
                </Text>
                
                <View className="space-y-4">
                  {parentContacts.map((contact, index) => (
                    <View key={`${contact.name}-${index}`} className="bg-gray-50 rounded-lg p-4">
                      <View className="flex-row items-center justify-between mb-2">
                        <Text className="text-lg font-semibold text-gray-900">
                          {contact.name}
                        </Text>
                        {contact.isPrimary && (
                          <View className="bg-orange-500 rounded px-2 py-1">
                            <Text className="text-white text-xs font-bold">PRIMARY</Text>
                          </View>
                        )}
                      </View>
                      
                      {contact.relationship && (
                        <Text className="text-gray-600 text-sm mb-3 capitalize">
                          {contact.relationship.replace('_', ' ')}
                        </Text>
                      )}
                      
                      <View className="space-y-2">
                        {contact.phone && (
                          <View className="flex-row items-center justify-between">
                            <Text className="text-gray-700 flex-1">📱 {contact.phone}</Text>
                            <View className="flex-row space-x-2">
                              <TouchableOpacity
                                onPress={() => handleCall(contact.phone)}
                                className="bg-green-500 rounded-lg px-3 py-1"
                              >
                                <Text className="text-white font-semibold text-xs">Call</Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => handleSMS(contact.phone)}
                                className="bg-blue-500 rounded-lg px-3 py-1"
                              >
                                <Text className="text-white font-semibold text-xs">Text</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        )}
                        
                        {contact.email && (
                          <View className="flex-row items-center justify-between">
                            <Text className="text-gray-700 flex-1">📧 {contact.email}</Text>
                            <TouchableOpacity
                              onPress={() => handleEmail(contact.email)}
                              className="bg-gray-600 rounded-lg px-3 py-1"
                            >
                              <Text className="text-white font-semibold text-xs">Email</Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* Bottom Spacing */}
          <View className="h-8" />
        </ScrollView>
      </View>
    </Modal>
  );
}