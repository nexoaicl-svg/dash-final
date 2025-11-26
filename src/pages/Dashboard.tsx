import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, DollarSign, TrendingUp, Users, Clock, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { OnboardingWidget } from "@/components/OnboardingWidget";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalReservas: 0,
    ocupacion: 0,
    ingresos: 0,
    nuevosClientes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [hasWhatsAppConnected, setHasWhatsAppConnected] = useState<boolean | null>(null);
  const [trialInfo, setTrialInfo] = useState<{
    daysRemaining: number;
    periodEnd: string | null;
    status: string | null;
  } | null>(null);

  useEffect(() => {
    const fetchOrganizacion = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: perfil } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (perfil?.organizacion_id) {
        setOrganizacionId(perfil.organizacion_id);

        const { data: org } = await supabase
          .from("organizaciones")
          .select("periodo_fin, subscription_status")
          .eq("id", perfil.organizacion_id)
          .single();

        if (org) {
          const today = new Date();
          const periodEnd = org.periodo_fin ? new Date(org.periodo_fin) : null;
          
          if (periodEnd && org.subscription_status === 'trial') {
            const diffTime = periodEnd.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            setTrialInfo({
              daysRemaining: diffDays > 0 ? diffDays : 0,
              periodEnd: org.periodo_fin,
              status: org.subscription_status
            });
          } else if (org.subscription_status === 'active') {
            setTrialInfo({
              daysRemaining: -1,
              periodEnd: org.periodo_fin,
              status: org.subscription_status
            });
          }
        }
      }
    };

    fetchOrganizacion();
  }, []);

  useEffect(() => {
    if (!organizacionId) return;

    const checkWhatsAppConnection = async () => {
      try {
        const { data: config } = await supabase
          .from("config_agente")
          .select("meta_token")
          .eq("organizacion_id", organizacionId)
          .single();

        setHasWhatsAppConnected(!!config?.meta_token);
      } catch (error) {
        console.error("Error checking WhatsApp connection:", error);
        setHasWhatsAppConnected(false);
      }
    };

    checkWhatsAppConnection();
  }, [organizacionId]);

  useEffect(() => {
    if (!organizacionId) return;

    const fetchStats = async () => {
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
      } catch (error) {
        console.error("Error fetching stats:", error);
        toast.error("Error al cargar estadísticas");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [organizacionId]);

  const kpis = [
    {
      title: "Reservas Totales",
      value: stats.totalReservas,
      icon: Calendar,
      color: "text-primary",
      bgColor: "bg-primary-light",
    },
    {
      title: "% Ocupación",
      value: `${stats.ocupacion.toFixed(1)}%`,
      icon: TrendingUp,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Ingresos Estimados",
      value: `$${stats.ingresos.toLocaleString()}`,
      icon: DollarSign,
      color: "text-primary",
      bgColor: "bg-primary-light",
    },
    {
      title: "Nuevos Clientes",
      value: stats.nuevosClientes,
      icon: Users,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  if (loading || hasWhatsAppConnected === null) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-lg">
          {hasWhatsAppConnected ? "Resumen de tu negocio este mes" : "Bienvenido a Nexo AI"}
        </p>
      </div>

      {trialInfo && trialInfo.status === 'trial' && (
        <Alert className="border-accent/20 bg-accent/5 rounded-xl">
          <Clock className="h-5 w-5 text-accent" />
          <AlertDescription className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-semibold text-foreground">
                Periodo de Prueba Activo
              </p>
              <p className="text-sm text-muted-foreground">
                Te quedan{" "}
                <Badge variant="secondary" className="mx-1 font-semibold">
                  {trialInfo.daysRemaining} {trialInfo.daysRemaining === 1 ? "día" : "días"}
                </Badge>
                {" "}para disfrutar de todas las funciones premium
              </p>
            </div>
            <a
              href="/suscripcion/planes"
              className="text-sm font-medium text-accent hover:text-accent/80 whitespace-nowrap transition-colors"
            >
              Ver planes →
            </a>
          </AlertDescription>
        </Alert>
      )}

      {trialInfo && trialInfo.status === 'active' && (
        <Alert className="border-success/20 bg-success/5 rounded-xl">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <AlertDescription className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-semibold text-foreground">
                Suscripción Activa
              </p>
              <p className="text-sm text-muted-foreground">
                Próxima renovación:{" "}
                {trialInfo.periodEnd && new Date(trialInfo.periodEnd).toLocaleDateString('es-ES')}
              </p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {!hasWhatsAppConnected ? (
        <OnboardingWidget hasChannelConnected={false} />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <Card key={kpi.title} className="shadow-cal hover-lift rounded-xl border-border/50 transition-all">
                <CardHeader className="flex flex-row items-center justify-between pb-3 space-y-0">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {kpi.title}
                  </CardTitle>
                  <div className={`p-2.5 rounded-lg ${kpi.bgColor}`}>
                    <kpi.icon className={`h-4 w-4 ${kpi.color}`} strokeWidth={2} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold tracking-tight">{kpi.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="shadow-cal rounded-xl border-border/50">
            <CardHeader className="space-y-1">
              <CardTitle className="text-xl font-semibold">Actividad Reciente</CardTitle>
              <p className="text-sm text-muted-foreground">
                Resumen de tu actividad del mes
              </p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center py-16 text-muted-foreground">
                <div className="text-center space-y-2">
                  <Calendar className="h-12 w-12 mx-auto opacity-50" />
                  <p>Próximamente: Gráfico de actividad y métricas detalladas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default Dashboard;
