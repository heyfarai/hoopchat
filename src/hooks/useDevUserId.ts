import { useState, useEffect } from 'react';
import { getDevUserId, getDevUserIdSync, isDevelopmentMode, onUserSwitch } from '../lib/dev-mode';

export const useDevUserId = () => {
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadUserId = async () => {
    setIsLoading(true);
    try {
      if (isDevelopmentMode()) {
        // Use async version for development mode with user switching
        const asyncUserId = await getDevUserId();
        setUserId(asyncUserId);
        console.log('🔄 useDevUserId: Loaded user ID:', asyncUserId);
      } else {
        // Use sync version for production
        setUserId(getDevUserIdSync());
      }
    } catch (error) {
      console.warn('Failed to load dev user ID:', error);
      // Fallback to sync version
      setUserId(getDevUserIdSync());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUserId();
  }, [refreshTrigger]);

  // Listen for user switches
  useEffect(() => {
    const unsubscribe = onUserSwitch(() => {
      console.log('👂 useDevUserId: User switch detected, refreshing...');
      loadUserId();
    });

    return unsubscribe;
  }, []);

  // Expose refresh function for manual refreshes
  const refresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return { userId, isLoading, refresh };
};