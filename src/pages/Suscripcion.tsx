import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Organizacion {
  id: string;
  nombre: string;
  plan_name: string | null;
  subscription_status: string | null;
}

const Suscripcion = () => {
  const [organizacion, setOrganizacion] = useState<Organizacion | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchOrganizacion();
  }, []);

  const fetchOrganizacion = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: perfil } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (!perfil) return;

      const { data: org } = await supabase
        .from("organizaciones")
        .select("id, nombre, plan_name, subscription_status")
        .eq("id", perfil.organizacion_id)
        .single();

      if (org) {
        setOrganizacion(org);
      }
    } catch (error) {
      console.error("Error fetching organization:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500 hover:bg-green-600">Activo</Badge>;
      case "trial":
        return <Badge className="bg-blue-500 hover:bg-blue-600">Periodo de Prueba</Badge>;
      case "past_due":
        return <Badge variant="destructive">Pago Pendiente</Badge>;
      default:
        return <Badge variant="secondary">Desconocido</Badge>;
    }
  };

  const handleManageBilling = () => {
    toast({
      title: "Portal de facturación",
      description: "Próximamente: Acceso al portal de Stripe",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-muted rounded mb-2" />
          <div className="h-4 w-64 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const currentPlanName = organizacion?.plan_name || "starter";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Suscripción</h1>
        <p className="text-muted-foreground">Gestiona tu plan y facturación</p>
      </div>

      {/* Current Plan Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Plan Actual</CardTitle>
              <CardDescription className="mt-2">
                {organizacion?.nombre}
              </CardDescription>
            </div>
            <Button variant="outline" onClick={handleManageBilling}>
              Gestionar Facturación
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-2xl font-bold capitalize">
              {currentPlanName}
            </div>
            {getStatusBadge(organizacion?.subscription_status || null)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Suscripcion;
