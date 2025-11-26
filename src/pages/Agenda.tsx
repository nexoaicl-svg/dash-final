import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { format, addDays, startOfWeek, startOfMonth, startOfDay, endOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock } from "lucide-react";
import { useBusinessTerms } from "@/hooks/use-business-terms";
import { AgendaFilters } from "@/components/agenda/AgendaFilters";
import { AppointmentPanel } from "@/components/agenda/AppointmentPanel";
import { WeekView } from "@/components/agenda/WeekView";
import { DayView } from "@/components/agenda/DayView";
import { MonthView } from "@/components/agenda/MonthView";
import { ListView } from "@/components/agenda/ListView";
import { useIsMobile } from "@/hooks/use-mobile";

interface Reserva {
  id: string;
  fecha_inicio: string;
  fecha_fin: string;
  cliente_id: string | null;
  cliente_nombre: string | null;
  cliente_telefono: string | null;
  servicio_nombre: string | null;
  servicio_color: string | null;
  servicio_precio: number | null;
  recurso_id: string | null;
  recurso_nombre: string | null;
  agendado_por_ia: boolean | null;
  estado: string | null;
  notas: string | null;
  organizacion_id: string | null;
}

interface Profesional {
  id: string;
  nombre: string;
  especialidad: string | null;
}

interface Cliente {
  id: string;
  nombre: string | null;
  telefono: string | null;
}

interface Servicio {
  id: string;
  nombre: string;
  duracion_minutos: number | null;
  precio: number | null;
  color: string | null;
}

