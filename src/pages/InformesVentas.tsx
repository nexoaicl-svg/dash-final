import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DollarSign, TrendingDown, Users, FileX } from "lucide-react";

export function InformesVentas() {
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user");
      const { data } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();
      return data;
    },
  });

  const { data: revenueData, isLoading: loadingRevenue } = useQuery({
    queryKey: ["analytics-revenue", profile?.organizacion_id],
    queryFn: async () => {
      if (!profile?.organizacion_id) return [];
      const { data } = await supabase
        .from("analytics_revenue")
        .select("*")
        .eq("organizacion_id", profile.organizacion_id)
        .order("mes", { ascending: true })
        .limit(12);
      return data || [];
    },
    enabled: !!profile?.organizacion_id,
  });

  const { data: funnelData, isLoading: loadingFunnel } = useQuery({
    queryKey: ["analytics-funnel", profile?.organizacion_id],
    queryFn: async () => {
      if (!profile?.organizacion_id) return null;
      const { data } = await supabase
        .from("analytics_funnel")
        .select("*")
        .eq("organizacion_id", profile.organizacion_id)
        .single();
      return data;
    },
    enabled: !!profile?.organizacion_id,
  });

  // Datos para el gráfico de ingresos
  const chartData = revenueData.map((item) => ({
    mes: new Date(item.mes || "").toLocaleDateString("es", { month: "short", year: "2-digit" }),
    ingresos: item.ingresos_estimados || 0,
  }));

  // Datos del embudo
  const funnelSteps = funnelData ? [
    { 
      label: "Contactos Totales", 
      value: funnelData.paso_1_contactos || 0,
      percentage: 100 
    },
    { 
      label: "Calificados", 
      value: funnelData.paso_2_calificados || 0,
      percentage: funnelData.paso_1_contactos 
        ? Math.round((funnelData.paso_2_calificados || 0) / funnelData.paso_1_contactos * 100)
        : 0
    },
    { 
      label: "Agendados", 
      value: funnelData.paso_3_agendados || 0,
      percentage: funnelData.paso_1_contactos 
        ? Math.round((funnelData.paso_3_agendados || 0) / funnelData.paso_1_contactos * 100)
        : 0
    },
    { 
      label: "Clientes Recurrentes", 
      value: funnelData.paso_4_clientes_reales || 0,
      percentage: funnelData.paso_1_contactos 
        ? Math.round((funnelData.paso_4_clientes_reales || 0) / funnelData.paso_1_contactos * 100)
        : 0
    },
  ] : [];

  if (loadingRevenue || loadingFunnel) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (!revenueData.length || !funnelData) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Aún no tienes suficientes datos
          </h3>
          <p className="text-muted-foreground text-center max-w-md">
            Una vez que comiences a tener ventas y clientes, verás aquí 
            un análisis detallado de tus ingresos y el embudo de conversión.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Gráfico de Ingresos */}
      <Card>
        <CardHeader>
          <CardTitle>Ingresos Estimados por Mes</CardTitle>
          <CardDescription>
            Basado en citas completadas y precios de servicios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px"
                }}
                formatter={(value: number) => `$${value.toLocaleString()}`}
              />
              <Bar dataKey="ingresos" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Embudo de Conversión */}
      <Card>
        <CardHeader>
          <CardTitle>Embudo de Conversión</CardTitle>
          <CardDescription>
            Seguimiento del recorrido del cliente desde el primer contacto
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {funnelSteps.map((step, index) => {
            const maxWidth = funnelSteps[0].value;
            const widthPercentage = maxWidth > 0 ? (step.value / maxWidth) * 100 : 0;
            
            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{step.label}</span>
                  <span className="text-muted-foreground">
                    {step.value} ({step.percentage}%)
                  </span>
                </div>
                <div className="relative h-12 bg-muted rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500 flex items-center justify-center"
                    style={{ width: `${widthPercentage}%` }}
                  >
                    {widthPercentage > 20 && (
                      <span className="text-sm font-semibold text-primary-foreground">
                        {step.value}
                      </span>
                    )}
                  </div>
                </div>
                {index < funnelSteps.length - 1 && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pl-2">
                    <TrendingDown className="h-3 w-3" />
                    <span>
                      Pérdida: {funnelSteps[index].value - funnelSteps[index + 1].value} 
                      ({funnelSteps[index].value > 0 
                        ? Math.round(((funnelSteps[index].value - funnelSteps[index + 1].value) / funnelSteps[index].value) * 100)
                        : 0}%)
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
