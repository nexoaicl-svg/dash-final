import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { waitingListId, clienteId, reservaId, fechaInicio, servicioNombre } = await req.json();

    console.log('Notifying waiting list entry:', { waitingListId, clienteId, reservaId });

    // Get client and conversation info
    const { data: cliente } = await supabase
      .from('clientes')
      .select('nombre, telefono, organizacion_id, canal_origen')
      .eq('id', clienteId)
      .single();

    if (!cliente) {
      throw new Error('Cliente no encontrado');
    }

    // Get organization config
    const { data: config } = await supabase
      .from('config_agente')
      .select('meta_token, meta_phone_id, instagram_token, instagram_page_id')
      .eq('organizacion_id', cliente.organizacion_id)
      .single();

    if (!config) {
      throw new Error('Configuración de organización no encontrada');
    }

    // Format date
    const fecha = new Date(fechaInicio);
    const fechaFormateada = fecha.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    // Create confirmation link with waitingListId
    const confirmUrl = `${Deno.env.get('VITE_META_REDIRECT_BASE_URL')}/confirmar-turno/${waitingListId}`;

    const message = `🎉 ¡Buenas noticias! Se liberó el turno que estabas esperando:\n\n📅 ${fechaFormateada}\n💇 ${servicioNombre}\n\n⏱️ Te guardamos el lugar por 15 minutos.\n\n👉 Confirma aquí: ${confirmUrl}`;

    // Send via WhatsApp or Instagram
    if (cliente.canal_origen === 'whatsapp' && config.meta_token && config.meta_phone_id) {
      const whatsappUrl = `https://graph.facebook.com/v18.0/${config.meta_phone_id}/messages`;
      
      const response = await fetch(whatsappUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.meta_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: cliente.telefono,
          type: 'text',
          text: { body: message }
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('WhatsApp API error:', error);
        throw new Error(`Error enviando por WhatsApp: ${error}`);
      }

      console.log('WhatsApp notification sent successfully');
    } else if (cliente.canal_origen === 'instagram' && config.instagram_token && config.instagram_page_id) {
      // Get conversation or create new one
      const { data: conversacion } = await supabase
        .from('conversaciones')
        .select('thread_id_externo')
        .eq('cliente_id', clienteId)
        .eq('canal', 'instagram')
        .eq('organizacion_id', cliente.organizacion_id)
        .order('creado_en', { ascending: false })
        .limit(1)
        .single();

      if (conversacion?.thread_id_externo) {
        const instagramUrl = `https://graph.facebook.com/v18.0/${conversacion.thread_id_externo}/messages`;
        
        const response = await fetch(instagramUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.instagram_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            recipient: { id: cliente.telefono }, // Instagram user ID
            message: { text: message }
          }),
        });

        if (!response.ok) {
          const error = await response.text();
          console.error('Instagram API error:', error);
          throw new Error(`Error enviando por Instagram: ${error}`);
        }

        console.log('Instagram notification sent successfully');
      }
    }

    // Save message in database
    const { data: conversacion } = await supabase
      .from('conversaciones')
      .select('id')
      .eq('cliente_id', clienteId)
      .eq('organizacion_id', cliente.organizacion_id)
      .order('creado_en', { ascending: false })
      .limit(1)
      .single();

    if (conversacion) {
      await supabase.from('mensajes').insert({
        conversacion_id: conversacion.id,
        contenido: message,
        rol: 'agent',
      });
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Notificación enviada' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in notify-waiting-list function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
