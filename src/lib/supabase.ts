import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database type definitions
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          email: string | null;
          first_name: string | null;
          last_name: string | null;
          phone: string | null;
          team_id: string | null;
          role: 'player' | 'parent' | 'coach' | 'manager' | 'admin';
          notification_preferences: {
            push_notifications: boolean;
            email_notifications: boolean;
            sms_notifications: boolean;
          } | null;
        };
        Insert: {
          id: string;
          created_at?: string;
          updated_at?: string;
          email?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          phone?: string | null;
          team_id?: string | null;
          role?: 'player' | 'parent' | 'coach' | 'manager' | 'admin';
          notification_preferences?: {
            push_notifications: boolean;
            email_notifications: boolean;
            sms_notifications: boolean;
          } | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          email?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          phone?: string | null;
          team_id?: string | null;
          role?: 'player' | 'parent' | 'coach' | 'manager' | 'admin';
          notification_preferences?: {
            push_notifications: boolean;
            email_notifications: boolean;
            sms_notifications: boolean;
          } | null;
        };
      };
    };
  };
};