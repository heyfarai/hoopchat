import { useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, Database } from '../lib/supabase';
import { getAuthRedirectUrl, getAuthDebugInfo } from '../lib/auth-config';
import { isDevelopmentMode } from '../lib/dev-mode';
import { useAuthDev } from './useAuth.dev';
import { UserProfile } from '../types';

type Profile = Database['public']['Tables']['profiles']['Row'];

function useAuthProduction() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // Profile doesn't exist, this is expected for new users
          console.log('Profile not found for user, this is normal for new users:', userId);
          setProfile(null);
        } else {
          console.warn('Error loading profile:', error.message);
          setProfile(null);
        }
      } else {
        setProfile(data);
      }
    } catch (error) {
      console.warn('Error loading profile, continuing without profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const signInWithMagicLink = async (email: string) => {
    const redirectUrl = getAuthRedirectUrl();
    
    console.log('Auth debug info:', getAuthDebugInfo());
    console.log('Sending magic link with redirect URL:', redirectUrl);
      
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) throw error;
  };

  const signInWithOTP = async (phone: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        channel: 'sms',
      },
    });

    if (error) throw error;
  };

  const verifyOTP = async (token: string, type: 'email' | 'sms', contact: string) => {
    if (type === 'email') {
      const { error } = await supabase.auth.verifyOtp({
        token,
        type: 'email',
        email: contact,
      });
      if (error) throw error;
    } else {
      const { error } = await supabase.auth.verifyOtp({
        token,
        type: 'sms',
        phone: contact,
      });
      if (error) throw error;
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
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

// Export the appropriate auth hook based on development mode
export function useAuth() {
  if (isDevelopmentMode()) {
    return useAuthDev();
  }
  return useAuthProduction();
}