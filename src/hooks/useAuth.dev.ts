import { useState, useEffect } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { Database } from '../lib/supabase';
import { getDevTeamId, getDevUserId, logDevMode } from '../lib/dev-mode';

type Profile = Database['public']['Tables']['profiles']['Row'];

// Get the actual dev user ID from environment
const getActualDevUserId = () => getDevUserId() || 'dev-user-123';

// Mock user for development
const createMockUser = (): User => ({
  id: getActualDevUserId(),
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: new Date().toISOString(),
  email: 'dev.player@hoopchat.test',
  phone: '+1234567890',
  confirmation_sent_at: new Date().toISOString(),
  confirmed_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
  phone_confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  role: 'authenticated',
  updated_at: new Date().toISOString(),
});

// Mock session for development
const createMockSession = (): Session => {
  const mockUser = createMockUser();
  return {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
    user: mockUser,
  };
};

// Mock profile for development - this will be replaced by actual profile data
const createMockProfile = (): Profile => ({
  id: getActualDevUserId(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  email: 'dev.player@hoopchat.test',
  first_name: 'Dev',
  last_name: 'Player',
  phone: '+1234567890',
  team_id: getDevTeamId() || null,
  role: 'player',
  sanity_player_id: null,
});

export function useAuthDev() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Log that we're in dev mode
    logDevMode();
    
    // Simulate loading delay
    const timer = setTimeout(() => {
      const session = createMockSession();
      const user = createMockUser();
      const profile = createMockProfile();
      
      setSession(session);
      setUser(user);
      setProfile(profile);
      setLoading(false);
      console.log('🚀 Dev auth: Mock user authenticated with ID:', user.id);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const signInWithMagicLink = async (email: string) => {
    console.log('🚀 Dev auth: Mock magic link sent to', email);
    // In dev mode, this would be a no-op or just log
  };

  const signInWithOTP = async (phone: string) => {
    console.log('🚀 Dev auth: Mock OTP sent to', phone);
    // In dev mode, this would be a no-op or just log
  };

  const verifyOTP = async (token: string, type: 'email' | 'sms', contact: string) => {
    console.log('🚀 Dev auth: Mock OTP verified', { token, type, contact });
    // In dev mode, this would be a no-op or just log
  };

  const signOut = async () => {
    console.log('🚀 Dev auth: Mock sign out');
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  return {
    session,
    user,
    profile,
    loading,
    signInWithMagicLink,
    signInWithOTP,
    verifyOTP,
    signOut,
  };
}