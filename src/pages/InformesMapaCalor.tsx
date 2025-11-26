import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { FileX } from "lucide-react";

const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const HORAS = Array.from({ length: 11 }, (_, i) => i + 9); // 9am a 7pm

export function InformesMapaCalor() {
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

  const { data: reservasData, isLoading } = useQuery({
    queryKey: ["reservas-heatmap", profile?.organizacion_id],
    queryFn: async () => {
      if (!profile?.organizacion_id) return [];
      const { data } = await supabase
        .from("reservas")
        .select("fecha_inicio")
        .eq("organizacion_id", profile.organizacion_id)
        .not("estado", "eq", "cancelada");
      return data || [];
    },
    enabled: !!profile?.organizacion_id,
  });

  // Procesar datos para crear el mapa de calor
  const heatmapData: Record<number, Record<number, number>> = {};
  
  reservasData?.forEach((reserva) => {
    const fecha = new Date(reserva.fecha_inicio);
    const dia = fecha.getDay(); // 0 = Domingo, 1 = Lunes, etc.
    const hora = fecha.getHours();
    
    // Ajustar domingo (0) a índice 6
    const diaAjustado = dia === 0 ? 6 : dia - 1;
    
    if (!heatmapData[diaAjustado]) {
      heatmapData[diaAjustado] = {};
    }
    
    heatmapData[diaAjustado][hora] = (heatmapData[diaAjustado][hora] || 0) + 1;
  });

  // Encontrar el máximo de reservas para calcular intensidad
  const maxReservas = Math.max(
    ...Object.values(heatmapData).flatMap(dia => Object.values(dia)),
    1
  );

  // Función para obtener el color basado en la intensidad
  const getColorIntensity = (count: number): string => {
    if (count === 0) return "bg-muted";
    const intensity = Math.ceil((count / maxReservas) * 5);
    
    switch(intensity) {
      case 1: return "bg-primary/20";
      case 2: return "bg-primary/40";
      case 3: return "bg-primary/60";
      case 4: return "bg-primary/80";
      case 5: return "bg-primary";
      default: return "bg-muted";
    }
  };

  if (isLoading) {
    return <Skeleton className="h-96" />;
  }

  if (!reservasData || reservasData.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <FileX className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Aún no tienes suficientes datos
          </h3>
          <p className="text-muted-foreground text-center max-w-md">
            Una vez que tengas reservas confirmadas, verás aquí un mapa de calor 
            que muestra los días y horas con mayor demanda.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mapa de Calor de Demanda</CardTitle>
        <CardDescription>
          Visualización de los días y horas con mayor cantidad de reservas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="grid grid-cols-[100px_repeat(11,1fr)] gap-1">
              {/* Header con horas */}
              <div className="text-center text-sm font-medium text-muted-foreground py-2">
                Día / Hora
              </div>
              {HORAS.map((hora) => (
                <div key={hora} className="text-center text-sm font-medium text-muted-foreground py-2">
                  {hora}:00
                </div>
              ))}

              {/* Filas de días */}
              {DIAS.map((dia, diaIndex) => (
                <>
                  <div key={`dia-${diaIndex}`} className="text-sm font-medium text-foreground py-3 flex items-center">
                    {dia}
                  </div>
                  {HORAS.map((hora) => {
                    const count = heatmapData[diaIndex]?.[hora] || 0;
                    return (
                      <div
                        key={`${diaIndex}-${hora}`}
                        className={`
                          ${getColorIntensity(count)} 
                          rounded-md h-12 flex items-center justify-center
                          transition-all duration-200 hover:scale-105 hover:shadow-md
                          cursor-pointer group relative
                        `}
                        title={`${dia} ${hora}:00 - ${count} reservas`}
                      >
                        {count > 0 && (
                          <span className="text-xs font-semibold text-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                            {count}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </div>

        {/* Leyenda */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <span className="text-sm text-muted-foreground">Menos demanda</span>
          <div className="flex gap-1">
            <div className="w-6 h-6 rounded bg-muted" />
            <div className="w-6 h-6 rounded bg-primary/20" />
            <div className="w-6 h-6 rounded bg-primary/40" />
            <div className="w-6 h-6 rounded bg-primary/60" />
            <div className="w-6 h-6 rounded bg-primary/80" />
            <div className="w-6 h-6 rounded bg-primary" />
          </div>
          <span className="text-sm text-muted-foreground">Más demanda</span>
        </div>
      </CardContent>
    </Card>
  );
}
