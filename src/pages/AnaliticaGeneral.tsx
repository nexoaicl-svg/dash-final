import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Calendar, DollarSign, TrendingUp, Users } from "lucide-react";

const AnaliticaGeneral = () => {
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalReservas: 0,
    ocupacion: 0,
    ingresos: 0,
    nuevosClientes: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    fetchOrganizacionId();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      fetchStats();
    }
  }, [organizacionId]);

  const fetchOrganizacionId = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("organizacion_id")
      .eq("id", user.id)
      .single();

    if (perfil) {
      setOrganizacionId(perfil.organizacion_id);
    }
  };

  const fetchStats = async () => {
    if (!organizacionId) return;

    setLoading(true);
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const { count: reservasCount } = await supabase
        .from("reservas")
        .select("*", { count: "exact", head: true })
        .eq("organizacion_id", organizacionId)
        .gte("fecha_inicio", firstDayOfMonth.toISOString());

      const { data: servicios } = await supabase
        .from("reservas")
        .select("servicio_id, servicios(precio)")
        .eq("organizacion_id", organizacionId)
        .gte("fecha_inicio", firstDayOfMonth.toISOString());

      const ingresos = servicios?.reduce((sum, reserva: any) => {
        return sum + (reserva.servicios?.precio || 0);
      }, 0) || 0;

      const { count: clientesCount } = await supabase
        .from("clientes")
        .select("*", { count: "exact", head: true })
        .eq("organizacion_id", organizacionId)
        .gte("creado_en", firstDayOfMonth.toISOString());

      setStats({
        totalReservas: reservasCount || 0,
        ocupacion: Math.min(((reservasCount || 0) / 100) * 100, 100),
        ingresos: ingresos,
        nuevosClientes: clientesCount || 0,
      });

      // Chart data: últimos 6 meses
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const { count } = await supabase
          .from("reservas")
          .select("*", { count: "exact", head: true })
          .eq("organizacion_id", organizacionId)
          .gte("fecha_inicio", monthStart.toISOString())
          .lte("fecha_inicio", monthEnd.toISOString());

        monthlyData.push({
          mes: date.toLocaleString("es", { month: "short" }),
          reservas: count || 0,
        });
      }

      setChartData(monthlyData);
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Error al cargar estadísticas");
    } finally {
      setLoading(false);
    }
  };

  const kpis = [
    {
      title: "Reservas Totales",
      value: stats.totalReservas,
      icon: Calendar,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "% Ocupación",
      value: `${stats.ocupacion.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Ingresos Estimados",
      value: `$${stats.ingresos.toLocaleString()}`,
      icon: DollarSign,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/20",
    },
    {
      title: "Nuevos Clientes",
      value: stats.nuevosClientes,
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-100 dark:bg-orange-900/20",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
              <div className={`p-2 rounded-lg ${kpi.bgColor}`}>
                <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Gráfico de Reservas */}
      <Card>
        <CardHeader>
          <CardTitle>Evolución de Reservas</CardTitle>
          <CardDescription>Reservas por mes (últimos 6 meses)</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="reservas" stroke="hsl(var(--primary))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnaliticaGeneral;
