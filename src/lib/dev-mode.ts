/**
 * Development mode utilities
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export const isDevelopmentMode = (): boolean => {
  return process.env.EXPO_PUBLIC_DEV_MODE === 'true';
};

export const getDevTeamId = (): string | undefined => {
  return process.env.EXPO_PUBLIC_DEV_TEAM_ID;
};

export const getDevSeasonId = (): string | undefined => {
  return process.env.EXPO_PUBLIC_ACTIVE_SEASON_ID;
};

// Available dev users
export const DEV_USERS = {
  player: process.env.EXPO_PUBLIC_DEV_USER_UID || '',
  coach: process.env.EXPO_PUBLIC_DEV_COACH_UID || 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
};

const DEV_USER_STORAGE_KEY = 'dev_active_user';

export const getDevUserId = async (): Promise<string | undefined> => {
  if (!isDevelopmentMode()) {
    return process.env.EXPO_PUBLIC_DEV_USER_UID;
  }
  
  try {
    const activeUser = await AsyncStorage.getItem(DEV_USER_STORAGE_KEY);
    if (activeUser && DEV_USERS[activeUser as keyof typeof DEV_USERS]) {
      return DEV_USERS[activeUser as keyof typeof DEV_USERS];
    }
    // Default to player
    return DEV_USERS.player;
  } catch (error) {
    console.warn('Failed to get active dev user, using default:', error);
    return DEV_USERS.player;
  }
};

// Synchronous version - now properly handles user switching
export const getDevUserIdSync = (): string | undefined => {
  // In development mode, we need to use async storage, but since this is sync,
  // we'll return the default and let components use the async version
  if (isDevelopmentMode()) {
    // Return default for now, components should use useDevUserId hook
    return DEV_USERS.player;
  }
  return process.env.EXPO_PUBLIC_DEV_USER_UID;
};

// Simple event emitter for user switches
const userSwitchListeners: Array<() => void> = [];

export const onUserSwitch = (callback: () => void) => {
  userSwitchListeners.push(callback);
  // Return cleanup function
  return () => {
    const index = userSwitchListeners.indexOf(callback);
    if (index > -1) {
      userSwitchListeners.splice(index, 1);
    }
  };
};

const notifyUserSwitch = () => {
  userSwitchListeners.forEach(callback => callback());
};

export const setActiveDevUser = async (userType: keyof typeof DEV_USERS): Promise<void> => {
  if (!isDevelopmentMode()) return;
  
  try {
    await AsyncStorage.setItem(DEV_USER_STORAGE_KEY, userType);
    console.log(`🔄 Switched to ${userType}:`, DEV_USERS[userType]);
    // Notify all listeners that user has switched
    notifyUserSwitch();
  } catch (error) {
    console.error('Failed to set active dev user:', error);
  }
};

export const getActiveDevUserType = async (): Promise<keyof typeof DEV_USERS> => {
  if (!isDevelopmentMode()) return 'player';
  
  try {
    const activeUser = await AsyncStorage.getItem(DEV_USER_STORAGE_KEY);
    return (activeUser as keyof typeof DEV_USERS) || 'player';
  } catch (error) {
    console.warn('Failed to get active user type:', error);
    return 'player';
  }
};

export const logDevMode = async () => {
  if (isDevelopmentMode()) {
    const userId = await getDevUserId();
    const userType = await getActiveDevUserType();
    console.log('🚀 Development mode active');
    console.log('📱 Team ID:', getDevTeamId());
    console.log('🏀 Season ID:', getDevSeasonId());
    console.log('👤 Active User:', userType, userId);
    console.log('🎭 Available users:', DEV_USERS);
  }
};