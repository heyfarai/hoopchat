import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Get the appropriate redirect URL for magic link authentication
 * Handles development vs production environments and web vs mobile platforms
 */
export const getAuthRedirectUrl = (): string => {
  if (Platform.OS === "web") {
    // Web development server
    if (__DEV__) {
      return "http://localhost:8081/auth/callback";
    }
    // Production web URL - update this with your actual domain
    return "https://yourdomain.com/auth/callback";
  }

  // For mobile development, always use exp:// scheme
  if (__DEV__) {
    // Try to get the host from expoConfig first
    const expoConfig = Constants.expoConfig;
    if (expoConfig?.hostUri) {
      return `exp://${expoConfig.hostUri}/--/auth/callback`;
    }

    // Fallback using detected network IP
    return `exp://192.168.1.233:8081/--/auth/callback`;
  }

  // For production builds, use custom scheme
  return "hoopchat://auth/callback";
};

/**
 * Check if we're running in Expo Go (development)
 */
export const isExpoGo = (): boolean => {
  // For development, assume we're in Expo Go if we're in dev mode
  // and don't have a custom bundle identifier
  if (__DEV__) {
    const bundleId = Constants.expoConfig?.ios?.bundleIdentifier;
    // If bundle ID is the default Expo Go one or undefined, we're in Expo Go
    return !bundleId || bundleId === "host.exp.exponent";
  }
  return false;
};

/**
 * Get debug info for troubleshooting auth issues
 */
export const getAuthDebugInfo = () => {
  return {
    platform: Platform.OS,
    isDev: __DEV__,
    isExpoGo: isExpoGo(),
    redirectUrl: getAuthRedirectUrl(),
    executionEnvironment: Constants.executionEnvironment,
    expoVersion: Constants.expoVersion,
  };
};
