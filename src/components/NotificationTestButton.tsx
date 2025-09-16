import { View, TouchableOpacity, Text } from 'react-native';
import { useNotifications } from '../hooks/useNotifications';

export const NotificationTestButton = () => {
  const { sendLocalNotification, hasPermission, requestPermissions } = useNotifications();

  const handleTestNotification = async () => {
    if (!hasPermission) {
      await requestPermissions();
    }
    
    await sendLocalNotification({
      type: 'message',
      title: '🏀 HoopChat Test',
      body: 'Notification system is working!',
      data: { testMessage: 'Hello from HoopChat!' }
    });
  };

  return (
    <View className="p-4">
      <TouchableOpacity 
        onPress={handleTestNotification}
        className="bg-orange-500 p-3 rounded-lg"
      >
        <Text className="text-white text-center font-semibold">
          Test Notifications 🔔
        </Text>
      </TouchableOpacity>
    </View>
  );
};