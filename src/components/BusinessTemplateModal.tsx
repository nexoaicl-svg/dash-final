import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, Clock, FileText, Briefcase, Edit2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface BusinessTemplate {
  servicios: Array<{
    nombre: string;
    descripcion: string;
    duracion_minutos: number;
    precio: number;
  }>;
  horarios: Array<{
    dia_semana: number;
    apertura: string;
    cierre: string;
    es_dia_libre: boolean;
  }>;
  politicas: {
    politica_cancelacion: string;
    ventana_reserva_min_horas: number;
    datos_requeridos: {
      email: boolean;
      rut: boolean;
      motivo_consulta: boolean;
    };
  };
}

const businessTemplates: Record<string, BusinessTemplate> = {
  salud: {
    servicios: [
      { nombre: "Consulta General", descripcion: "Consulta médica general", duracion_minutos: 30, precio: 35000 },
      { nombre: "Control Preventivo", descripcion: "Chequeo preventivo de salud", duracion_minutos: 45, precio: 45000 },
      { nombre: "Limpieza Dental", descripcion: "Limpieza y profilaxis dental", duracion_minutos: 60, precio: 40000 },
      { nombre: "Consulta Especializada", descripcion: "Consulta con especialista", duracion_minutos: 45, precio: 55000 },
    ],
    horarios: [
      { dia_semana: 1, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 2, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 3, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 4, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 5, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 6, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
      { dia_semana: 0, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
    ],
    politicas: {
      politica_cancelacion: "Cancelaciones con menos de 24 horas tienen cargo del 50%. No shows 100%.",
      ventana_reserva_min_horas: 4,
      datos_requeridos: { email: true, rut: true, motivo_consulta: true },
    },
  },
  belleza: {
    servicios: [
      { nombre: "Corte de Cabello", descripcion: "Corte y lavado", duracion_minutos: 45, precio: 15000 },
      { nombre: "Peinado", descripcion: "Peinado y brushing", duracion_minutos: 60, precio: 20000 },
      { nombre: "Manicure", descripcion: "Manicure completo", duracion_minutos: 45, precio: 12000 },
      { nombre: "Tinte Completo", descripcion: "Tinte de raíz y largo", duracion_minutos: 120, precio: 35000 },
      { nombre: "Barba", descripcion: "Arreglo de barba", duracion_minutos: 30, precio: 8000 },
    ],
    horarios: [
      { dia_semana: 1, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
      { dia_semana: 2, apertura: "10:00", cierre: "20:00", es_dia_libre: false },
      { dia_semana: 3, apertura: "10:00", cierre: "20:00", es_dia_libre: false },
      { dia_semana: 4, apertura: "10:00", cierre: "20:00", es_dia_libre: false },
      { dia_semana: 5, apertura: "10:00", cierre: "20:00", es_dia_libre: false },
      { dia_semana: 6, apertura: "09:00", cierre: "19:00", es_dia_libre: false },
      { dia_semana: 0, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
    ],
    politicas: {
      politica_cancelacion: "Cancelaciones con menos de 2 horas tienen cargo del 30%.",
      ventana_reserva_min_horas: 2,
      datos_requeridos: { email: false, rut: false, motivo_consulta: false },
    },
  },
  deporte: {
    servicios: [
      { nombre: "Cancha Fútbol", descripcion: "Cancha de fútbol sintético", duracion_minutos: 90, precio: 45000 },
      { nombre: "Cancha Tenis", descripcion: "Cancha de tenis profesional", duracion_minutos: 60, precio: 25000 },
      { nombre: "Cancha Pádel", descripcion: "Cancha de pádel techada", duracion_minutos: 90, precio: 35000 },
      { nombre: "Multicancha", descripcion: "Cancha multiuso", duracion_minutos: 60, precio: 30000 },
    ],
    horarios: [
      { dia_semana: 1, apertura: "08:00", cierre: "22:00", es_dia_libre: false },
      { dia_semana: 2, apertura: "08:00", cierre: "22:00", es_dia_libre: false },
      { dia_semana: 3, apertura: "08:00", cierre: "22:00", es_dia_libre: false },
      { dia_semana: 4, apertura: "08:00", cierre: "22:00", es_dia_libre: false },
      { dia_semana: 5, apertura: "08:00", cierre: "23:00", es_dia_libre: false },
      { dia_semana: 6, apertura: "08:00", cierre: "23:00", es_dia_libre: false },
      { dia_semana: 0, apertura: "09:00", cierre: "21:00", es_dia_libre: false },
    ],
    politicas: {
      politica_cancelacion: "Cancelaciones con menos de 12 horas tienen cargo del 100%.",
      ventana_reserva_min_horas: 1,
      datos_requeridos: { email: false, rut: false, motivo_consulta: false },
    },
  },
  alojamiento: {
    servicios: [
      { nombre: "Habitación Simple", descripcion: "Habitación individual con baño", duracion_minutos: 1440, precio: 55000 },
      { nombre: "Habitación Doble", descripcion: "Habitación doble con baño", duracion_minutos: 1440, precio: 75000 },
      { nombre: "Cabaña Familiar", descripcion: "Cabaña para 4 personas", duracion_minutos: 1440, precio: 120000 },
      { nombre: "Suite Premium", descripcion: "Suite con jacuzzi y vista", duracion_minutos: 1440, precio: 150000 },
    ],
    horarios: [
      { dia_semana: 1, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 2, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 3, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 4, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 5, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 6, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
      { dia_semana: 0, apertura: "00:00", cierre: "23:59", es_dia_libre: false },
    ],
    politicas: {
      politica_cancelacion: "Cancelaciones con menos de 48 horas tienen cargo del 100%. Check-in: 15:00, Check-out: 12:00",
      ventana_reserva_min_horas: 24,
      datos_requeridos: { email: true, rut: true, motivo_consulta: false },
    },
  },
  generico: {
    servicios: [
      { nombre: "Servicio Básico", descripcion: "Servicio estándar", duracion_minutos: 60, precio: 20000 },
      { nombre: "Servicio Premium", descripcion: "Servicio premium con extras", duracion_minutos: 90, precio: 35000 },
    ],
    horarios: [
      { dia_semana: 1, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 2, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 3, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 4, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 5, apertura: "09:00", cierre: "18:00", es_dia_libre: false },
      { dia_semana: 6, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
      { dia_semana: 0, apertura: "00:00", cierre: "00:00", es_dia_libre: true },
    ],
    politicas: {
      politica_cancelacion: "Cancelaciones con menos de 24 horas tienen cargo del 50%.",
      ventana_reserva_min_horas: 2,
      datos_requeridos: { email: false, rut: false, motivo_consulta: true },
    },
  },
};

const templateDescriptions: Record<string, { icon: string; title: string; description: string }> = {
  salud: {
    icon: "🏥",
    title: "Plantilla Salud",
    description: "Consultas médicas y dentales con horario profesional",
  },
  belleza: {
    icon: "💇‍♀️",
    title: "Plantilla Belleza",
    description: "Servicios de estética con horario extendido",
  },
  deporte: {
    icon: "⚽",
    title: "Plantilla Deporte",
    description: "Reservas de canchas con disponibilidad amplia",
  },
  alojamiento: {
    icon: "🏨",
    title: "Plantilla Alojamiento",
    description: "Tipos de habitaciones con reservas por día",
  },
  generico: {
    icon: "🏢",
    title: "Plantilla Genérica",
    description: "Servicios básicos con horario estándar",
  },
};

interface BusinessTemplateModalProps {
  open: boolean;
  onClose: () => void;
  businessType: string;
  organizacionId: string;
  onApplied: () => void;
}

export const BusinessTemplateModal = ({ open, onClose, businessType, organizacionId, onApplied }: BusinessTemplateModalProps) => {
  const [applying, setApplying] = useState(false);
  
  const template = businessTemplates[businessType];
  const description = templateDescriptions[businessType];
  
  // Estado editable de la plantilla
  const [editableTemplate, setEditableTemplate] = useState<BusinessTemplate>(template);

  if (!template || !description) return null;

  const handleApplyTemplate = async () => {
    setApplying(true);
    
    try {
      // 1. Insertar servicios
      const serviciosToInsert = editableTemplate.servicios.map(s => ({
        ...s,
        organizacion_id: organizacionId,
        activo: true,
      }));

      const { error: serviciosError } = await supabase
        .from("servicios")
        .insert(serviciosToInsert);

      if (serviciosError) throw serviciosError;

      // 2. Insertar/actualizar horarios
      // Primero eliminamos horarios existentes
      await supabase
        .from("horarios")
        .delete()
        .eq("organizacion_id", organizacionId);

      const horariosToInsert = editableTemplate.horarios.map(h => ({
        ...h,
        organizacion_id: organizacionId,
      }));

      const { error: horariosError } = await supabase
        .from("horarios")
        .insert(horariosToInsert);

      if (horariosError) throw horariosError;

      // 3. Actualizar políticas en config_agente
      const { error: configError } = await supabase
        .from("config_agente")
        .update({
          politica_cancelacion: editableTemplate.politicas.politica_cancelacion,
          ventana_reserva_min_horas: editableTemplate.politicas.ventana_reserva_min_horas,
          datos_requeridos: editableTemplate.politicas.datos_requeridos,
        })
        .eq("organizacion_id", organizacionId);

      if (configError) throw configError;

      toast.success("Plantilla aplicada exitosamente");
      onApplied();
      onClose();
    } catch (error) {
      console.error("Error applying template:", error);
      toast.error("Error al aplicar la plantilla");
    } finally {
      setApplying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <span className="text-3xl">{description.icon}</span>
            {description.title}
          </DialogTitle>
          <DialogDescription>{description.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Servicios */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="h-5 w-5" />
                Servicios Incluidos
              </CardTitle>
              <CardDescription>{template.servicios.length} servicios predefinidos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {editableTemplate.servicios.map((servicio, index) => (
                  <div key={index} className="p-3 border rounded-lg space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Nombre</Label>
                        <Input 
                          value={servicio.nombre}
                          onChange={(e) => {
                            const newServicios = [...editableTemplate.servicios];
                            newServicios[index].nombre = e.target.value;
                            setEditableTemplate({...editableTemplate, servicios: newServicios});
                          }}
                          className="h-8"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Precio</Label>
                        <Input 
                          type="number"
                          value={servicio.precio}
                          onChange={(e) => {
                            const newServicios = [...editableTemplate.servicios];
                            newServicios[index].precio = Number(e.target.value);
                            setEditableTemplate({...editableTemplate, servicios: newServicios});
                          }}
                          className="h-8"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs">Descripción</Label>
                      <Input 
                        value={servicio.descripcion}
                        onChange={(e) => {
                          const newServicios = [...editableTemplate.servicios];
                          newServicios[index].descripcion = e.target.value;
                          setEditableTemplate({...editableTemplate, servicios: newServicios});
                        }}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Duración (minutos)</Label>
                      <Input 
                        type="number"
                        value={servicio.duracion_minutos}
                        onChange={(e) => {
                          const newServicios = [...editableTemplate.servicios];
                          newServicios[index].duracion_minutos = Number(e.target.value);
                          setEditableTemplate({...editableTemplate, servicios: newServicios});
                        }}
                        className="h-8"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Horarios */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5" />
                Horarios de Atención
              </CardTitle>
              <CardDescription>Configuración de horarios por defecto</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {editableTemplate.horarios.map((horario, index) => {
                  const dias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
                  return (
                    <div key={horario.dia_semana} className="flex items-center gap-3 p-2 border-b last:border-0">
                      <span className="font-medium w-24 text-sm">{dias[horario.dia_semana]}</span>
                      <div className="flex gap-2 items-center flex-1">
                        <Input 
                          type="time"
                          value={horario.apertura}
                          disabled={horario.es_dia_libre}
                          onChange={(e) => {
                            const newHorarios = [...editableTemplate.horarios];
                            newHorarios[index].apertura = e.target.value;
                            setEditableTemplate({...editableTemplate, horarios: newHorarios});
                          }}
                          className="h-8 w-28"
                        />
                        <span className="text-sm">-</span>
                        <Input 
                          type="time"
                          value={horario.cierre}
                          disabled={horario.es_dia_libre}
                          onChange={(e) => {
                            const newHorarios = [...editableTemplate.horarios];
                            newHorarios[index].cierre = e.target.value;
                            setEditableTemplate({...editableTemplate, horarios: newHorarios});
                          }}
                          className="h-8 w-28"
                        />
                        <label className="flex items-center gap-1 text-xs">
                          <input 
                            type="checkbox"
                            checked={horario.es_dia_libre}
                            onChange={(e) => {
                              const newHorarios = [...editableTemplate.horarios];
                              newHorarios[index].es_dia_libre = e.target.checked;
                              setEditableTemplate({...editableTemplate, horarios: newHorarios});
                            }}
                          />
                          Cerrado
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Políticas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5" />
                Políticas y Reglas
              </CardTitle>
              <CardDescription>Configuración recomendada para tu industria</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-sm">Política de Cancelación</Label>
                <Textarea 
                  value={editableTemplate.politicas.politica_cancelacion}
                  onChange={(e) => {
                    setEditableTemplate({
                      ...editableTemplate,
                      politicas: {...editableTemplate.politicas, politica_cancelacion: e.target.value}
                    });
                  }}
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm">Ventana Mínima de Reserva (horas)</Label>
                <Input 
                  type="number"
                  value={editableTemplate.politicas.ventana_reserva_min_horas}
                  onChange={(e) => {
                    setEditableTemplate({
                      ...editableTemplate,
                      politicas: {...editableTemplate.politicas, ventana_reserva_min_horas: Number(e.target.value)}
                    });
                  }}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-sm mb-2 block">Datos Requeridos</Label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input 
                      type="checkbox"
                      checked={editableTemplate.politicas.datos_requeridos.email}
                      onChange={(e) => {
                        setEditableTemplate({
                          ...editableTemplate,
                          politicas: {
                            ...editableTemplate.politicas,
                            datos_requeridos: {...editableTemplate.politicas.datos_requeridos, email: e.target.checked}
                          }
                        });
                      }}
                    />
                    Email
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input 
                      type="checkbox"
                      checked={editableTemplate.politicas.datos_requeridos.rut}
                      onChange={(e) => {
                        setEditableTemplate({
                          ...editableTemplate,
                          politicas: {
                            ...editableTemplate.politicas,
                            datos_requeridos: {...editableTemplate.politicas.datos_requeridos, rut: e.target.checked}
                          }
                        });
                      }}
                    />
                    RUT/DNI
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input 
                      type="checkbox"
                      checked={editableTemplate.politicas.datos_requeridos.motivo_consulta}
                      onChange={(e) => {
                        setEditableTemplate({
                          ...editableTemplate,
                          politicas: {
                            ...editableTemplate.politicas,
                            datos_requeridos: {...editableTemplate.politicas.datos_requeridos, motivo_consulta: e.target.checked}
                          }
                        });
                      }}
                    />
                    Motivo de Consulta
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose} disabled={applying}>
              Cancelar
            </Button>
            <Button onClick={handleApplyTemplate} disabled={applying}>
              <Check className="h-4 w-4 mr-2" />
              {applying ? "Aplicando..." : "Aplicar Plantilla"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
