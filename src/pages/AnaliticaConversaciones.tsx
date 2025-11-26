import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const AnaliticaConversaciones = () => {
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [volumeData, setVolumeData] = useState<any[]>([]);
  const [temasData, setTemasData] = useState<any[]>([]);

  useEffect(() => {
    fetchOrganizacionId();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      fetchConversacionesData();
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

  const fetchConversacionesData = async () => {
    if (!organizacionId) return;

    setLoading(true);
    try {
      const { data: conversaciones } = await supabase
        .from("conversaciones")
        .select("*")
        .eq("organizacion_id", organizacionId);

      // Volumen por mes
      const monthlyVolume = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1);
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const count = conversaciones?.filter((c) => {
          const createdDate = new Date(c.creado_en);
          return createdDate >= monthStart && createdDate <= monthEnd;
        }).length || 0;

        monthlyVolume.push({
          mes: date.toLocaleString("es", { month: "short" }),
          conversaciones: count,
        });
      }
      setVolumeData(monthlyVolume);

      // Distribución de temas (simulado con etiquetas)
      const etiquetasCount: Record<string, number> = {};
      conversaciones?.forEach((conv) => {
        conv.etiquetas?.forEach((tag: string) => {
          etiquetasCount[tag] = (etiquetasCount[tag] || 0) + 1;
        });
      });

      const temasArray = Object.entries(etiquetasCount).map(([name, value]) => ({
        name,
        value,
      }));

      setTemasData(temasArray.slice(0, 5)); // Top 5 temas
    } catch (error) {
      console.error("Error fetching conversaciones data:", error);
      toast.error("Error al cargar datos de conversaciones");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#3b82f6", "#f59e0b", "#ef4444", "#10b981", "#8b5cf6"];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Volumen de Mensajes */}
      <Card>
        <CardHeader>
          <CardTitle>Volumen de Conversaciones</CardTitle>
          <CardDescription>Conversaciones nuevas por mes (últimos 6 meses)</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={volumeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="conversaciones" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Distribución de Temas */}
      <Card>
        <CardHeader>
          <CardTitle>Temas Principales</CardTitle>
          <CardDescription>Top 5 etiquetas más utilizadas</CardDescription>
        </CardHeader>
        <CardContent>
          {temasData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={temasData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {temasData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No hay etiquetas registradas aún
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnaliticaConversaciones;
