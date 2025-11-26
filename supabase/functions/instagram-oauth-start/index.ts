import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { organizacion_id } = await req.json();

    if (!organizacion_id) {
      return new Response(
        JSON.stringify({ error: 'organizacion_id es requerido' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const metaAppId = Deno.env.get('META_APP_ID');
    const redirectBaseUrl = Deno.env.get('VITE_META_REDIRECT_BASE_URL');

    if (!metaAppId || !redirectBaseUrl) {
      console.error('Variables de entorno faltantes:', { metaAppId: !!metaAppId, redirectBaseUrl: !!redirectBaseUrl });
      return new Response(
        JSON.stringify({ error: 'Configuración de Meta incompleta' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const redirectUri = `${redirectBaseUrl}/oauth/instagram/callback`;
    const state = btoa(JSON.stringify({ organizacion_id: organizacion_id }));
    
    // Scopes necesarios para Instagram Business
    const scopes = [
      'instagram_basic',
      'instagram_manage_messages',
      'pages_show_list',
      'pages_read_engagement',
      'pages_manage_metadata',
      'business_management'
    ].join(',');

    const authUrl = new URL('https://www.facebook.com/v18.0/dialog/oauth');
    authUrl.searchParams.set('client_id', metaAppId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', scopes);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('response_type', 'code');

    console.log('Redirigiendo a Meta OAuth:', authUrl.toString());

    return new Response(
      JSON.stringify({ auth_url: authUrl.toString() }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error en instagram-oauth-start:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
