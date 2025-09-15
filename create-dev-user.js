const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

// Create admin client with service role key to create users
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createDevUser() {
  try {
    console.log('Creating development user...');
    
    // Create a test user for basketball development
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: 'dev.player@hoopchat.test',
      password: 'DevPassword123!',
      email_confirm: true,
      user_metadata: {
        full_name: 'Dev Basketball Player',
        role: 'player'
      }
    });

    if (authError) {
      console.error('Error creating user:', authError);
      return;
    }

    console.log('✅ Development user created successfully!');
    console.log('📧 Email:', authData.user.email);
    console.log('🆔 User ID:', authData.user.id);
    console.log('👤 Name:', authData.user.user_metadata.full_name);
    
    // Now try to create a profile entry if there's a profiles table
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          email: authData.user.email,
          full_name: authData.user.user_metadata.full_name,
          role: 'player',
          created_at: new Date().toISOString()
        }
      ])
      .select()
      .single();

    if (profileError) {
      console.log('ℹ️  Note: Could not create profile (table might not exist yet):', profileError.message);
    } else {
      console.log('✅ Profile created in profiles table');
    }

    return authData.user.id;
    
  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

createDevUser().then(userId => {
  if (userId) {
    console.log('\n🔧 Next steps:');
    console.log(`Add this to your .env.local file:`);
    console.log(`EXPO_PUBLIC_DEV_USER_ID=${userId}`);
    console.log('\n📱 Login credentials for testing:');
    console.log('Email: dev.player@hoopchat.test');
    console.log('Password: DevPassword123!');
  }
});