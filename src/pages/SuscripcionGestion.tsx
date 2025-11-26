import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  CreditCard, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Download,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";

interface Organizacion {
  id: string;
  nombre: string;
  plan_name: string | null;
  subscription_status: string | null;
  periodo_fin: string | null;
}

interface PaymentHistory {
  id: string;
  monto: number;
  moneda: string;
  plan_name: string;
  estado: string;
  fecha_pago: string;
  metodo_pago: string | null;
}

const SuscripcionGestion = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [organizacion, setOrganizacion] = useState<Organizacion | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([]);
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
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
          toast.error("No se encontró la organización");
          return;
        }

        // Get organization details
        const { data: org } = await supabase
          .from("organizaciones")
          .select("id, nombre, plan_name, subscription_status, periodo_fin")
          .eq("id", perfil.organizacion_id)
          .single();

        if (org) {
          setOrganizacion(org);
        }

        // Get payment history
        const { data: payments, error: paymentsError } = await supabase
          .from("historial_pagos")
          .select("*")
          .eq("organizacion_id", perfil.organizacion_id)
          .order("fecha_pago", { ascending: false })
          .limit(10);

        if (paymentsError) {
          console.error("Error fetching payments:", paymentsError);
        } else if (payments) {
          setPaymentHistory(payments);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Error al cargar los datos");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleChangePlan = () => {
    navigate("/suscripcion/planes");
  };

  const handleCancelSubscription = async () => {
    if (!organizacion) return;

    setCanceling(true);
    try {
      const { error } = await supabase
        .from("organizaciones")
        .update({
          subscription_status: "canceled"
        })
        .eq("id", organizacion.id);

      if (error) throw error;

      toast.success("Suscripción cancelada exitosamente");
      
      // Refresh organization data
      const { data: org } = await supabase
        .from("organizaciones")
        .select("id, nombre, plan_name, subscription_status, periodo_fin")
        .eq("id", organizacion.id)
        .single();

      if (org) {
        setOrganizacion(org);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cancelar la suscripción");
    } finally {
      setCanceling(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-primary/10 text-primary border-primary/20">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Activa
          </Badge>
        );
      case "trial":
        return (
          <Badge variant="secondary">
            <Calendar className="h-3 w-3 mr-1" />
            Período de Prueba
          </Badge>
        );
      case "canceled":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelada
          </Badge>
        );
      case "past_due":
        return (
          <Badge variant="outline" className="border-destructive text-destructive">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Pago Vencido
          </Badge>
        );
      default:
        return <Badge variant="outline">Desconocido</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Gestión de Suscripción</h1>
        <p className="text-muted-foreground">
          Administra tu plan, pagos y opciones de suscripción
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Plan Actual</CardTitle>
              <CardDescription>Detalles de tu suscripción</CardDescription>
            </div>
            {organizacion && getStatusBadge(organizacion.subscription_status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Plan</p>
              <p className="text-2xl font-bold">
                {organizacion?.plan_name || "Plan Gratuito"}
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                {organizacion?.subscription_status === "trial" 
                  ? "Finaliza el"
                  : organizacion?.subscription_status === "active"
                  ? "Próxima renovación"
                  : "Período finaliza"}
              </p>
              <p className="text-lg font-semibold">
                {organizacion?.periodo_fin
                  ? new Date(organizacion.periodo_fin).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                  : "No definido"}
              </p>
            </div>
          </div>

          <Separator />

          <div className="flex gap-3">
            <Button onClick={handleChangePlan} className="flex-1">
              Cambiar Plan
            </Button>
            
            {organizacion?.subscription_status === "active" && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    Cancelar Suscripción
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Cancelar suscripción?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tu plan seguirá activo hasta el {organizacion.periodo_fin 
                        ? new Date(organizacion.periodo_fin).toLocaleDateString('es-ES')
                        : "final del período"}. 
                      Después perderás acceso a las funciones premium.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Mantener Plan</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleCancelSubscription}
                      disabled={canceling}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {canceling ? "Cancelando..." : "Confirmar Cancelación"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Pagos</CardTitle>
          <CardDescription>
            {paymentHistory.length > 0 
              ? "Últimas transacciones realizadas"
              : "No hay pagos registrados aún"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {paymentHistory.length > 0 ? (
            <div className="space-y-3">
              {paymentHistory.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-full bg-primary/10">
                      <CreditCard className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{payment.plan_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payment.fecha_pago).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-semibold">
                        ${payment.monto.toFixed(2)} {payment.moneda}
                      </p>
                      {payment.metodo_pago && (
                        <p className="text-xs text-muted-foreground">
                          {payment.metodo_pago}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant={payment.estado === "completado" ? "default" : "secondary"}
                      className="capitalize"
                    >
                      {payment.estado}
                    </Badge>
                    <Button variant="ghost" size="icon">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No hay pagos registrados todavía
              </p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={handleChangePlan}
              >
                Ver Planes Disponibles
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SuscripcionGestion;
