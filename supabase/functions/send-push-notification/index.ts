import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PushMessage {
  to: string | string[];
  sound: 'default' | null;
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { to, sound, title, body, data, badge }: PushMessage = await req.json()

    // Validate required fields
    if (!to || !title || !body) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: to, title, body' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Prepare the notification payload for Expo's API
    const messages = Array.isArray(to) 
      ? to.map(token => ({
          to: token,
          sound: sound || 'default',
          title,
          body,
          data: data || {},
          badge,
        }))
      : [{
          to,
          sound: sound || 'default',
          title,
          body,
          data: data || {},
          badge,
        }];

    console.log(`Sending ${messages.length} push notification(s)`)

    // Send to Expo's push notification service
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Expo push API error:', errorText)
      return new Response(
        JSON.stringify({ error: 'Failed to send push notification', details: errorText }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const result = await response.json()
    
    // Check for errors in the response
    const hasErrors = result.data?.some((ticket: any) => ticket.status === 'error')
    
    if (hasErrors) {
      console.error('Some notifications failed:', result.data)
      return new Response(
        JSON.stringify({ 
          error: 'Some notifications failed to send', 
          details: result.data.filter((ticket: any) => ticket.status === 'error')
        }),
        { 
          status: 207, // 207 Multi-Status (partial success)
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Push notifications sent successfully:', result)

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: result,
        messagesSent: messages.length 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Push notification function error:', error)
    
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})