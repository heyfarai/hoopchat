import { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { useAuth } from './useAuth';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationData {
  type: 'message' | 'event' | 'team' | 'system';
  title: string;
  body: string;
  data?: any;
}

export const useNotifications = () => {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();
  
  const { session } = useAuth();

  // Request permissions and get token
  const requestPermissions = async () => {
    try {
      console.log('🔍 Debug: Checking Expo constants...');
      console.log('🔍 Project ID from constants:', Constants?.expoConfig?.extra?.eas?.projectId);
      console.log('🔍 App slug:', Constants?.expoConfig?.slug);
      console.log('🔍 Owner:', Constants?.expoConfig?.owner);
      console.log('🔍 Is development client:', Constants?.appOwnership);
      
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('❌ Push notification permissions not granted');
        setHasPermission(false);
        return null;
      }
      
      console.log('✅ Push notification permissions granted');
      setHasPermission(true);
      
      // Try to get push token - this will fail in Expo Go for push notifications
      // but we can test local notifications
      try {
        const projectId = Constants?.expoConfig?.extra?.eas?.projectId;
        console.log('🔍 Using project ID:', projectId);
        
        const token = await Notifications.getExpoPushTokenAsync(
          projectId ? { projectId } : undefined
        );
        
        console.log('📱 Expo Push Token:', token.data);
        return token.data;
      } catch (tokenError) {
        console.log('ℹ️  Push tokens not available (expected in Expo Go):', tokenError.message);
        console.log('✅ Local notifications will still work for testing');
        return null;
      }
    } catch (error) {
      console.error('❌ Error in notification setup:', error);
      return null;
    }
  };

  // Initialize notifications on mount
  useEffect(() => {
    let isMounted = true;

    const initializeNotifications = async () => {
      setIsLoading(true);
      
      // Only request permissions if user is authenticated
      if (session) {
        const token = await requestPermissions();
        if (isMounted) {
          setExpoPushToken(token);
        }
      }
      
      if (isMounted) {
        setIsLoading(false);
      }
    };

    initializeNotifications();

    return () => {
      isMounted = false;
    };
  }, [session]);

  // Set up notification listeners
  useEffect(() => {
    // Listen for incoming notifications while app is running
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('📨 Notification received:', notification);
      setNotification(notification);
    });

    // Listen for user interactions with notifications
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notification tapped:', response);
      
      const data = response.notification.request.content.data;
      
      // Handle different notification types
      if (data?.type === 'message' && data?.channelId) {
        // Navigate to specific channel
        console.log('Navigate to channel:', data.channelId);
      } else if (data?.type === 'event' && data?.eventId) {
        // Navigate to specific event
        console.log('Navigate to event:', data.eventId);
      }
    });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);

  // Send local notification (for testing)
  const sendLocalNotification = async (notificationData: NotificationData) => {
    if (!hasPermission) {
      console.log('No notification permissions');
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: notificationData.title,
          body: notificationData.body,
          data: notificationData.data || {},
          sound: 'default',
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending local notification:', error);
    }
  };

  // Send push notification via backend (for production)
  const sendPushNotification = async (
    targetTokens: string[],
    notificationData: NotificationData
  ) => {
    try {
      // This would call your backend to send push notifications
      // For now, just log the data
      console.log('Would send push notification:', {
        to: targetTokens,
        sound: 'default',
        title: notificationData.title,
        body: notificationData.body,
        data: notificationData.data,
      });
      
      // TODO: Implement backend API call
      // const response = await fetch('your-backend/api/send-notification', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     to: targetTokens,
      //     sound: 'default',
      //     title: notificationData.title,
      //     body: notificationData.body,
      //     data: notificationData.data,
      //   }),
      // });
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  };

  // Cancel all scheduled notifications
  const cancelAllNotifications = async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  };

  // Schedule event reminder
  const scheduleEventReminder = async (
    eventTitle: string,
    eventDateTime: Date,
    reminderMinutes: number = 30
  ) => {
    if (!hasPermission) return;

    const reminderTime = new Date(eventDateTime.getTime() - reminderMinutes * 60 * 1000);
    
    if (reminderTime <= new Date()) {
      console.log('Event reminder time has already passed');
      return;
    }

    try {
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🏀 Upcoming Event',
          body: `${eventTitle} starts in ${reminderMinutes} minutes`,
          data: {
            type: 'event',
            eventTitle,
            eventDateTime: eventDateTime.toISOString(),
          },
          sound: 'default',
        },
        trigger: reminderTime,
      });

      console.log(`📅 Scheduled reminder for ${eventTitle}:`, notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling event reminder:', error);
    }
  };

  return {
    // State
    expoPushToken,
    hasPermission,
    isLoading,
    currentNotification: notification,
    
    // Actions
    requestPermissions,
    sendLocalNotification,
    sendPushNotification,
    scheduleEventReminder,
    cancelAllNotifications,
  };
};