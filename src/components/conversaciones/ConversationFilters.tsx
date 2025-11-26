import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Instagram } from "lucide-react";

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

interface ConversationFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  canalFilter: string;
  onCanalChange: (value: string) => void;
  asignacionFilter: string;
  onAsignacionChange: (value: string) => void;
  iaFilter: string;
  onIaChange: (value: string) => void;
  estadoFilter: string;
  onEstadoChange: (value: string) => void;
  soloNoLeidos: boolean;
  onSoloNoLeidosChange: (value: boolean) => void;
  selectedLabels: string[];
  onLabelToggle: (labelId: string) => void;
  teamMembers: Perfil[];
  availableLabels: Label[];
  currentUserId: string | null;
}

export const ConversationFilters = ({
  searchQuery,
  onSearchChange,
  canalFilter,
  onCanalChange,
  asignacionFilter,
  onAsignacionChange,
  iaFilter,
  onIaChange,
  estadoFilter,
  onEstadoChange,
  soloNoLeidos,
  onSoloNoLeidosChange,
  selectedLabels,
  onLabelToggle,
  teamMembers,
  availableLabels,
  currentUserId,
}: ConversationFiltersProps) => {
  return (
    <div className="p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Búsqueda */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar conversaciones, clientes, mensajes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Filtros en grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-3">
        {/* Canal */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Canal</Label>
          <Select value={canalFilter} onValueChange={onCanalChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="whatsapp">
                <div className="flex items-center gap-2">
                  <FaWhatsapp className="h-3.5 w-3.5 text-green-500" />
                  WhatsApp
                </div>
              </SelectItem>
              <SelectItem value="instagram">
                <div className="flex items-center gap-2">
                  <Instagram className="h-3.5 w-3.5 text-pink-500" />
                  Instagram
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Asignación */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Asignación</Label>
          <Select value={asignacionFilter} onValueChange={onAsignacionChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="mios">Solo míos</SelectItem>
              <SelectItem value="sin-asignar">Sin asignar</SelectItem>
              {teamMembers.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.nombre_completo || member.email || "Sin nombre"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* IA */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">IA</Label>
          <Select value={iaFilter} onValueChange={onIaChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="activa">IA activa</SelectItem>
              <SelectItem value="inactiva">IA apagada</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Estado */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Estado</Label>
          <Select value={estadoFilter} onValueChange={onEstadoChange}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="abierta">Abiertas</SelectItem>
              <SelectItem value="pendiente">Pendientes</SelectItem>
              <SelectItem value="resuelto">Resueltas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Solo no leídos */}
        <div className="flex items-end">
          <div className="flex items-center space-x-2 h-9">
            <Switch
              id="no-leidos"
              checked={soloNoLeidos}
              onCheckedChange={onSoloNoLeidosChange}
            />
            <Label htmlFor="no-leidos" className="text-sm cursor-pointer">
              Solo no leídos
            </Label>
          </div>
        </div>
      </div>

      {/* Etiquetas */}
      {availableLabels.length > 0 && (
        <div>
          <Label className="text-xs text-muted-foreground mb-1.5 block">Etiquetas</Label>
          <div className="flex flex-wrap gap-2">
            {availableLabels.map((label) => (
              <Badge
                key={label.id}
                variant={selectedLabels.includes(label.id) ? "default" : "outline"}
                className="cursor-pointer transition-all"
                style={
                  selectedLabels.includes(label.id)
                    ? { backgroundColor: label.color, borderColor: label.color }
                    : { borderColor: label.color, color: label.color }
                }
                onClick={() => onLabelToggle(label.id)}
              >
                {label.name}
                {selectedLabels.includes(label.id) && (
                  <X className="ml-1 h-3 w-3" />
                )}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
