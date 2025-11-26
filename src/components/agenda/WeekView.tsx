import { useMemo } from "react";
import { format, parseISO, differenceInMinutes, addDays } from "date-fns";
import { es } from "date-fns/locale";
import { Card } from "@/components/ui/card";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  cliente_nombre: string | null;
  servicio_nombre: string | null;
  servicio_color: string | null;
  recurso_id: string | null;
}

interface WeekViewProps {
  weekStart: Date;
  reservas: Reserva[];
  onReservaClick: (reserva: Reserva) => void;
  onSlotClick: (date: Date, hour: number) => void;
  onReservaDrop: (reservaId: string, newDate: Date, newHour: number) => void;
}

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);

const AppointmentCard = ({ reserva, onClick }: { reserva: Reserva; onClick: () => void }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "appointment",
    item: { id: reserva.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const { top, height } = useMemo(() => {
    const inicio = parseISO(reserva.fecha_inicio);
    const fin = parseISO(reserva.fecha_fin);
    const hours = inicio.getHours();
    const minutes = inicio.getMinutes();
    const startMinutesFrom8AM = (hours * 60 + minutes) - (8 * 60);
    const durationMinutes = differenceInMinutes(fin, inicio);
    return { top: startMinutesFrom8AM, height: durationMinutes };
  }, [reserva.fecha_inicio, reserva.fecha_fin]);

  const bgColor = reserva.servicio_color || "#6366f1";

  return (
    <div
      ref={drag}
      className="absolute left-1 right-1 rounded-lg px-2 py-1.5 cursor-pointer hover:shadow-md transition-all overflow-hidden shadow-cal border border-white/20"
      style={{
        top: `${top}px`,
        height: `${height}px`,
        minHeight: "40px",
        backgroundColor: bgColor,
        color: "white",
        opacity: isDragging ? 0.5 : 1,
      }}
      onClick={onClick}
    >
      <div className="text-xs font-medium truncate">
        {format(parseISO(reserva.fecha_inicio), "HH:mm")}
      </div>
      <div className="text-sm font-semibold truncate">
        {reserva.cliente_nombre || "Sin nombre"}
      </div>
      {height > 50 && (
        <div className="text-xs truncate opacity-90 mt-0.5">
          {reserva.servicio_nombre}
        </div>
      )}
    </div>
  );
};

const DayColumn = ({
  day,
  reservas,
  onReservaClick,
  onSlotClick,
  onDrop,
}: {
  day: Date;
  reservas: Reserva[];
  onReservaClick: (reserva: Reserva) => void;
  onSlotClick: (date: Date, hour: number) => void;
  onDrop: (reservaId: string, date: Date, hour: number) => void;
}) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: "appointment",
    drop: (item: { id: string }, monitor) => {
      const offset = monitor.getClientOffset();
      if (offset) {
        const rect = document.getElementById(`day-${day.toISOString()}`)?.getBoundingClientRect();
        if (rect) {
          const relativeY = offset.y - rect.top;
          const hour = Math.floor(relativeY / 60) + 8;
          onDrop(item.id, day, hour);
        }
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  return (
    <div
      id={`day-${day.toISOString()}`}
      ref={drop}
      className={`relative border-l border-border/50 cursor-pointer hover:bg-muted/30 transition-all ${
        isOver ? "bg-primary/10" : ""
      }`}
      style={{
        gridRow: "2 / 3",
        height: `${HOURS.length * 60}px`,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickY = e.clientY - rect.top;
          const hour = Math.floor(clickY / 60) + 8;
          if (hour >= 8 && hour < 20) {
            onSlotClick(day, hour);
          }
        }
      }}
    >
      {HOURS.map((hour, index) => (
        <div
          key={hour}
          className="absolute w-full border-t border-border/30"
          style={{ top: `${index * 60}px`, height: "60px" }}
        />
      ))}
      {reservas.map((reserva) => (
        <AppointmentCard
          key={reserva.id}
          reserva={reserva}
          onClick={() => onReservaClick(reserva)}
        />
      ))}
    </div>
  );
};

export const WeekView = ({
  weekStart,
  reservas,
  onReservaClick,
  onSlotClick,
  onReservaDrop,
}: WeekViewProps) => {
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  return (
    <DndProvider backend={HTML5Backend}>
      <Card className="shadow-cal border-border/50">
        <div className="overflow-auto">
          <div className="min-w-[900px]">
            <div className="grid" style={{ gridTemplateColumns: "80px repeat(7, 1fr)", gap: "0" }}>
              {/* Header */}
              <div className="sticky top-0 bg-background z-10 border-b border-border/50 pb-3 mb-2">
                <div className="text-xs text-muted-foreground text-center font-medium">Hora</div>
              </div>
              {weekDays.map((day) => (
                <div
                  key={day.toISOString()}
                  className="sticky top-0 bg-background z-10 border-b border-border/50 pb-3 mb-2 text-center"
                >
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {format(day, "EEE", { locale: es })}
                  </div>
                  <div className="text-lg font-semibold mt-1">{format(day, "d", { locale: es })}</div>
                </div>
              ))}

              {/* Time Column */}
              <div className="relative" style={{ gridRow: "2 / 3" }}>
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="text-xs text-muted-foreground text-right pr-3 font-medium"
                    style={{ height: "60px", lineHeight: "60px" }}
                  >
                    {hour.toString().padStart(2, "0")}:00
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {weekDays.map((day) => {
                const dayReservas = reservas.filter((r) => {
                  const inicio = parseISO(r.fecha_inicio);
                  return inicio.toDateString() === day.toDateString();
                });

                return (
                  <DayColumn
                    key={day.toISOString()}
                    day={day}
                    reservas={dayReservas}
                    onReservaClick={onReservaClick}
                    onSlotClick={onSlotClick}
                    onDrop={onReservaDrop}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </Card>
    </DndProvider>
  );
};
