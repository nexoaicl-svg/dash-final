import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Clock, Zap, TrendingUp, FileX } from "lucide-react";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))'];

export function InformesRendimientoIA() {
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

  const { data: aiPerformance, isLoading: loadingAI } = useQuery({
    queryKey: ["analytics-ai-performance", profile?.organizacion_id],
    queryFn: async () => {
      if (!profile?.organizacion_id) return null;
      const { data } = await supabase
        .from("analytics_ai_performance")
        .select("*")
        .eq("organizacion_id", profile.organizacion_id)
        .single();
      return data;
    },
    enabled: !!profile?.organizacion_id,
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
        .limit(6);
      return data || [];
    },
    enabled: !!profile?.organizacion_id,
  });

  // Calcular métricas
  const horasAhorradas = aiPerformance?.citas_por_ia 
    ? Math.round((aiPerformance.citas_por_ia * 15) / 60) 
    : 0;

  const tasaAutomatizacion = aiPerformance?.total_chats && aiPerformance?.resolucion_ia
    ? Math.round((aiPerformance.resolucion_ia / aiPerformance.total_chats) * 100)
    : 0;

  // Datos para el gráfico de volumen
  const volumeData = (revenueData || []).map((item) => ({
    mes: new Date(item.mes || "").toLocaleDateString("es", { month: "short" }),
    mensajes: item.total_citas || 0,
  }));

  // Datos para el donut de origen de citas
  const citasData = (revenueData || []).reduce(
    (acc, item) => {
      acc[0].value += item.origen_ia || 0;
      acc[1].value += item.origen_manual || 0;
      return acc;
    },
    [
      { name: "Por IA", value: 0 },
      { name: "Manual", value: 0 },
    ]
  );

  if (loadingAI || loadingRevenue) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!aiPerformance || !revenueData.length) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Aún no tienes suficientes datos
          </h3>
          <p className="text-muted-foreground text-center max-w-md">
            Una vez que tu IA comience a interactuar con clientes y agendar citas, 
            verás aquí estadísticas detalladas de su rendimiento.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Horas Ahorradas</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{horasAhorradas}h</div>
            <p className="text-xs text-muted-foreground mt-1">
              Basado en {aiPerformance.citas_por_ia} citas agendadas por IA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Automatización</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{tasaAutomatizacion}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {aiPerformance.resolucion_ia} de {aiPerformance.total_chats} chats sin intervención humana
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Volumen */}
      <Card>
        <CardHeader>
          <CardTitle>Volumen de Atención</CardTitle>
          <CardDescription>Total de citas agendadas por mes</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={volumeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="mes" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="mensajes" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Gráfico Donut de Origen de Citas */}
      <Card>
        <CardHeader>
          <CardTitle>Origen de Citas</CardTitle>
          <CardDescription>Comparación entre citas agendadas por IA vs Manual</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={citasData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {citasData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--background))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px"
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
