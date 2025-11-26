import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  current: boolean;
}

export const useOnboardingProgress = (organizacionId: string | null) => {
  const [steps, setSteps] = useState<OnboardingStep[]>([
    {
      id: 1,
      title: "Conectar un canal de mensajería",
      description: "Vincula WhatsApp, Instagram o Telegram para empezar a automatizar",
      completed: false,
      current: true,
    },
    {
      id: 2,
      title: "Configurar tu agenda y servicios",
      description: "Define tus horarios, profesionales y servicios",
      completed: false,
      current: false,
    },
    {
      id: 3,
      title: "Personalizar tu Asistente IA",
      description: "Dale personalidad y contexto a tu asistente",
      completed: false,
      current: false,
    },
    {
      id: 4,
      title: "Probar tu IA en vivo",
      description: "Envía un mensaje y ve la magia en acción",
      completed: false,
      current: false,
    },
    {
      id: 5,
      title: "¡Listo! Tu asistente ya está vendiendo por ti",
      description: "Todo configurado, es hora de crecer",
      completed: false,
      current: false,
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!organizacionId) {
      setLoading(false);
      return;
    }

    const checkProgress = async () => {
      try {
        // Step 1: Check if any channel is connected
        const { data: config } = await supabase
          .from("config_agente")
          .select("meta_token, instagram_token, telegram_bot_token, messenger_token")
          .eq("organizacion_id", organizacionId)
          .single();

        const step1Complete = !!(
          config?.meta_token ||
          config?.instagram_token ||
          config?.telegram_bot_token ||
          config?.messenger_token
        );

        // Step 2: Check if has professionals, services, and schedule
        const { count: profCount } = await supabase
          .from("profesionales")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", organizacionId);

        const { count: servCount } = await supabase
          .from("servicios")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", organizacionId);

        const { count: horCount } = await supabase
          .from("horarios")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", organizacionId);

        const step2Complete = !!(profCount && profCount > 0 && servCount && servCount > 0 && horCount && horCount > 0);

        // Step 3: Check if IA is configured
        const { data: iaConfig } = await supabase
          .from("config_agente")
          .select("nombre_bot, tono_voz, instrucciones_modelo")
          .eq("organizacion_id", organizacionId)
          .single();

        const step3Complete = !!(
          iaConfig?.nombre_bot &&
          iaConfig?.tono_voz &&
          iaConfig?.instrucciones_modelo
        );

        // Step 4: Check if test message was sent (we'll store this in localStorage)
        const step4Complete = localStorage.getItem(`onboarding_test_${organizacionId}`) === "true";

        // Step 5: All previous steps complete
        const step5Complete = step1Complete && step2Complete && step3Complete && step4Complete;

        // Update steps
        const updatedSteps = [...steps];
        updatedSteps[0].completed = step1Complete;
        updatedSteps[1].completed = step2Complete;
        updatedSteps[2].completed = step3Complete;
        updatedSteps[3].completed = step4Complete;
        updatedSteps[4].completed = step5Complete;

        // Set current step (first incomplete)
        const firstIncomplete = updatedSteps.findIndex((s) => !s.completed);
        updatedSteps.forEach((s, i) => {
          s.current = i === firstIncomplete;
        });

        setSteps(updatedSteps);
      } catch (error) {
        console.error("Error checking onboarding progress:", error);
      } finally {
        setLoading(false);
      }
    };

    checkProgress();

    // Refresh every 3 seconds to catch updates
    const interval = setInterval(checkProgress, 3000);
    return () => clearInterval(interval);
  }, [organizacionId]);

  const completedCount = steps.filter((s) => s.completed).length;
  const progress = (completedCount / steps.length) * 100;
  const allComplete = completedCount === steps.length;

  return { steps, progress, completedCount, allComplete, loading };
};
