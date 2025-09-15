import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { StreamChat } from 'https://esm.sh/stream-chat@8.40.8'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Check if this is a service role request (for development)
    const authHeader = req.headers.get('Authorization');
    // For now, check if request has a body with userId (indicates development mode)
    let requestBody: any = {};
    let isServiceRole = false;
    
    try {
      requestBody = await req.json();
      isServiceRole = requestBody.hasOwnProperty('userId'); // Development mode sends explicit userId
      console.log('Request body received:', Object.keys(requestBody));
      console.log('Is development mode (service role)?', isServiceRole);
    } catch (e) {
      console.log('No JSON body provided - assuming production mode');
      isServiceRole = false;
    }
    
    let userId: string;
    let profile: any;

    if (isServiceRole) {
      // Development mode: Use the user ID from request body or default dev user
      userId = requestBody.userId || Deno.env.get('DEV_USER_UID') || '3266f45d-713f-4eea-a158-c0a0cd1eb790';
      
      console.log('Service role request - using dev user ID:', userId);
      
      // Get user profile directly with service role permissions
      const { data: profileData, error: profileError } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (profileError || !profileData) {
        return new Response(
          JSON.stringify({ error: 'User profile not found in development mode' }),
          {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        )
      }
      
      profile = profileData;
    } else {
      // Production mode: Get user from JWT token
      const {
        data: { user },
        error: authError,
      } = await supabaseClient.auth.getUser()

      if (authError || !user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        )
      }

      userId = user.id;
      
      // Get user profile to ensure they exist and have team access
      const { data: profileData, error: profileError } = await supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profileError || !profileData) {
        return new Response(
          JSON.stringify({ error: 'User profile not found' }),
          {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        )
      }
      
      profile = profileData;
    }

    // Initialize Stream Chat server client
    const streamApiKey = Deno.env.get('STREAM_API_KEY') || '4ykgksn5q3bj'
    const streamSecretKey = Deno.env.get('STREAM_SECRET_KEY') || '9bads7u34pph47zcjyvh83x9upd9v9qz79vwg8rpvaz99nca787n7dsc2k4k7yt4'

    console.log('Stream API Key:', streamApiKey)
    console.log('Stream Secret Key length:', streamSecretKey?.length)

    if (!streamApiKey || !streamSecretKey) {
      console.log('Missing Stream Chat configuration')
      return new Response(
        JSON.stringify({ error: 'Stream Chat configuration missing' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    console.log('Creating StreamChat client...')
    const serverClient = StreamChat.getInstance(streamApiKey, streamSecretKey)
    console.log('StreamChat client created successfully')

    // Generate Stream Chat token for the user
    const streamToken = serverClient.createToken(userId)

    console.log('Generated Stream Chat token for user:', userId);

    // Return the token along with user info
    return new Response(
      JSON.stringify({
        token: streamToken,
        userId: userId,
        teamId: profile.team_id,
        apiKey: streamApiKey,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Stream Chat token generation error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})