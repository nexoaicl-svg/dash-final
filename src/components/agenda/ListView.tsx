import { format, parseISO, differenceInMinutes } from "date-fns";
import { es } from "date-fns/locale";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, User, Calendar } from "lucide-react";

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  servicio_nombre: string | null;
  servicio_color: string | null;
  recurso_nombre: string | null;
  estado: string | null;
  agendado_por_ia: boolean | null;
}

interface ListViewProps {
  reservas: Reserva[];
  onReservaClick: (reserva: Reserva) => void;
}

export const ListView = ({ reservas, onReservaClick }: ListViewProps) => {
  const sortedReservas = [...reservas].sort((a, b) => {
    return parseISO(a.fecha_inicio).getTime() - parseISO(b.fecha_inicio).getTime();
  });

  const getStatusColor = (estado: string | null) => {
    switch (estado) {
      case "confirmada":
        return "bg-green-500/10 text-green-700 border-green-500/20";
      case "pendiente":
        return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
      case "cancelada":
        return "bg-red-500/10 text-red-700 border-red-500/20";
      case "completada":
        return "bg-blue-500/10 text-blue-700 border-blue-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 border-gray-500/20";
    }
  };

  if (reservas.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">No hay citas para mostrar</p>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {sortedReservas.map((reserva) => {
        const duration = differenceInMinutes(
          parseISO(reserva.fecha_fin),
          parseISO(reserva.fecha_inicio)
        );

        return (
          <Card
            key={reserva.id}
            className="p-4 cursor-pointer hover:bg-accent/50 transition-colors"
            onClick={() => onReservaClick(reserva)}
          >
            <div className="flex items-start justify-between gap-4">
              {/* Left: Time and Color Bar */}
              <div className="flex items-center gap-3">
                <div
                  className="w-1 h-16 rounded"
                  style={{ backgroundColor: reserva.servicio_color || "#6366f1" }}
                />
                <div>
                  <div className="font-semibold text-lg">
                    {format(parseISO(reserva.fecha_inicio), "HH:mm")}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {duration} min
                  </div>
                </div>
              </div>

              {/* Center: Client and Service Info */}
              <div className="flex-1 space-y-2">
                <div>
                  <div className="font-semibold text-base">
                    {reserva.cliente_nombre || "Sin nombre"}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {reserva.servicio_nombre}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {format(parseISO(reserva.fecha_inicio), "dd/MM/yyyy", { locale: es })}
                  </div>
                  {reserva.recurso_nombre && (
                    <div className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {reserva.recurso_nombre}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Status and AI Badge */}
              <div className="flex flex-col items-end gap-2">
                <Badge className={getStatusColor(reserva.estado)} variant="outline">
                  {reserva.estado}
                </Badge>
                {reserva.agendado_por_ia && (
                  <Badge variant="secondary" className="text-xs">
                    🤖 IA
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
