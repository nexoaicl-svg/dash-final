import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useNotificationCounts = () => {
  const [counts, setCounts] = useState({
    mensajes: 0,
    agenda: 0,
  });

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get user's organization
        const { data: profile } = await supabase
          .from("perfiles")
          .select("organizacion_id")
          .eq("id", user.id)
          .single();

        if (!profile?.organizacion_id) return;

        // Count unread conversations (simulated as conversations from last 24h)
        const { count: mensajesCount } = await supabase
          .from("conversaciones")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", profile.organizacion_id)
          .eq("estado", "abierta")
          .gte("fecha_actualizacion", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

        // Count pending appointments for today and future
        const { count: agendaCount } = await supabase
          .from("reservas")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", profile.organizacion_id)
          .eq("estado", "pendiente")
          .gte("fecha_inicio", new Date().toISOString());

        setCounts({
          mensajes: mensajesCount || 0,
          agenda: agendaCount || 0,
        });
      } catch (error) {
        console.error("Error fetching notification counts:", error);
      }
    };

    fetchCounts();
    
    // Refresh counts every 30 seconds
    const interval = setInterval(fetchCounts, 30000);
    return () => clearInterval(interval);
  }, []);

  return counts;
};
