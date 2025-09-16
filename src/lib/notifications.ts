import { supabase } from './supabase';
import { isDevelopmentMode } from './dev-mode';

export interface PushNotificationPayload {
  to: string | string[];
  sound: 'default' | null;
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
  channelId?: string;
}

export interface NotificationPreferences {
  messageNotifications: boolean;
  eventReminders: boolean;
  teamAnnouncements: boolean;
  reminderMinutes: number; // Default minutes before event
}

export class NotificationService {
  private static instance: NotificationService;
  
  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  /**
   * Save user's push token to database
   */
  async savePushToken(userId: string, pushToken: string, deviceInfo?: {
    platform: string;
    deviceId?: string;
  }) {
    try {
      const { error } = await supabase
        .from('push_tokens')
        .upsert({
          user_id: userId,
          push_token: pushToken,
          platform: deviceInfo?.platform || 'unknown',
          device_id: deviceInfo?.deviceId,
          is_active: true,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error saving push token:', error);
        return false;
      }

      console.log('✅ Push token saved successfully');
      return true;
    } catch (error) {
      console.error('Error saving push token:', error);
      return false;
    }
  }

  /**
   * Get notification preferences for user
   */
  async getNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    try {
      const { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        // Return defaults if no preferences set
        return {
          messageNotifications: true,
          eventReminders: true,
          teamAnnouncements: true,
          reminderMinutes: 30,
        };
      }

      return {
        messageNotifications: data.message_notifications ?? true,
        eventReminders: data.event_reminders ?? true,
        teamAnnouncements: data.team_announcements ?? true,
        reminderMinutes: data.reminder_minutes ?? 30,
      };
    } catch (error) {
      console.error('Error getting notification preferences:', error);
      // Return defaults on error
      return {
        messageNotifications: true,
        eventReminders: true,
        teamAnnouncements: true,
        reminderMinutes: 30,
      };
    }
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(
    userId: string,
    preferences: Partial<NotificationPreferences>
  ) {
    try {
      const { error } = await supabase
        .from('notification_preferences')
        .upsert({
          user_id: userId,
          message_notifications: preferences.messageNotifications,
          event_reminders: preferences.eventReminders,
          team_announcements: preferences.teamAnnouncements,
          reminder_minutes: preferences.reminderMinutes,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        console.error('Error updating notification preferences:', error);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error updating notification preferences:', error);
      return false;
    }
  }

  /**
   * Send push notification via Supabase Edge Function
   */
  async sendPushNotification(payload: PushNotificationPayload) {
    try {
      let authToken;

      if (isDevelopmentMode()) {
        // Use service role key in development
        authToken = process.env.EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || 
                   process.env.SUPABASE_SERVICE_ROLE_KEY;
        console.log('🔧 Using service role for notifications in development');
      } else {
        // Production: use user's auth token
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          throw new Error('No authenticated session for notifications');
        }
        authToken = session.access_token;
      }

      if (!authToken) {
        throw new Error('No auth token available for notifications');
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/send-push-notification`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to send push notification');
      }

      const result = await response.json();
      console.log('✅ Push notification sent:', result);
      return result;
    } catch (error) {
      console.error('Error sending push notification:', error);
      throw error;
    }
  }

  /**
   * Get push tokens for team members
   */
  async getTeamPushTokens(teamId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('push_tokens')
        .select('push_token')
        .eq('is_active', true)
        .in('user_id', 
          supabase
            .from('team_memberships')
            .select('user_id')
            .eq('sanity_team_id', teamId)
            .eq('is_active', true)
        );

      if (error) {
        console.error('Error getting team push tokens:', error);
        return [];
      }

      return data.map(item => item.push_token);
    } catch (error) {
      console.error('Error getting team push tokens:', error);
      return [];
    }
  }

  /**
   * Send notification to entire team
   */
  async notifyTeam(
    teamId: string,
    title: string,
    body: string,
    data?: Record<string, any>
  ) {
    try {
      const pushTokens = await this.getTeamPushTokens(teamId);
      
      if (pushTokens.length === 0) {
        console.log('No push tokens found for team');
        return;
      }

      await this.sendPushNotification({
        to: pushTokens,
        sound: 'default',
        title,
        body,
        data: {
          type: 'team',
          teamId,
          ...data,
        },
      });

      console.log(`📢 Team notification sent to ${pushTokens.length} devices`);
    } catch (error) {
      console.error('Error sending team notification:', error);
    }
  }

  /**
   * Send message notification (for Stream Chat integration)
   */
  async notifyMessage(
    recipientUserId: string,
    senderName: string,
    messagePreview: string,
    channelId: string,
    channelName?: string
  ) {
    try {
      // Get recipient's push token
      const { data, error } = await supabase
        .from('push_tokens')
        .select('push_token')
        .eq('user_id', recipientUserId)
        .eq('is_active', true);

      if (error || !data || data.length === 0) {
        console.log('No push token found for user:', recipientUserId);
        return;
      }

      // Check if user has message notifications enabled
      const preferences = await this.getNotificationPreferences(recipientUserId);
      if (!preferences.messageNotifications) {
        console.log('Message notifications disabled for user:', recipientUserId);
        return;
      }

      const pushTokens = data.map(item => item.push_token);

      await this.sendPushNotification({
        to: pushTokens,
        sound: 'default',
        title: channelName ? `${senderName} in ${channelName}` : senderName,
        body: messagePreview,
        data: {
          type: 'message',
          channelId,
          senderId: senderName,
        },
      });

      console.log('💬 Message notification sent');
    } catch (error) {
      console.error('Error sending message notification:', error);
    }
  }

  /**
   * Send event reminder notification
   */
  async notifyEventReminder(
    userId: string,
    eventTitle: string,
    eventDateTime: Date,
    minutesUntil: number
  ) {
    try {
      const { data, error } = await supabase
        .from('push_tokens')
        .select('push_token')
        .eq('user_id', userId)
        .eq('is_active', true);

      if (error || !data || data.length === 0) {
        console.log('No push token found for user:', userId);
        return;
      }

      const preferences = await this.getNotificationPreferences(userId);
      if (!preferences.eventReminders) {
        console.log('Event reminders disabled for user:', userId);
        return;
      }

      const pushTokens = data.map(item => item.push_token);

      await this.sendPushNotification({
        to: pushTokens,
        sound: 'default',
        title: '🏀 Event Reminder',
        body: `${eventTitle} starts in ${minutesUntil} minutes`,
        data: {
          type: 'event',
          eventTitle,
          eventDateTime: eventDateTime.toISOString(),
          minutesUntil,
        },
      });

      console.log('⏰ Event reminder sent');
    } catch (error) {
      console.error('Error sending event reminder:', error);
    }
  }

  /**
   * Remove inactive push tokens (cleanup)
   */
  async cleanupInactivePushTokens() {
    try {
      // Remove tokens older than 30 days that haven't been updated
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      
      const { error } = await supabase
        .from('push_tokens')
        .update({ is_active: false })
        .lt('updated_at', thirtyDaysAgo);

      if (error) {
        console.error('Error cleaning up push tokens:', error);
      } else {
        console.log('🧹 Cleaned up inactive push tokens');
      }
    } catch (error) {
      console.error('Error in cleanup:', error);
    }
  }
}

// Export singleton instance
export const notificationService = NotificationService.getInstance();