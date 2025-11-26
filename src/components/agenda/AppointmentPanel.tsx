import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { 
  User, 
  Phone, 
  Clock, 
  DollarSign, 
  Calendar as CalendarIcon, 
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
  Bell
} from "lucide-react";
import { Link } from "react-router-dom";
import { WaitingListModal } from "./WaitingListModal";

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  cliente_id: string | null;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  servicio_nombre: string | null;
  servicio_precio: number | null;
  recurso_id: string | null;
  recurso_nombre: string | null;
  estado: string | null;
  notas: string | null;
  agendado_por_ia: boolean | null;
}

interface AppointmentPanelProps {
  reserva: Reserva | null;
  open: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

export const AppointmentPanel = ({ reserva, open, onClose, onUpdate }: AppointmentPanelProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showWaitingList, setShowWaitingList] = useState(false);

  const handleUpdateStatus = async (newStatus: "cancelada" | "completada" | "confirmada" | "no_show" | "pendiente" | "reprogramada") => {
    if (!reserva) return;

    setLoading(true);
    const { error } = await supabase
      .from("reservas")
      .update({ estado: newStatus })
      .eq("id", reserva.id);

    setLoading(false);

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Estado actualizado",
        description: `Cita marcada como ${newStatus}`,
      });
      onUpdate();
    }
  };

  const handleCancel = async () => {
    await handleUpdateStatus("cancelada");
    setShowWaitingList(true);
  };
  
  const handleConfirm = () => handleUpdateStatus("confirmada");
  const handleComplete = () => handleUpdateStatus("completada");
  const handleNoShow = () => handleUpdateStatus("no_show");

  if (!reserva) return null;

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Detalles de la Cita</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <Badge
              variant={
                reserva.estado === "confirmada" ? "default" :
                reserva.estado === "cancelada" ? "destructive" :
                reserva.estado === "completada" ? "default" :
                "secondary"
              }
              className="capitalize"
            >
              {reserva.estado}
            </Badge>
            {reserva.agendado_por_ia && (
              <Badge variant="outline" className="gap-1">
                <span className="text-xs">🤖</span>
                Agendado por IA
              </Badge>
            )}
          </div>

          {/* Client Info */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Información del Cliente</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{reserva.cliente_nombre || "Sin nombre"}</span>
              </div>
              {reserva.cliente_telefono && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{reserva.cliente_telefono}</span>
                </div>
              )}
              {reserva.cliente_id && (
                <Link to={`/mensajes?cliente=${reserva.cliente_id}`}>
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Ver historial de mensajes
                  </Button>
                </Link>
              )}
            </div>
          </div>

          <Separator />

          {/* Appointment Details */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Detalles de la Cita</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="font-medium">{reserva.servicio_nombre}</p>
                  <p className="text-muted-foreground">
                    {format(parseISO(reserva.fecha_inicio), "dd/MM/yyyy HH:mm", { locale: es })} - 
                    {format(parseISO(reserva.fecha_fin), "HH:mm")}
                  </p>
                </div>
              </div>
              {reserva.servicio_precio && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>${reserva.servicio_precio.toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{reserva.recurso_nombre}</span>
              </div>
              {reserva.notas && (
                <div className="mt-2 p-3 bg-muted rounded-md">
                  <p className="text-sm font-medium mb-1">Notas:</p>
                  <p className="text-sm text-muted-foreground">{reserva.notas}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Acciones</h3>
            
            <div className="grid grid-cols-2 gap-2">
              {reserva.estado !== "confirmada" && (
                <Button
                  variant="outline"
                  onClick={handleConfirm}
                  disabled={loading}
                  className="gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Confirmar
                </Button>
              )}
              
              {reserva.estado !== "completada" && (
                <Button
                  variant="outline"
                  onClick={handleComplete}
                  disabled={loading}
                  className="gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Completada
                </Button>
              )}
              
              {reserva.estado !== "no_show" && (
                <Button
                  variant="outline"
                  onClick={handleNoShow}
                  disabled={loading}
                  className="gap-2"
                >
                  <AlertCircle className="h-4 w-4" />
                  No asistió
                </Button>
              )}
              
              {reserva.estado !== "cancelada" && (
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={loading}
                  className="gap-2"
                >
                  <XCircle className="h-4 w-4" />
                  Cancelar
                </Button>
              )}
            </div>

            {/* Send Confirmation - Placeholder for future WA/IG integration */}
            <Button variant="secondary" className="w-full gap-2" disabled>
              <Send className="h-4 w-4" />
              Reenviar confirmación (Próximamente)
            </Button>
          </div>
        </div>
      </SheetContent>

      {reserva && (
        <WaitingListModal
          open={showWaitingList}
          onClose={() => setShowWaitingList(false)}
          reservaId={reserva.id}
          fechaInicio={reserva.fecha_inicio}
          servicioNombre={reserva.servicio_nombre || ""}
          profesionalId={reserva.recurso_id || ""}
        />
      )}
    </Sheet>
  );
};
