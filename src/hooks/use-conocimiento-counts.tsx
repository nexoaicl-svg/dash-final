import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useConocimientoCounts = (organizacionId: string | null) => {
  const [counts, setCounts] = useState({
    archivos: 0,
    sitios: 0,
    faqs: 0,
    promociones: 0,
    total: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!organizacionId) {
      setLoading(false);
      return;
    }

    const loadCounts = async () => {
      try {
        // Count archivos
        const { count: archivosCount } = await supabase
          .from('archivos_conocimiento')
          .select('*', { count: 'exact', head: true })
          .eq('organizacion_id', organizacionId);

        // Count sitios web
        const { count: sitiosCount } = await supabase
          .from('base_conocimiento')
          .select('*', { count: 'exact', head: true })
          .eq('organizacion_id', organizacionId)
          .contains('metadata', { tipo: 'sitio_web' });

        // Count FAQs
        const { count: faqsCount } = await supabase
          .from('base_conocimiento')
          .select('*', { count: 'exact', head: true })
          .eq('organizacion_id', organizacionId)
          .contains('metadata', { tipo: 'faq' });

        // Count promociones activas
        const { count: promocionesCount } = await supabase
          .from('promociones')
          .select('*', { count: 'exact', head: true })
          .eq('organizacion_id', organizacionId)
          .eq('activo', true);

        const total = (archivosCount || 0) + (sitiosCount || 0) + (faqsCount || 0) + (promocionesCount || 0);

        setCounts({
          archivos: archivosCount || 0,
          sitios: sitiosCount || 0,
          faqs: faqsCount || 0,
          promociones: promocionesCount || 0,
          total
        });
      } catch (error) {
        console.error('Error loading counts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCounts();
  }, [organizacionId]);

  return { counts, loading };
};
