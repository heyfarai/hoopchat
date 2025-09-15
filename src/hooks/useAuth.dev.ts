import { useState, useEffect } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { Database } from '../lib/supabase';
import { getDevTeamId, logDevMode } from '../lib/dev-mode';

type Profile = Database['public']['Tables']['profiles']['Row'];

// Mock user for development
const mockUser: User = {
  id: 'dev-user-123',
  app_metadata: {},
  user_metadata: {},
  aud: 'authenticated',
  created_at: new Date().toISOString(),
  email: 'dev@hoopchat.com',
  phone: '+1234567890',
  confirmation_sent_at: new Date().toISOString(),
  confirmed_at: new Date().toISOString(),
  email_confirmed_at: new Date().toISOString(),
  phone_confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  role: 'authenticated',
  updated_at: new Date().toISOString(),
};

// Mock session for development
const mockSession: Session = {
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  token_type: 'bearer',
  user: mockUser,
};

// Mock profile for development
const mockProfile: Profile = {
  id: 'dev-user-123',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  email: 'dev@hoopchat.com',
  first_name: 'Dev',
  last_name: 'User',
  phone: '+1234567890',
  team_id: getDevTeamId() || null,
  role: 'parent',
  notification_preferences: {
    push_notifications: true,
    email_notifications: true,
    sms_notifications: false,
  },
};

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
      setSession(mockSession);
      setUser(mockUser);
      setProfile(mockProfile);
      setLoading(false);
      console.log('🚀 Dev auth: Mock user authenticated');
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