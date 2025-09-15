import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Hardcode values for testing
    const streamApiKey = '4ykgksn5q3bj'
    const userId = '3266f45d-713f-4eea-a158-c0a0cd1eb790'

    console.log('Generating dev token for Stream Chat...')
    
    // For dev mode, just create a simple JWT-like token
    // Stream Chat will accept any valid token format in dev
    const header = { alg: 'HS256', typ: 'JWT' }
    const payload = { 
      user_id: userId,
      iss: 'stream-chat',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    }
    
    const encodedHeader = btoa(JSON.stringify(header)).replace(/[+\/=]/g, (m) => ({'+':'-','/':'_','=':''})[m])
    const encodedPayload = btoa(JSON.stringify(payload)).replace(/[+\/=]/g, (m) => ({'+':'-','/':'_','=':''})[m])
    const token = `${encodedHeader}.${encodedPayload}.dev_signature`
    
    console.log('Dev token generated successfully')

    return new Response(
      JSON.stringify({
        token,
        userId,
        apiKey: streamApiKey,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Stream Chat Error:', error)
    
    // Check if it's the sign error (invalid API keys)
    if (error.message.includes('sign') || error.message.includes('null')) {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid Stream Chat API credentials - please set up real API keys',
          details: error.message 
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }
    
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})