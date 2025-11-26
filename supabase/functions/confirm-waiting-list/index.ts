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

    const { waitingListId } = await req.json();

    console.log('Confirming waiting list entry:', waitingListId);

    // Get waiting list entry
    const { data: waitingEntry, error: fetchError } = await supabase
      .from('waiting_list')
      .select(`
        *,
        clientes(nombre, telefono, organizacion_id),
        servicios(duracion_minutos)
      `)
      .eq('id', waitingListId)
      .single();

    if (fetchError || !waitingEntry) {
      throw new Error('Entrada de lista de espera no encontrada');
    }

    // Check if still valid (not expired)
    const now = new Date();
    const expiraEn = new Date(waitingEntry.expira_en);
    
    if (now > expiraEn) {
      return new Response(
        JSON.stringify({ 
          error: 'El tiempo de confirmación expiró',
          expired: true 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Check if already confirmed
    if (waitingEntry.estado === 'confirmado') {
      return new Response(
        JSON.stringify({ 
          error: 'Esta cita ya fue confirmada',
          alreadyConfirmed: true 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Create reservation
    const fechaInicio = new Date(waitingEntry.fecha_hora_exacta || waitingEntry.fecha_deseada);
    const fechaFin = new Date(fechaInicio);
    const duracionMinutos = waitingEntry.servicios?.duracion_minutos || 60;
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionMinutos);

    const { data: reserva, error: reservaError } = await supabase
      .from('reservas')
      .insert({
        organizacion_id: waitingEntry.organizacion_id,
        cliente_id: waitingEntry.cliente_id,
        servicio_id: waitingEntry.servicio_id,
        profesional_id: waitingEntry.profesional_id,
        fecha_inicio: fechaInicio.toISOString(),
        fecha_fin: fechaFin.toISOString(),
        estado: 'confirmada',
        creado_por: 'cliente_web',
        agendado_por_ia: false,
        notas: 'Confirmado desde lista de espera',
      })
      .select()
      .single();

    if (reservaError) {
      console.error('Error creating reservation:', reservaError);
      throw new Error('No se pudo crear la reserva');
    }

    // Update waiting list entry
    const { error: updateError } = await supabase
      .from('waiting_list')
      .update({ 
        estado: 'confirmado',
        reserva_id_cancelada: reserva.id
      })
      .eq('id', waitingListId);

    if (updateError) {
      console.error('Error updating waiting list:', updateError);
    }

    // Send confirmation message
    const { data: conversacion } = await supabase
      .from('conversaciones')
      .select('id')
      .eq('cliente_id', waitingEntry.cliente_id)
      .eq('organizacion_id', waitingEntry.organizacion_id)
      .order('creado_en', { ascending: false })
      .limit(1)
      .single();

    if (conversacion) {
      const confirmacionMsg = `✅ ¡Turno confirmado!\n\nTu cita ha sido agendada exitosamente:\n📅 ${fechaInicio.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}\n\n¡Te esperamos!`;
      
      await supabase.from('mensajes').insert({
        conversacion_id: conversacion.id,
        contenido: confirmacionMsg,
        rol: 'agent',
      });
    }

    console.log('Waiting list entry confirmed and reservation created');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Turno confirmado exitosamente',
        reserva 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in confirm-waiting-list function:', error);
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
