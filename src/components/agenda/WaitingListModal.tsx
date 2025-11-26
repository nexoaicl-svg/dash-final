import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Bell, User, Phone, Calendar } from "lucide-react";

interface WaitingListEntry {
  id: string;
  cliente_id: string;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  servicio_nombre: string | null;
  profesional_nombre: string | null;
  fecha_deseada: string;
  creado_en: string;
}

interface WaitingListModalProps {
  open: boolean;
  onClose: () => void;
  reservaId: string;
  fechaInicio: string;
  servicioNombre: string;
  profesionalId: string;
}

export const WaitingListModal = ({
  open,
  onClose,
  reservaId,
  fechaInicio,
  servicioNombre,
  profesionalId,
}: WaitingListModalProps) => {
  const { toast } = useToast();
  const [waitingList, setWaitingList] = useState<WaitingListEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [notifying, setNotifying] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      fetchWaitingList();
    }
  }, [open]);

  const fetchWaitingList = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("organizacion_id")
      .eq("id", user.id)
      .single();

    if (!perfil) return;

    const fechaDesde = new Date(fechaInicio);
    fechaDesde.setHours(0, 0, 0, 0);
    const fechaHasta = new Date(fechaInicio);
    fechaHasta.setHours(23, 59, 59, 999);

    const { data } = await supabase
      .from("waiting_list")
      .select(`
        id,
        cliente_id,
        fecha_deseada,
        creado_en,
        clientes(nombre, telefono),
        servicios(nombre),
        profesionales(nombre)
      `)
      .eq("organizacion_id", perfil.organizacion_id)
      .eq("profesional_id", profesionalId)
      .eq("estado", "esperando")
      .gte("fecha_deseada", fechaDesde.toISOString())
      .lte("fecha_deseada", fechaHasta.toISOString())
      .order("creado_en", { ascending: true });

    if (data) {
      const formatted = data.map((entry: any) => ({
        id: entry.id,
        cliente_id: entry.cliente_id,
        cliente_nombre: entry.clientes?.nombre || null,
        cliente_telefono: entry.clientes?.telefono || null,
        servicio_nombre: entry.servicios?.nombre || null,
        profesional_nombre: entry.profesionales?.nombre || null,
        fecha_deseada: entry.fecha_deseada,
        creado_en: entry.creado_en,
      }));
      setWaitingList(formatted);
    }
    setLoading(false);
  };

  const handleNotify = async (waitingListId: string, clienteId: string) => {
    setNotifying(waitingListId);

    // Update waiting list entry
    const expiraEn = new Date();
    expiraEn.setMinutes(expiraEn.getMinutes() + 15);

    const { error: updateError } = await supabase
      .from("waiting_list")
      .update({
        estado: "notificado",
        notificado_en: new Date().toISOString(),
        expira_en: expiraEn.toISOString(),
        reserva_id_cancelada: reservaId,
      })
      .eq("id", waitingListId);

    if (updateError) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la lista de espera",
        variant: "destructive",
      });
      setNotifying(null);
      return;
    }

    // Call edge function to send notification
    const { error: notifyError } = await supabase.functions.invoke(
      "notify-waiting-list",
      {
        body: {
          waitingListId,
          clienteId,
          reservaId,
          fechaInicio,
          servicioNombre,
        },
      }
    );

    if (notifyError) {
      toast({
        title: "Error",
        description: "No se pudo enviar la notificación",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Notificación enviada",
        description: "El cliente fue notificado. Tiene 15 min para confirmar.",
      });
    }

    setNotifying(null);
    fetchWaitingList();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Lista de Espera Disponible
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-muted p-4 rounded-lg">
            <p className="text-sm font-medium">Turno liberado:</p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(fechaInicio), "EEEE d 'de' MMMM 'a las' HH:mm", { locale: es })}
            </p>
            <p className="text-sm text-muted-foreground">{servicioNombre}</p>
          </div>

          {loading ? (
            <p className="text-center text-muted-foreground py-8">Cargando lista de espera...</p>
          ) : waitingList.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No hay clientes en lista de espera para este horario</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-medium">
                Clientes esperando ({waitingList.length}):
              </p>
              {waitingList.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{entry.cliente_nombre || "Sin nombre"}</span>
                    </div>
                    {entry.cliente_telefono && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        <span>{entry.cliente_telefono}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>
                        En espera desde{" "}
                        {format(new Date(entry.creado_en), "d MMM HH:mm", { locale: es })}
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleNotify(entry.id, entry.cliente_id)}
                    disabled={notifying === entry.id}
                    className="gap-2"
                  >
                    <Bell className="h-4 w-4" />
                    {notifying === entry.id ? "Notificando..." : "Notificar"}
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
