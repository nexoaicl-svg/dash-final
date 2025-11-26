import { useMemo } from "react";
import { format, parseISO, differenceInMinutes } from "date-fns";
import { es } from "date-fns/locale";
import { Card } from "@/components/ui/card";

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  cliente_nombre: string | null;
  servicio_nombre: string | null;
  servicio_color: string | null;
  recurso_nombre: string | null;
}

interface DayViewProps {
  selectedDate: Date;
  reservas: Reserva[];
  onReservaClick: (reserva: Reserva) => void;
  onSlotClick: (date: Date, hour: number) => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);

export const DayView = ({ selectedDate, reservas, onReservaClick, onSlotClick }: DayViewProps) => {
  const dayReservas = useMemo(
    () =>
      reservas.filter((r) => {
        const inicio = parseISO(r.fecha_inicio);
        return inicio.toDateString() === selectedDate.toDateString();
      }),
    [reservas, selectedDate]
  );

  const getEventPosition = (fechaInicio: string, fechaFin: string) => {
    const inicio = parseISO(fechaInicio);
    const fin = parseISO(fechaFin);
    const hours = inicio.getHours();
    const minutes = inicio.getMinutes();
    const startMinutesFrom8AM = hours * 60 + minutes - 8 * 60;
    const durationMinutes = differenceInMinutes(fin, inicio);
    return { top: startMinutesFrom8AM, height: durationMinutes };
  };

  return (
    <Card className="p-4 overflow-auto">
      <div className="min-w-[600px]">
        <h2 className="text-lg font-semibold mb-4">
          {format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </h2>
        <div className="grid grid-cols-[80px_1fr] gap-0">
          {/* Time Column */}
          <div className="relative">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="text-xs text-muted-foreground text-right pr-2"
                style={{ height: "60px", lineHeight: "60px" }}
              >
                {hour.toString().padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Events Column */}
          <div
            className="relative border-l cursor-pointer hover:bg-accent/20 transition-colors"
            style={{ height: `${HOURS.length * 60}px` }}
            onClick={(e) => {
              if (e.target === e.currentTarget || (e.target as HTMLElement).className.includes("border-t")) {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickY = e.clientY - rect.top;
                const hour = Math.floor(clickY / 60) + 8;
                if (hour >= 8 && hour < 20) {
                  onSlotClick(selectedDate, hour);
                }
              }
            }}
          >
            {HOURS.map((hour, index) => (
              <div
                key={hour}
                className="absolute w-full border-t"
                style={{ top: `${index * 60}px`, height: "60px" }}
              />
            ))}

            {dayReservas.map((reserva) => {
              const { top, height } = getEventPosition(reserva.fecha_inicio, reserva.fecha_fin);
              const bgColor = reserva.servicio_color || "#6366f1";

              return (
                <div
                  key={reserva.id}
                  className="absolute left-2 right-2 rounded-md px-3 py-2 cursor-pointer hover:opacity-90 transition-opacity overflow-hidden shadow-md"
                  style={{
                    top: `${top}px`,
                    height: `${height}px`,
                    minHeight: "40px",
                    backgroundColor: bgColor,
                    color: "white",
                  }}
                  onClick={() => onReservaClick(reserva)}
                >
                  <div className="text-sm font-semibold">
                    {format(parseISO(reserva.fecha_inicio), "HH:mm")} -{" "}
                    {format(parseISO(reserva.fecha_fin), "HH:mm")}
                  </div>
                  <div className="text-sm font-medium mt-1">
                    {reserva.cliente_nombre || "Sin nombre"}
                  </div>
                  {height > 60 && (
                    <>
                      <div className="text-xs mt-1 opacity-90">
                        {reserva.servicio_nombre}
                      </div>
                      {reserva.recurso_nombre && (
                        <div className="text-xs opacity-75">
                          {reserva.recurso_nombre}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
};
