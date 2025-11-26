import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activating, setActivating] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const activateSubscription = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast.error("Usuario no encontrado");
          navigate("/auth");
          return;
        }

        // Get user profile and organization
        const { data: perfil } = await supabase
          .from("perfiles")
          .select("organizacion_id")
          .eq("id", user.id)
          .single();

        if (!perfil?.organizacion_id) {
          toast.error("Organización no encontrada");
          return;
        }

        // Get plan from URL params (optional)
        const planName = searchParams.get("plan") || "Recepción";
        
        // Get plan price based on name
        const planPrices: Record<string, number> = {
          "Starter": 29,
          "Recepción": 79,
          "Crecimiento": 199
        };
        const planPrice = planPrices[planName] || 79;
        
        // Calculate new period end (30 days from now)
        const newPeriodEnd = new Date();
        newPeriodEnd.setDate(newPeriodEnd.getDate() + 30);

        // Update organization subscription status
        const { error } = await supabase
          .from("organizaciones")
          .update({
            subscription_status: "active",
            periodo_fin: newPeriodEnd.toISOString(),
            plan_name: planName
          })
          .eq("id", perfil.organizacion_id);

        if (error) {
          console.error("Error activating subscription:", error);
          toast.error("Error al activar la suscripción");
          return;
        }

        // Register payment in history
        const { error: paymentError } = await supabase
          .from("historial_pagos")
          .insert({
            organizacion_id: perfil.organizacion_id,
            monto: planPrice,
            moneda: "USD",
            plan_name: planName,
            estado: "completado",
            fecha_pago: new Date().toISOString(),
            metodo_pago: "Tarjeta de Crédito",
            notas: "Pago procesado exitosamente"
          });

        if (paymentError) {
          console.error("Error registering payment:", paymentError);
        }

        setSuccess(true);
        toast.success("¡Suscripción activada exitosamente!");
      } catch (error) {
        console.error("Error:", error);
        toast.error("Error al procesar el pago");
      } finally {
        setActivating(false);
      }
    };

    activateSubscription();
  }, [searchParams, navigate]);

  if (activating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-4">
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
            <h2 className="text-2xl font-bold">Activando tu suscripción...</h2>
            <p className="text-muted-foreground">Por favor espera un momento</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-2 border-primary/20">
        <CardHeader className="text-center space-y-4 pb-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-primary/10">
              <CheckCircle2 className="h-16 w-16 text-primary" />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold">
              ¡Pago Exitoso!
            </CardTitle>
            <CardDescription className="text-lg">
              Tu suscripción ha sido activada correctamente
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Estado</span>
              <span className="font-semibold text-primary">Activa</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Próxima renovación</span>
              <span className="font-semibold">
                {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold">¿Qué sigue?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Acceso completo a todas las funciones premium</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Tu agente IA está listo para atender clientes 24/7</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Soporte técnico prioritario disponible</span>
              </li>
            </ul>
          </div>

          <Button 
            onClick={() => navigate("/dashboard")}
            size="lg"
            className="w-full"
          >
            Ir al Dashboard
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Recibirás un email de confirmación con los detalles de tu suscripción
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccess;
