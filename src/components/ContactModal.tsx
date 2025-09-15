import { Modal, View, Text, TouchableOpacity, FlatList, Linking } from 'react-native';
import { ParentContact } from '../types';

interface ContactModalProps {
  visible: boolean;
  contacts: ParentContact[];
  onClose: () => void;
}

export function ContactModal({ visible, contacts, onClose }: ContactModalProps) {
  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const handleSMS = (phone: string) => {
    Linking.openURL(`sms:${phone}`);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="bg-white border-b border-gray-200 px-4 py-3 pt-12">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-gray-900">Parent Contacts</Text>
            <TouchableOpacity onPress={onClose}>
              <Text className="text-orange-500 font-semibold">Done</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contacts List */}
        <FlatList
          data={contacts}
          keyExtractor={(item, index) => `${item.name}-${index}`}
          renderItem={({ item }) => (
            <View className="bg-white border-b border-gray-100 px-4 py-4">
              <Text className="text-lg font-semibold text-gray-900 mb-1">
                {item.name}
              </Text>
              {item.relationship && (
                <Text className="text-gray-600 text-sm mb-3 capitalize">
                  {item.relationship.replace('_', ' ')}
                </Text>
              )}
              
              <View className="space-y-2">
                {item.phone && (
                  <View className="flex-row space-x-3">
                    <TouchableOpacity
                      onPress={() => handleCall(item.phone)}
                      className="bg-green-500 rounded-lg px-4 py-2 flex-row items-center"
                    >
                      <Text className="text-white font-semibold">📞 Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleSMS(item.phone)}
                      className="bg-blue-500 rounded-lg px-4 py-2 flex-row items-center"
                    >
                      <Text className="text-white font-semibold">💬 Text</Text>
                    </TouchableOpacity>
                  </View>
                )}
                
                {item.email && (
                  <TouchableOpacity
                    onPress={() => handleEmail(item.email)}
                    className="bg-gray-600 rounded-lg px-4 py-2 self-start"
                  >
                    <Text className="text-white font-semibold">📧 Email</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
          className="flex-1"
        />
      </View>
    </Modal>
  );
}