import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useEntrenamientoCount = (organizacionId: string | null) => {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!organizacionId) {
      setLoading(false);
      return;
    }

    const loadCount = async () => {
      try {
        const { count: entrenamientoCount } = await supabase
          .from('entrenamiento_ia')
          .select('*', { count: 'exact', head: true })
          .eq('organizacion_id', organizacionId)
          .eq('estado', 'pendiente');

        setCount(entrenamientoCount || 0);
      } catch (error) {
        console.error('Error loading entrenamiento count:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCount();
  }, [organizacionId]);

  return { count, loading };
};
