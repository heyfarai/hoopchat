import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useNotifications } from '../hooks/useNotifications';
import { useEnhancedUserProfile } from '../hooks/useEnhancedUserProfile';
import { useDevUserId } from '../hooks/useDevUserId';
import { notificationService } from '../lib/notifications';

export const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
  const { userId } = useDevUserId();
  const { data: userProfile } = useEnhancedUserProfile(userId);
  const {
    expoPushToken,
    hasPermission,
    requestPermissions,
  } = useNotifications();

  // Save push token when user profile and token are available
  useEffect(() => {
    if (userProfile && expoPushToken) {
      notificationService.savePushToken(
        userProfile.id,
        expoPushToken,
        {
          platform: Platform.OS,
          deviceId: expoPushToken, // Using token as device ID for simplicity
        }
      ).catch(console.error);
    }
  }, [userProfile, expoPushToken]);

  // Request permissions when user profile is available but we don't have them
  useEffect(() => {
    if (userProfile && !hasPermission) {
      requestPermissions().catch(console.error);
    }
  }, [userProfile, hasPermission, requestPermissions]);

  return <>{children}</>;
};