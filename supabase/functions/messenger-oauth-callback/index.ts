import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Leer code y state del body (enviados por el componente React)
    const { code, state } = await req.json();
    
    console.log('=== INICIO CALLBACK MESSENGER ===');
    console.log('Code recibido:', code ? 'Sí' : 'No');
    console.log('State recibido:', state ? 'Sí' : 'No');

    if (!code || !state) {
      console.error('Código o estado faltante');
      return new Response(
        JSON.stringify({ error: 'Código o estado faltante' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Decodificar state para obtener organizacion_id
    const stateData = JSON.parse(atob(state));
    const organizacionId = stateData.organizacion_id;
    
    console.log('Organización ID del state:', organizacionId);
    
    if (!organizacionId) {
      console.error('organizacion_id no encontrado en state');
      return new Response(
        JSON.stringify({ error: 'organizacion_id no encontrado en state' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const metaAppId = Deno.env.get('META_APP_ID');
    const metaAppSecret = Deno.env.get('META_APP_SECRET');
    const redirectBaseUrl = Deno.env.get('VITE_META_REDIRECT_BASE_URL');

    if (!metaAppId || !metaAppSecret || !redirectBaseUrl) {
      console.error('Variables de entorno faltantes');
      return new Response(
        JSON.stringify({ error: 'Configuración de Meta incompleta' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const redirectUri = `${redirectBaseUrl}/oauth/messenger/callback`;

    // Paso 1: Intercambiar code por access token
    console.log('=== PASO 1: Intercambiando código por token ===');
    const tokenUrl = new URL('https://graph.facebook.com/v18.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', metaAppId);
    tokenUrl.searchParams.set('client_secret', metaAppSecret);
    tokenUrl.searchParams.set('redirect_uri', redirectUri);
    tokenUrl.searchParams.set('code', code);

    const tokenResponse = await fetch(tokenUrl.toString());
    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('Error obteniendo token:', JSON.stringify(tokenData));
      return new Response(
        JSON.stringify({ error: 'No se pudo obtener el token de acceso', details: tokenData }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userAccessToken = tokenData.access_token;
    console.log('Token obtenido exitosamente');

    // Paso 2: Obtener las páginas del usuario
    console.log('=== PASO 2: Obteniendo páginas del usuario ===');
    const pagesUrl = `https://graph.facebook.com/v18.0/me/accounts?fields=id,name,access_token&access_token=${userAccessToken}`;
    console.log('URL de páginas:', pagesUrl.replace(userAccessToken, 'TOKEN_OCULTO'));
    
    const pagesResponse = await fetch(pagesUrl);
    const pagesData = await pagesResponse.json();

    console.log('Respuesta completa de páginas:', JSON.stringify(pagesData, null, 2));
    console.log('Status de respuesta:', pagesResponse.status);
    console.log('Páginas encontradas:', pagesData.data?.length || 0);

    if (!pagesResponse.ok) {
      console.error('Error HTTP obteniendo páginas:', pagesResponse.status, JSON.stringify(pagesData));
      return new Response(
        JSON.stringify({ 
          error: 'Error al obtener páginas de Facebook', 
          details: pagesData,
          status: pagesResponse.status,
          message: 'Verifica que la app de Meta tenga los permisos aprobados y que tu cuenta de Facebook tenga páginas administrativas.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!pagesData.data || pagesData.data.length === 0) {
      console.error('No se encontraron páginas. Respuesta:', JSON.stringify(pagesData));
      return new Response(
        JSON.stringify({ 
          error: 'No se encontraron páginas de Facebook', 
          details: pagesData,
          message: 'Asegúrate de que: 1) Eres administrador de al menos una página de Facebook, 2) Seleccionaste las páginas en el diálogo de permisos de Meta, 3) La app de Meta tiene aprobado el scope "pages_show_list"'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Páginas encontradas: ${pagesData.data.length}`);
    
    // Tomar la primera página (o podrías permitir que el usuario elija)
    const firstPage = pagesData.data[0];
    const pageId = firstPage.id;
    const pageAccessToken = firstPage.access_token;
    const pageName = firstPage.name;
    
    console.log('Page ID obtenido:', pageId);
    console.log('Page name obtenido:', pageName);
    console.log('Page Access Token obtenido:', pageAccessToken ? 'Sí' : 'No');

    // Paso 3: Guardar en Supabase
    console.log('=== PASO 3: Guardando en Supabase ===');
    console.log('Datos a guardar:', {
      messenger_page_id: pageId,
      messenger_page_name: pageName,
      messenger_token: pageAccessToken ? 'presente' : 'ausente',
      messenger_connected_at: new Date().toISOString(),
      organizacion_id: organizacionId
    });
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: updateData, error: updateError } = await supabase
      .from('config_agente')
      .update({
        messenger_page_id: pageId,
        messenger_token: pageAccessToken
      })
      .eq('organizacion_id', organizacionId)
      .select();

    if (updateError) {
      console.error('Error guardando en Supabase:', JSON.stringify(updateError));
      return new Response(
        JSON.stringify({ error: 'Error al guardar la configuración', details: updateError }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('UPDATE exitoso. Filas afectadas:', updateData?.length || 0);
    console.log('Datos actualizados:', JSON.stringify(updateData));
    console.log('Messenger conectado exitosamente:', { pageId, pageName, organizacionId });

    // Retornar éxito
    return new Response(
      JSON.stringify({ 
        success: true,
        page_id: pageId,
        page_name: pageName
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error en messenger-oauth-callback:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