const Agenda = () => {
  const { terms } = useBusinessTerms();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'month' | 'list'>(isMobile ? 'list' : 'week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
  const [showPanel, setShowPanel] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; hour: number } | null>(null);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [showAddToWaitingList, setShowAddToWaitingList] = useState(false);

  // Filters
  const [selectedProfesional, setSelectedProfesional] = useState("todos");
  const [selectedServicio, setSelectedServicio] = useState("todos");
  const [selectedEstado, setSelectedEstado] = useState("todas");
  const [soloHoy, setSoloHoy] = useState(false);

  // Form state
  const [newReserva, setNewReserva] = useState({
    clienteId: "",
    servicioId: "",
    profesionalId: "",
    hora: "",
    notas: "",
  });

  useEffect(() => {
    fetchOrganizacionId();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      fetchData();
    }
  }, [organizacionId, currentDate, calendarView]);

  // Real-time subscriptions
  useEffect(() => {
    if (!organizacionId) return;

    const channel = supabase
      .channel('agenda-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reservas',
          filter: `organizacion_id=eq.${organizacionId}`,
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [organizacionId]);

  const fetchOrganizacionId = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("organizacion_id")
      .eq("id", user.id)
      .single();

    if (perfil) {
      setOrganizacionId(perfil.organizacion_id);
    }
  };

  const fetchData = async () => {
    if (!organizacionId) return;

    let startDate, endDate;

    if (soloHoy) {
      startDate = startOfDay(new Date());
      endDate = endOfDay(new Date());
    } else if (calendarView === 'day') {
      startDate = startOfDay(currentDate);
      endDate = endOfDay(currentDate);
    } else if (calendarView === 'week') {
      startDate = startOfWeek(currentDate, { locale: es });
      endDate = addDays(startDate, 7);
    } else if (calendarView === 'month') {
      startDate = startOfMonth(currentDate);
      endDate = addDays(startDate, 35); // ~5 weeks
    } else {
      // List view - show upcoming 100 appointments
      startDate = new Date();
      endDate = addDays(startDate, 90);
    }

    // Fetch reservas with client and service data
    let query = supabase
      .from("reservas")
      .select(`
        id,
        fecha_inicio,
        fecha_fin,
        estado,
        notas,
        agendado_por_ia,
        organizacion_id,
        cliente_id,
        clientes(nombre, telefono),
        servicio_id,
        servicios(nombre, precio, color),
        profesional_id,
        profesionales(nombre)
      `)
      .eq("organizacion_id", organizacionId)
      .gte("fecha_inicio", startDate.toISOString())
      .lt("fecha_inicio", endDate.toISOString())
      .order("fecha_inicio", { ascending: true });

    const { data: reservasData } = await query;

    if (reservasData) {
      const formattedReservas = reservasData.map((r: any) => ({
        id: r.id,
        fecha_inicio: r.fecha_inicio,
        fecha_fin: r.fecha_fin,
        estado: r.estado,
        notas: r.notas,
        agendado_por_ia: r.agendado_por_ia,
        organizacion_id: r.organizacion_id,
        cliente_id: r.cliente_id,
        cliente_nombre: r.clientes?.nombre || null,
        cliente_telefono: r.clientes?.telefono || null,
        servicio_nombre: r.servicios?.nombre || null,
        servicio_precio: r.servicios?.precio || null,
        servicio_color: r.servicios?.color || null,
        recurso_id: r.profesional_id,
        recurso_nombre: r.profesionales?.nombre || null,
      }));
      setReservas(formattedReservas);
    }

    // Fetch profesionales
    const { data: profesionalesData } = await supabase
      .from("profesionales")
      .select("*")
      .eq("organizacion_id", organizacionId)
      .eq("activo", true);

    if (profesionalesData) {
      setProfesionales(profesionalesData);
    }

    // Fetch clientes
    const { data: clientesData } = await supabase
      .from("clientes")
      .select("id, nombre, telefono")
      .eq("organizacion_id", organizacionId)
      .order("nombre");

    if (clientesData) {
      setClientes(clientesData);
    }

    // Fetch servicios
    const { data: serviciosData } = await supabase
      .from("servicios")
      .select("*")
      .eq("organizacion_id", organizacionId)
      .eq("activo", true);

    if (serviciosData) {
      setServicios(serviciosData);
    }
  };

  const filteredReservas = useMemo(() => {
    return reservas.filter((r) => {
      if (selectedProfesional !== "todos" && r.recurso_id !== selectedProfesional) return false;
      if (selectedServicio !== "todos") {
        const servicio = servicios.find(s => s.nombre === r.servicio_nombre);
        if (!servicio || servicio.id !== selectedServicio) return false;
      }
      if (selectedEstado !== "todas" && r.estado !== selectedEstado) return false;
      return true;
    });
  }, [reservas, selectedProfesional, selectedServicio, selectedEstado, servicios]);

  const handlePrevious = () => {
    if (calendarView === 'day') {
      setCurrentDate(addDays(currentDate, -1));
    } else if (calendarView === 'week') {
      setCurrentDate(addDays(currentDate, -7));
    } else if (calendarView === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    }
  };

  const handleNext = () => {
    if (calendarView === 'day') {
      setCurrentDate(addDays(currentDate, 1));
    } else if (calendarView === 'week') {
      setCurrentDate(addDays(currentDate, 7));
    } else if (calendarView === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSoloHoy(false);
  };

  const handleReservaClick = (reserva: Reserva) => {
    setSelectedReserva(reserva);
    setShowPanel(true);
  };

  const handleSlotClick = (date: Date, hour: number) => {
    setSelectedSlot({ date, hour });
    setNewReserva({
      clienteId: "",
      servicioId: "",
      profesionalId: selectedProfesional !== "todos" ? selectedProfesional : "",
      hora: `${hour.toString().padStart(2, "0")}:00`,
      notas: "",
    });
    setShowCreateModal(true);
  };

  const handleReservaDrop = async (reservaId: string, newDate: Date, newHour: number) => {
    const reserva = reservas.find(r => r.id === reservaId);
    if (!reserva) return;

    const servicio = servicios.find(s => s.nombre === reserva.servicio_nombre);
    const duracionMinutos = servicio?.duracion_minutos || 60;

    const fechaInicio = new Date(newDate);
    fechaInicio.setHours(newHour, 0, 0, 0);

    const fechaFin = new Date(fechaInicio);
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionMinutos);

    const { error } = await supabase
      .from("reservas")
      .update({
        fecha_inicio: fechaInicio.toISOString(),
        fecha_fin: fechaFin.toISOString(),
      })
      .eq("id", reservaId);

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo mover la cita",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Cita movida",
        description: "La cita se ha movido exitosamente",
      });
      fetchData();
    }
  };

  const handleCreateReserva = async () => {
    if (!selectedSlot || !organizacionId || !newReserva.clienteId || !newReserva.servicioId || !newReserva.profesionalId) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      });
      return;
    }

    const servicio = servicios.find((s) => s.id === newReserva.servicioId);
    const duracionMinutos = servicio?.duracion_minutos || 60;

    const [hora, minutos] = newReserva.hora.split(":").map(Number);
    const fechaInicio = new Date(selectedSlot.date);
    fechaInicio.setHours(hora, minutos, 0, 0);

    const fechaFin = new Date(fechaInicio);
    fechaFin.setMinutes(fechaFin.getMinutes() + duracionMinutos);

    const { error } = await supabase.from("reservas").insert({
      organizacion_id: organizacionId,
      cliente_id: newReserva.clienteId,
      servicio_id: newReserva.servicioId,
      profesional_id: newReserva.profesionalId,
      fecha_inicio: fechaInicio.toISOString(),
      fecha_fin: fechaFin.toISOString(),
      estado: "confirmada",
      creado_por: "humano_staff",
      agendado_por_ia: false,
      notas: newReserva.notas || null,
    });

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo crear la cita",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Cita creada",
        description: "La cita ha sido creada exitosamente",
      });
      setShowCreateModal(false);
      fetchData();
    }
  };

  const handleAddToWaitingList = async () => {
    if (!selectedSlot || !organizacionId || !newReserva.clienteId || !newReserva.servicioId || !newReserva.profesionalId) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      });
      return;
    }

    const [hora, minutos] = newReserva.hora.split(":").map(Number);
    const fechaDeseada = new Date(selectedSlot.date);
    fechaDeseada.setHours(hora, minutos, 0, 0);

    const { error } = await supabase.from("waiting_list").insert({
      organizacion_id: organizacionId,
      cliente_id: newReserva.clienteId,
      servicio_id: newReserva.servicioId,
      profesional_id: newReserva.profesionalId,
      fecha_deseada: fechaDeseada.toISOString(),
      fecha_hora_exacta: fechaDeseada.toISOString(),
      estado: "esperando",
    });

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo agregar a la lista de espera",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Agregado a lista de espera",
        description: "El cliente será notificado cuando se libere un turno",
      });
      setShowCreateModal(false);
      setShowAddToWaitingList(false);
    }
  };

  const getDateRangeText = () => {
    if (calendarView === 'day') {
      return format(currentDate, "d 'de' MMMM 'de' yyyy", { locale: es });
    } else if (calendarView === 'week') {
      const weekStart = startOfWeek(currentDate, { locale: es });
      const weekEnd = addDays(weekStart, 6);
      return `${format(weekStart, "d MMM", { locale: es })} - ${format(weekEnd, "d MMM yyyy", { locale: es })}`;
    } else if (calendarView === 'month') {
      return format(currentDate, "MMMM yyyy", { locale: es });
    }
    return "Próximas citas";
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{terms.agenda}</h1>
          <p className="text-muted-foreground mt-1">Gestiona todas tus {terms.citas.toLowerCase()}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={handleToday} variant="outline" className="rounded-xl">
            Hoy
          </Button>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2 rounded-xl shadow-cal">
            <Plus className="h-4 w-4" />
            Nueva Cita
          </Button>
        </div>
      </div>

      {/* Filters */}
      <AgendaFilters
        profesionales={profesionales}
        servicios={servicios}
        selectedProfesional={selectedProfesional}
        selectedServicio={selectedServicio}
        selectedEstado={selectedEstado}
        soloHoy={soloHoy}
        onProfesionalChange={setSelectedProfesional}
        onServicioChange={setSelectedServicio}
        onEstadoChange={setSelectedEstado}
        onSoloHoyChange={setSoloHoy}
      />

      {/* View Controls */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <Tabs value={calendarView} onValueChange={(v) => setCalendarView(v as any)}>
          <TabsList className="bg-muted/50">
            <TabsTrigger value="day" className="rounded-lg">Día</TabsTrigger>
            <TabsTrigger value="week" className="rounded-lg">Semana</TabsTrigger>
            <TabsTrigger value="month" className="rounded-lg">Mes</TabsTrigger>
            <TabsTrigger value="list" className="rounded-lg">Lista</TabsTrigger>
          </TabsList>
        </Tabs>

        {calendarView !== 'list' && (
          <div className="flex items-center gap-3">
            <Button variant="outline" size="icon" onClick={handlePrevious} className="rounded-lg">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[250px] text-center capitalize">
              {getDateRangeText()}
            </span>
            <Button variant="outline" size="icon" onClick={handleNext} className="rounded-lg">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Calendar Views */}
      {calendarView === 'week' && (
        <WeekView
          weekStart={startOfWeek(currentDate, { locale: es })}
          reservas={filteredReservas}
          onReservaClick={handleReservaClick}
          onSlotClick={handleSlotClick}
          onReservaDrop={handleReservaDrop}
        />
      )}

      {calendarView === 'day' && (
        <DayView
          selectedDate={currentDate}
          reservas={filteredReservas}
          onReservaClick={handleReservaClick}
          onSlotClick={handleSlotClick}
        />
      )}

      {calendarView === 'month' && (
        <MonthView
          selectedMonth={currentDate}
          reservas={filteredReservas}
          onDayClick={(date) => {
            setCurrentDate(date);
            setCalendarView('day');
          }}
          onReservaClick={handleReservaClick}
        />
      )}

      {calendarView === 'list' && (
        <ListView
          reservas={filteredReservas}
          onReservaClick={handleReservaClick}
        />
      )}

      {/* Appointment Detail Panel */}
      <AppointmentPanel
        reserva={selectedReserva}
        open={showPanel}
        onClose={() => setShowPanel(false)}
        onUpdate={fetchData}
      />

      {/* Create Appointment Modal - SavvyCal Style */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-lg rounded-2xl shadow-cal-md backdrop-blur">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-semibold">Schedule</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label htmlFor="profesional" className="text-sm font-medium">{terms.profesional}</Label>
              <Select
                value={newReserva.profesionalId}
                onValueChange={(value) =>
                  setNewReserva({ ...newReserva, profesionalId: value })
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder={`Seleccionar ${terms.profesional.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {profesionales.map((prof) => (
                    <SelectItem key={prof.id} value={prof.id}>
                      {prof.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente" className="text-sm font-medium">Cliente</Label>
              <Select
                value={newReserva.clienteId}
                onValueChange={(value) =>
                  setNewReserva({ ...newReserva, clienteId: value })
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder="Seleccionar cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((cliente) => (
                    <SelectItem key={cliente.id} value={cliente.id}>
                      {cliente.nombre || cliente.telefono || "Sin nombre"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="servicio" className="text-sm font-medium">{terms.servicio}</Label>
              <Select
                value={newReserva.servicioId}
                onValueChange={(value) =>
                  setNewReserva({ ...newReserva, servicioId: value })
                }
              >
                <SelectTrigger className="h-11 rounded-xl">
                  <SelectValue placeholder={`Seleccionar ${terms.servicio.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {servicios.map((servicio) => (
                    <SelectItem key={servicio.id} value={servicio.id}>
                      {servicio.nombre} ({servicio.duracion_minutos || 60} min)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hora" className="text-sm font-medium">Hora</Label>
              <Input
                id="hora"
                type="time"
                value={newReserva.hora}
                onChange={(e) =>
                  setNewReserva({ ...newReserva, hora: e.target.value })
                }
                className="h-11 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notas" className="text-sm font-medium">Notas</Label>
              <Textarea
                id="notas"
                value={newReserva.notas}
                onChange={(e) =>
                  setNewReserva({ ...newReserva, notas: e.target.value })
                }
                placeholder="Notas adicionales..."
                rows={3}
                className="rounded-xl resize-none"
              />
            </div>

            {!showAddToWaitingList ? (
              <div className="flex gap-3 pt-2">
                <Button onClick={handleCreateReserva} className="flex-1 h-11 rounded-xl shadow-cal">
                  Schedule
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAddToWaitingList(true)}
                  className="flex-1 h-11 rounded-xl gap-2"
                >
                  <Clock className="h-4 w-4" />
                  Lista de Espera
                </Button>
              </div>
            ) : (
              <div className="space-y-4 pt-2">
                <div className="bg-muted/50 p-4 rounded-xl border border-border/50">
                  <p className="text-sm font-medium mb-1">¿Agregar a lista de espera?</p>
                  <p className="text-xs text-muted-foreground">
                    El cliente será notificado automáticamente cuando se libere un turno en este horario.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleAddToWaitingList} className="flex-1 h-11 rounded-xl shadow-cal">
                    Agregar a Lista
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddToWaitingList(false)}
                    className="flex-1 h-11 rounded-xl"
                  >
                    Volver
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agenda;
