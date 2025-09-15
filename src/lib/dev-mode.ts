/**
 * Development mode utilities
 */

export const isDevelopmentMode = (): boolean => {
  return process.env.EXPO_PUBLIC_DEV_MODE === 'true';
};

export const getDevTeamId = (): string | undefined => {
  return process.env.EXPO_PUBLIC_DEV_TEAM_ID;
};

export const getDevSeasonId = (): string | undefined => {
  return process.env.EXPO_PUBLIC_ACTIVE_SEASON_ID;
};

export const getDevUserId = (): string | undefined => {
  return process.env.EXPO_PUBLIC_DEV_USER_UID;
};

export const logDevMode = () => {
  if (isDevelopmentMode()) {
    console.log('🚀 Development mode active');
    console.log('📱 Team ID:', getDevTeamId());
    console.log('🏀 Season ID:', getDevSeasonId());
    console.log('👤 User ID:', getDevUserId());
  }
};