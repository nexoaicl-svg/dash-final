import { useMemo } from "react";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, startOfWeek, endOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Reserva {
  id: string;
  fecha_inicio: string;
  cliente_nombre: string | null;
  servicio_color: string | null;
}

interface MonthViewProps {
  selectedMonth: Date;
  reservas: Reserva[];
  onDayClick: (date: Date) => void;
  onReservaClick: (reserva: Reserva) => void;
}

export const MonthView = ({ selectedMonth, reservas, onDayClick, onReservaClick }: MonthViewProps) => {
  const monthDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(selectedMonth), { locale: es });
    const end = endOfWeek(endOfMonth(selectedMonth), { locale: es });
    return eachDayOfInterval({ start, end });
  }, [selectedMonth]);

  const getReservasForDay = (day: Date) => {
    return reservas.filter((r) => {
      const inicio = parseISO(r.fecha_inicio);
      return isSameDay(inicio, day);
    });
  };

  return (
    <Card className="p-4">
      <h2 className="text-2xl font-bold mb-4 capitalize">
        {format(selectedMonth, "MMMM yyyy", { locale: es })}
      </h2>
      <div className="grid grid-cols-7 gap-2">
        {/* Weekday Headers */}
        {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => (
          <div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {/* Calendar Days */}
        {monthDays.map((day) => {
          const dayReservas = getReservasForDay(day);
          const isCurrentMonth = isSameMonth(day, selectedMonth);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={day.toISOString()}
              className={`min-h-[100px] p-2 border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors ${
                !isCurrentMonth ? "opacity-40" : ""
              } ${isToday ? "ring-2 ring-primary" : ""}`}
              onClick={() => onDayClick(day)}
            >
              <div className={`text-sm font-medium mb-1 ${isToday ? "text-primary font-bold" : ""}`}>
                {format(day, "d")}
              </div>
              <div className="space-y-1">
                {dayReservas.slice(0, 3).map((reserva) => (
                  <div
                    key={reserva.id}
                    className="text-xs p-1 rounded truncate cursor-pointer hover:opacity-80"
                    style={{
                      backgroundColor: reserva.servicio_color || "#6366f1",
                      color: "white",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onReservaClick(reserva);
                    }}
                  >
                    {reserva.cliente_nombre || "Sin nombre"}
                  </div>
                ))}
                {dayReservas.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{dayReservas.length - 3} más
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
