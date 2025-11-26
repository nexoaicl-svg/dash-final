import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Send, Tag, X, Phone, Mail, User } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Instagram } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Cliente {
  id: string;
  nombre: string | null;
  telefono: string | null;
  email: string | null;
}

interface Perfil {
  id: string;
  nombre_completo: string | null;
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

interface Conversacion {
  id: string;
  cliente_id: string;
  canal: string | null;
  estado: string | null;
  ia_activa: boolean | null;
  clientes: Cliente | null;
  conversation_labels?: ConversationLabel[];
}

interface Mensaje {
  id: string;
  contenido: string | null;
  rol: string | null;
  creado_en: string | null;
}

interface ChatWindowProps {
  conversacion: Conversacion;
  mensajes: Mensaje[];
  onSendMessage: (content: string, type: "reply" | "private_note") => void;
  onToggleIA: (checked: boolean) => void;
  onEstadoChange: (estado: string) => void;
  onAsignarUsuario: (userId: string) => void;
  onAgregarLabel: (labelId: string) => void;
  onEliminarLabel: (labelId: string) => void;
  onCrearLabel: (name: string, color: string) => void;
  teamMembers: Perfil[];
  availableLabels: Label[];
}

export const ChatWindow = ({
  conversacion,
  mensajes,
  onSendMessage,
  onToggleIA,
  onEstadoChange,
  onAsignarUsuario,
  onAgregarLabel,
  onEliminarLabel,
  onCrearLabel,
  teamMembers,
  availableLabels,
}: ChatWindowProps) => {
  const [nuevoMensaje, setNuevoMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"reply" | "private_note">("reply");
  const [showLabelInput, setShowLabelInput] = useState(false);
  const [newLabelName, setNewLabelName] = useState("");
  const [newLabelColor, setNewLabelColor] = useState("#3B82F6");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [mensajes]);

  const handleEnviar = () => {
    if (!nuevoMensaje.trim()) return;
    onSendMessage(nuevoMensaje, tipoMensaje);
    setNuevoMensaje("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const handleCrearLabelClick = () => {
    if (!newLabelName.trim()) return;
    onCrearLabel(newLabelName, newLabelColor);
    setNewLabelName("");
    setShowLabelInput(false);
  };

  const conversationLabels = conversacion.conversation_labels?.map((cl) => cl.labels) || [];
  const availableLabelsToAdd = availableLabels.filter(
    (label) => !conversationLabels.some((cl) => cl.id === label.id)
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            {conversacion.canal === "whatsapp" ? (
              <FaWhatsapp className="h-5 w-5 text-green-500" />
            ) : (
              <Instagram className="h-5 w-5 text-pink-500" />
            )}
            <div>
              <h2 className="font-semibold text-lg">
                {conversacion.clientes?.nombre || conversacion.clientes?.telefono || "Sin nombre"}
              </h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {conversacion.clientes?.telefono && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    {conversacion.clientes.telefono}
                  </span>
                )}
                {conversacion.clientes?.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {conversacion.clientes.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* IA Toggle */}
            <div className="flex items-center space-x-2">
              <Switch
                id="ia-activa"
                checked={conversacion.ia_activa || false}
                onCheckedChange={onToggleIA}
              />
              <Label htmlFor="ia-activa" className="cursor-pointer">
                IA {conversacion.ia_activa ? "Activa" : "Inactiva"}
              </Label>
            </div>

            {/* Asignar */}
            <Select onValueChange={onAsignarUsuario}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Asignar a..." />
              </SelectTrigger>
              <SelectContent>
                {teamMembers.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.nombre_completo || member.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Estado */}
            <Select value={conversacion.estado || "abierta"} onValueChange={onEstadoChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="abierta">Abierta</SelectItem>
                <SelectItem value="pendiente">Pendiente</SelectItem>
                <SelectItem value="resuelto">Resuelta</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Labels */}
        <div className="flex items-center gap-2 flex-wrap">
          <Tag className="h-4 w-4 text-muted-foreground" />
          {conversationLabels.map((label) => (
            <Badge
              key={label.id}
              variant="secondary"
              style={{ backgroundColor: `${label.color}20`, color: label.color }}
              className="cursor-pointer"
              onClick={() => onEliminarLabel(label.id)}
            >
              {label.name}
              <X className="ml-1 h-3 w-3" />
            </Badge>
          ))}

          {/* Add label dropdown */}
          {availableLabelsToAdd.length > 0 && (
            <Select onValueChange={onAgregarLabel}>
              <SelectTrigger className="h-6 w-[120px] text-xs">
                <SelectValue placeholder="+ Etiqueta" />
              </SelectTrigger>
              <SelectContent>
                {availableLabelsToAdd.map((label) => (
                  <SelectItem key={label.id} value={label.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: label.color }}
                      />
                      {label.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Create new label */}
          {!showLabelInput && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs"
              onClick={() => setShowLabelInput(true)}
            >
              + Nueva etiqueta
            </Button>
          )}

          {showLabelInput && (
            <div className="flex items-center gap-2">
              <Input
                placeholder="Nombre"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                className="h-6 w-32 text-xs"
              />
              <input
                type="color"
                value={newLabelColor}
                onChange={(e) => setNewLabelColor(e.target.value)}
                className="h-6 w-12 cursor-pointer"
              />
              <Button size="sm" className="h-6 text-xs" onClick={handleCrearLabelClick}>
                Crear
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 text-xs"
                onClick={() => setShowLabelInput(false)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {mensajes.map((mensaje) => (
            <div
              key={mensaje.id}
              className={cn(
                "flex",
                mensaje.rol === "user" ? "justify-start" : "justify-end"
              )}
            >
              <div
                className={cn(
                  "max-w-[70%] rounded-lg p-3",
                  mensaje.rol === "user"
                    ? "bg-accent"
                    : mensaje.rol === "private_note"
                    ? "bg-yellow-500/20 border border-yellow-500"
                    : "bg-primary text-primary-foreground"
                )}
              >
                {mensaje.rol === "private_note" && (
                  <Badge variant="outline" className="mb-2 text-xs">
                    Nota privada
                  </Badge>
                )}
                <p className="text-sm whitespace-pre-wrap">{mensaje.contenido}</p>
                {mensaje.creado_en && (
                  <p className="text-xs opacity-70 mt-1">
                    {formatDistanceToNow(new Date(mensaje.creado_en), {
                      addSuffix: true,
                      locale: es,
                    })}
                  </p>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t">
        <Tabs value={tipoMensaje} onValueChange={(v) => setTipoMensaje(v as any)} className="mb-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="reply">Responder</TabsTrigger>
            <TabsTrigger value="private_note">Nota privada</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <Input
            placeholder={
              tipoMensaje === "reply"
                ? "Escribe tu respuesta..."
                : "Nota privada (no visible para el cliente)..."
            }
            value={nuevoMensaje}
            onChange={(e) => setNuevoMensaje(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button onClick={handleEnviar} disabled={!nuevoMensaje.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
