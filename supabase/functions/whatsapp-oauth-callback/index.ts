import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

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
    
    console.log('=== INICIO CALLBACK WHATSAPP ===');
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
    const decodedState = JSON.parse(atob(state));
    const organizacionId = decodedState.organizacion_id;
    
    console.log('Organización ID del state:', organizacionId);

    if (!organizacionId) {
      console.error('organizacion_id no encontrado en state');
      return new Response(
        JSON.stringify({ error: 'organizacion_id no encontrado' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('=== INICIO: WhatsApp OAuth Callback ===');
    console.log('Organización ID:', organizacionId);

    const metaAppId = Deno.env.get('META_APP_ID');
    const metaAppSecret = Deno.env.get('META_APP_SECRET');
    const redirectBaseUrl = Deno.env.get('VITE_META_REDIRECT_BASE_URL');

    if (!metaAppId || !metaAppSecret || !redirectBaseUrl) {
      console.error('Variables de entorno faltantes');
      return new Response(
        JSON.stringify({ error: 'Configuración incompleta' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const redirectUri = `${redirectBaseUrl}/oauth/whatsapp/callback`;

    // Paso 1: Intercambiar código por token de usuario
    console.log('=== PASO 1: Intercambiar código por token ===');
    const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${metaAppId}&client_secret=${metaAppSecret}&code=${code}&redirect_uri=${redirectUri}`;
    
    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();

    console.log('Respuesta de token (status):', tokenResponse.status);

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('Error obteniendo token:', JSON.stringify(tokenData));
      return new Response(
        JSON.stringify({
          error: 'Error al obtener token de acceso',
          details: tokenData
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userAccessToken = tokenData.access_token;
    console.log('Token obtenido exitosamente');

    // Paso 2: Obtener negocios del usuario
    console.log('=== PASO 2: Obteniendo negocios ===');
    const businessesUrl = `https://graph.facebook.com/v18.0/me/businesses?fields=id,name&access_token=${userAccessToken}`;
    
    const businessesResponse = await fetch(businessesUrl);
    const businessesData = await businessesResponse.json();

    console.log('Respuesta de negocios:', JSON.stringify(businessesData, null, 2));

    if (!businessesResponse.ok || !businessesData.data || businessesData.data.length === 0) {
      console.error('No se encontraron negocios:', JSON.stringify(businessesData));
      return new Response(
        JSON.stringify({
          error: 'No se encontraron negocios asociados',
          details: businessesData,
          message: 'Asegúrate de tener un Facebook Business Manager configurado.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const businessId = businessesData.data[0].id;
    console.log('Business ID seleccionado:', businessId);

    // Paso 3: Obtener cuentas de WhatsApp del negocio
    console.log('=== PASO 3: Obteniendo cuentas de WhatsApp ===');
    const wabaUrl = `https://graph.facebook.com/v18.0/${businessId}/owned_whatsapp_business_accounts?fields=id,name&access_token=${userAccessToken}`;
    
    const wabaResponse = await fetch(wabaUrl);
    const wabaData = await wabaResponse.json();

    console.log('Respuesta de WABA:', JSON.stringify(wabaData, null, 2));

    if (!wabaResponse.ok || !wabaData.data || wabaData.data.length === 0) {
      console.error('No se encontraron cuentas de WhatsApp:', JSON.stringify(wabaData));
      return new Response(
        JSON.stringify({
          error: 'No se encontraron cuentas de WhatsApp Business',
          details: wabaData,
          message: 'Asegúrate de tener una cuenta de WhatsApp Business configurada en tu negocio.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const wabaId = wabaData.data[0].id;
    console.log('WABA ID seleccionado:', wabaId);

    // Paso 4: Obtener números de teléfono
    console.log('=== PASO 4: Obteniendo números de teléfono ===');
    const phonesUrl = `https://graph.facebook.com/v18.0/${wabaId}/phone_numbers?fields=id,display_phone_number,verified_name&access_token=${userAccessToken}`;
    
    const phonesResponse = await fetch(phonesUrl);
    const phonesData = await phonesResponse.json();

    console.log('Respuesta de números:', JSON.stringify(phonesData, null, 2));

    if (!phonesResponse.ok || !phonesData.data || phonesData.data.length === 0) {
      console.error('No se encontraron números de teléfono:', JSON.stringify(phonesData));
      return new Response(
        JSON.stringify({
          error: 'No se encontraron números de WhatsApp',
          details: phonesData,
          message: 'Asegúrate de tener al menos un número de WhatsApp registrado en tu cuenta.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const phoneNumberId = phonesData.data[0].id;
    const displayPhoneNumber = phonesData.data[0].display_phone_number;
    console.log('Phone Number ID seleccionado:', phoneNumberId);
    console.log('Número de teléfono:', displayPhoneNumber);

    // Paso 5: Guardar en Supabase
    console.log('=== PASO 5: Guardando en Supabase ===');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: updateData, error: updateError } = await supabase
      .from('config_agente')
      .update({
        meta_phone_id: phoneNumberId,
        meta_waba_id: wabaId,
        meta_token: userAccessToken,
        actualizado_en: new Date().toISOString()
      })
      .eq('organizacion_id', organizacionId)
      .select();

    if (updateError) {
      console.error('Error guardando en Supabase:', JSON.stringify(updateError));
      return new Response(
        JSON.stringify({
          error: 'Error guardando configuración',
          details: updateError
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('UPDATE exitoso. Filas afectadas:', updateData?.length || 0);
    console.log('Datos actualizados:', JSON.stringify(updateData));
    console.log('=== ÉXITO: Configuración guardada ===');

    // Paso 6: Suscribir webhook automáticamente
    console.log('=== PASO 6: Suscribiendo webhook ===');
    try {
      const webhookUrl = `https://graph.facebook.com/v20.0/${wabaId}/subscribed_apps`;
      console.log('Subscribing webhook to:', webhookUrl);
      
      const webhookResponse = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userAccessToken}`
        },
        body: JSON.stringify({
          callback_url: 'https://host.nexon8n.online/webhook/whatsapp-main',
          verify_token: 'mi_token_secreto_2025'
        })
      });

      const webhookData = await webhookResponse.json();
      console.log('Webhook response status:', webhookResponse.status);
      console.log('Webhook response data:', JSON.stringify(webhookData));
      
      if (!webhookResponse.ok) {
        console.error('Error suscribiendo webhook:', webhookData);
        // No fallar el flujo completo, solo advertir
        console.warn('Webhook subscription falló pero OAuth fue exitoso');
      } else {
        console.log('✓ Webhook suscrito exitosamente');
      }
    } catch (webhookError) {
      console.error('Excepción suscribiendo webhook:', webhookError);
      // No fallar el flujo completo
      console.warn('Error en suscripción de webhook pero OAuth fue exitoso');
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          wabaId,
          phoneNumberId,
          displayPhoneNumber
        }
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  } catch (error) {
    console.error('Error en whatsapp-oauth-callback:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
