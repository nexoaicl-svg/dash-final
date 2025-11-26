import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useBusinessTerms } from "@/hooks/use-business-terms";

interface Profesional {
  id: string;
  nombre: string;
}

interface Servicio {
  id: string;
  nombre: string;
  color: string | null;
}

interface Label {
  id: string;
  name: string;
  color: string;
}

interface AgendaFiltersProps {
  profesionales: Profesional[];
  servicios: Servicio[];
  selectedProfesional: string;
  selectedServicio: string;
  selectedEstado: string;
  soloHoy: boolean;
  onProfesionalChange: (value: string) => void;
  onServicioChange: (value: string) => void;
  onEstadoChange: (value: string) => void;
  onSoloHoyChange: (value: boolean) => void;
}

export const AgendaFilters = ({
  profesionales,
  servicios,
  selectedProfesional,
  selectedServicio,
  selectedEstado,
  soloHoy,
  onProfesionalChange,
  onServicioChange,
  onEstadoChange,
  onSoloHoyChange,
}: AgendaFiltersProps) => {
  const { terms } = useBusinessTerms();

  return (
    <div className="flex flex-wrap items-center gap-4 p-4 bg-card rounded-lg border">
      <div className="flex items-center gap-2">
        <Label className="text-sm whitespace-nowrap">{terms.profesional}:</Label>
        <Select value={selectedProfesional} onValueChange={onProfesionalChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {profesionales.map((prof) => (
              <SelectItem key={prof.id} value={prof.id}>
                {prof.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-sm whitespace-nowrap">{terms.servicio}:</Label>
        <Select value={selectedServicio} onValueChange={onServicioChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            {servicios.map((serv) => (
              <SelectItem key={serv.id} value={serv.id}>
                {serv.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-sm whitespace-nowrap">Estado:</Label>
        <Select value={selectedEstado} onValueChange={onEstadoChange}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas</SelectItem>
            <SelectItem value="confirmada">Confirmada</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="cancelada">Cancelada</SelectItem>
            <SelectItem value="no_show">No asistió</SelectItem>
            <SelectItem value="completada">Completada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Switch
          id="solo-hoy"
          checked={soloHoy}
          onCheckedChange={onSoloHoyChange}
        />
        <Label htmlFor="solo-hoy" className="text-sm cursor-pointer">
          Solo hoy
        </Label>
      </div>
    </div>
  );
};
