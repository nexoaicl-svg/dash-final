import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FaWhatsapp } from "react-icons/fa";
import { Instagram } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Cliente {
  id: string;
  nombre: string | null;
  telefono: string | null;
  email: string | null;
}

interface Label {
  id: string;
  name: string;
  color: string;
}

interface ConversationLabel {
  label_id: string;
  labels: Label;
}

interface Perfil {
  id: string;
  nombre_completo: string | null;
  email: string | null;
}

interface ConversationAssignment {
  user_id: string;
  perfiles: Perfil | null;
}

interface Conversacion {
  id: string;
  cliente_id: string;
  canal: string | null;
  estado: string | null;
  fecha_actualizacion: string | null;
  ultimo_mensaje: string | null;
  ia_activa: boolean | null;
  clientes: Cliente | null;
  conversation_labels?: ConversationLabel[];
  conversation_assignments?: ConversationAssignment[];
  unread_count?: number;
}

interface ConversationListItemProps {
  conversacion: Conversacion;
  isSelected: boolean;
  onClick: () => void;
}

export const ConversationListItem = ({
  conversacion,
  isSelected,
  onClick,
}: ConversationListItemProps) => {
  const clienteNombre = conversacion.clientes?.nombre || conversacion.clientes?.telefono || "Sin nombre";
  const hasUnread = (conversacion.unread_count || 0) > 0;

  const getInitials = (nombre: string) => {
    return nombre
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const assignedUser = conversacion.conversation_assignments?.[0]?.perfiles;

  return (
    <div
      onClick={onClick}
      className={cn(
        "p-4 border-b cursor-pointer transition-all hover:bg-accent/50",
        isSelected && "bg-accent border-l-4 border-l-primary",
        hasUnread && "bg-accent/30"
      )}
    >
      <div className="flex items-start gap-3">
        {/* Avatar + Canal Icon */}
        <div className="relative">
          <Avatar className="h-12 w-12">
            <AvatarFallback className={cn(
              "text-sm font-semibold",
              hasUnread && "bg-primary text-primary-foreground"
            )}>
              {getInitials(clienteNombre)}
            </AvatarFallback>
          </Avatar>
          
          {/* Canal badge */}
          <div className="absolute -bottom-1 -right-1 bg-background rounded-full p-0.5 border">
            {conversacion.canal === "whatsapp" ? (
              <FaWhatsapp className="h-3.5 w-3.5 text-green-500" />
            ) : (
              <Instagram className="h-3.5 w-3.5 text-pink-500" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1">
            <div className="flex items-center gap-2">
              <h4 className={cn(
                "font-semibold truncate",
                hasUnread && "font-bold"
              )}>
                {clienteNombre}
              </h4>
              {hasUnread && (
                <Badge variant="destructive" className="h-5 px-1.5 text-xs">
                  {conversacion.unread_count}
                </Badge>
              )}
            </div>
            
            {/* Time */}
            {conversacion.fecha_actualizacion && (
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                {formatDistanceToNow(new Date(conversacion.fecha_actualizacion), {
                  addSuffix: true,
                  locale: es,
                })}
              </span>
            )}
          </div>

          {/* Last message preview */}
          {conversacion.ultimo_mensaje && (
            <p className={cn(
              "text-sm text-muted-foreground truncate mb-2",
              hasUnread && "font-medium text-foreground"
            )}>
              {conversacion.ultimo_mensaje}
            </p>
          )}

          {/* Labels & Assigned user */}
          <div className="flex items-center gap-2 flex-wrap">
            {conversacion.conversation_labels?.slice(0, 3).map((cl) => (
              <Badge
                key={cl.label_id}
                variant="secondary"
                className="text-xs"
                style={{
                  backgroundColor: `${cl.labels.color}20`,
                  color: cl.labels.color,
                  borderColor: cl.labels.color,
                }}
              >
                {cl.labels.name}
              </Badge>
            ))}
            
            {assignedUser && (
              <Badge variant="outline" className="text-xs">
                {assignedUser.nombre_completo?.split(" ")[0] || assignedUser.email}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
