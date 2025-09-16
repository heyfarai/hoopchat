-- Create user roles enum
CREATE TYPE user_role_enum AS ENUM ('player', 'coach', 'staff', 'guardian');

-- Create guardian relationship types enum  
CREATE TYPE guardian_type_enum AS ENUM ('parent', 'family_member', 'coach', 'staff_member', 'emergency_contact');

-- Create team role enum
CREATE TYPE team_role_enum AS ENUM ('player', 'coach', 'assistant_coach', 'manager', 'admin');

-- Create profiles table extending Supabase auth
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  role user_role_enum NOT NULL,
  sanity_player_id TEXT, -- Links to Sanity player document
  jersey_number INTEGER,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create guardian relationships table
CREATE TABLE guardian_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  relationship_type guardian_type_enum NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(guardian_id, player_id)
);

-- Create team memberships table (many-to-many)
CREATE TABLE team_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sanity_team_id TEXT NOT NULL, -- References team in Sanity
  role team_role_enum NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, sanity_team_id, role)
);

-- Update the existing event_rsvps table to reference the new profiles
DROP TABLE IF EXISTS event_rsvps;

CREATE TABLE event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sanity_event_id TEXT NOT NULL, -- References event in Sanity
  response rsvp_response_enum NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, sanity_event_id)
);

-- Create invitations table for team join workflow
CREATE TABLE invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  sanity_team_id TEXT NOT NULL,
  invited_by UUID REFERENCES profiles(id),
  role team_role_enum NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_sanity_player_id ON profiles(sanity_player_id);
CREATE INDEX idx_team_memberships_user_team ON team_memberships(user_id, sanity_team_id);
CREATE INDEX idx_team_memberships_team ON team_memberships(sanity_team_id);
CREATE INDEX idx_event_rsvps_user_event ON event_rsvps(user_id, sanity_event_id);
CREATE INDEX idx_event_rsvps_event ON event_rsvps(sanity_event_id);
CREATE INDEX idx_guardian_relationships_guardian ON guardian_relationships(guardian_id);
CREATE INDEX idx_guardian_relationships_player ON guardian_relationships(player_id);
CREATE INDEX idx_invitations_token ON invitations(token);
CREATE INDEX idx_invitations_email ON invitations(email);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE guardian_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view teammates profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM team_memberships tm1
      JOIN team_memberships tm2 ON tm1.sanity_team_id = tm2.sanity_team_id
      WHERE tm1.user_id = auth.uid() AND tm2.user_id = profiles.id
        AND tm1.is_active = true AND tm2.is_active = true
    )
  );

-- RLS Policies for team memberships
CREATE POLICY "Users can view team memberships for their teams" ON team_memberships
  FOR SELECT USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM team_memberships tm
      WHERE tm.user_id = auth.uid() AND tm.sanity_team_id = team_memberships.sanity_team_id
        AND tm.is_active = true
    )
  );

CREATE POLICY "Team admins can manage memberships" ON team_memberships
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM team_memberships tm
      WHERE tm.user_id = auth.uid() AND tm.sanity_team_id = team_memberships.sanity_team_id
        AND tm.role IN ('admin', 'coach') AND tm.is_active = true
    )
  );

-- RLS Policies for event RSVPs
CREATE POLICY "Users can manage their own RSVPs" ON event_rsvps
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Team members can view team event RSVPs" ON event_rsvps
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM team_memberships tm
      WHERE tm.user_id = auth.uid() AND tm.is_active = true
      -- Note: We'll need to join with Sanity events to get team_id
    )
  );

-- RLS Policies for guardian relationships  
CREATE POLICY "Users can view their guardian relationships" ON guardian_relationships
  FOR SELECT USING (guardian_id = auth.uid() OR player_id = auth.uid());

CREATE POLICY "Guardians can manage their relationships" ON guardian_relationships
  FOR ALL USING (guardian_id = auth.uid());

-- RLS Policies for invitations
CREATE POLICY "Anyone can view invitations by token" ON invitations
  FOR SELECT USING (true);

CREATE POLICY "Team admins can create invitations" ON invitations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM team_memberships tm
      WHERE tm.user_id = auth.uid() AND tm.sanity_team_id = invitations.sanity_team_id
        AND tm.role IN ('admin', 'coach') AND tm.is_active = true
    )
  );

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'player')::user_role_enum
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_rsvps_updated_at
  BEFORE UPDATE ON event_rsvps
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();