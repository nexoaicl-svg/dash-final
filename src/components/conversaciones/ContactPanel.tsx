import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, User, Calendar, MessageSquare, Star } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface Cliente {
  id: string;
  nombre: string | null;
  telefono: string | null;
  email: string | null;
  calificacion: string | null;
  notas_crm: string | null;
  creado_en: string;
}

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: string | null;
  servicios: {
    nombre: string;
  } | null;
}

interface ConversacionHistorial {
  id: string;
  canal: string | null;
  creado_en: string | null;
  ultimo_mensaje: string | null;
  estado: string | null;
}

interface ContactPanelProps {
  clienteId: string;
  currentConversationId: string;
  onConversationSelect: (id: string) => void;
}

export const ContactPanel = ({
  clienteId,
  currentConversationId,
  onConversationSelect,
}: ContactPanelProps) => {
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [conversaciones, setConversaciones] = useState<ConversacionHistorial[]>([]);

  useEffect(() => {
    const loadClienteData = async () => {
      // Load cliente info
      const { data: clienteData } = await supabase
        .from("clientes")
        .select("*")
        .eq("id", clienteId)
        .single();

      if (clienteData) {
        setCliente(clienteData);
      }

      // Load reservas
      const { data: reservasData } = await supabase
        .from("reservas")
        .select(`
          id,
          fecha_inicio,
          fecha_fin,
          estado,
          servicios (
            nombre
          )
        `)
        .eq("cliente_id", clienteId)
        .order("fecha_inicio", { ascending: false })
        .limit(10);

      if (reservasData) {
        setReservas(reservasData as any);
      }

      // Load conversaciones históricas
      const { data: conversacionesData } = await supabase
        .from("conversaciones")
        .select("id, canal, creado_en, ultimo_mensaje, estado")
        .eq("cliente_id", clienteId)
        .order("creado_en", { ascending: false });

      if (conversacionesData) {
        setConversaciones(conversacionesData);
      }
    };

    loadClienteData();
  }, [clienteId]);

  if (!cliente) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Cargando información...
      </div>
    );
  }

  const getCalificacionColor = (calificacion: string | null) => {
    switch (calificacion) {
      case "caliente":
        return "text-red-500";
      case "tibio":
        return "text-orange-500";
      case "frio":
        return "text-blue-500";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-4">
        {/* Cliente Info */}
        <Card className="p-4">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <User className="h-5 w-5" />
            Información del cliente
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{cliente.nombre || "Sin nombre"}</span>
            </div>

            {cliente.telefono && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.telefono}</span>
              </div>
            )}

            {cliente.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.email}</span>
              </div>
            )}

            {cliente.calificacion && (
              <div className="flex items-center gap-2 text-sm">
                <Star className={`h-4 w-4 ${getCalificacionColor(cliente.calificacion)}`} />
                <span className="capitalize">{cliente.calificacion}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Cliente desde {formatDistanceToNow(new Date(cliente.creado_en), { locale: es, addSuffix: true })}
            </div>
          </div>

          {cliente.notas_crm && (
            <>
              <Separator className="my-3" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Notas CRM</p>
                <p className="text-sm">{cliente.notas_crm}</p>
              </div>
            </>
          )}
        </Card>

        {/* Historial de citas */}
        {reservas.length > 0 && (
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Historial de citas ({reservas.length})
            </h3>
            <div className="space-y-2">
              {reservas.slice(0, 5).map((reserva) => (
                <div
                  key={reserva.id}
                  className="p-2 rounded-md bg-accent/50 text-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">
                      {reserva.servicios?.nombre || "Servicio"}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {reserva.estado}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(reserva.fecha_inicio).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Conversaciones anteriores */}
        {conversaciones.length > 1 && (
          <Card className="p-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Conversaciones anteriores ({conversaciones.length})
            </h3>
            <div className="space-y-2">
              {conversaciones.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => onConversationSelect(conv.id)}
                  className={`p-2 rounded-md cursor-pointer transition-colors text-sm ${
                    conv.id === currentConversationId
                      ? "bg-primary/20 border border-primary"
                      : "bg-accent/50 hover:bg-accent"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="outline" className="text-xs">
                      {conv.canal}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {conv.creado_en &&
                        formatDistanceToNow(new Date(conv.creado_en), {
                          locale: es,
                          addSuffix: true,
                        })}
                    </span>
                  </div>
                  {conv.ultimo_mensaje && (
                    <p className="text-xs text-muted-foreground truncate">
                      {conv.ultimo_mensaje}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </ScrollArea>
  );
};
