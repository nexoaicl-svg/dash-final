import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Search, Mail, Phone, Calendar } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useBusinessTerms } from "@/hooks/use-business-terms";

interface Cliente {
  id: string;
  nombre: string | null;
  email: string | null;
  telefono: string | null;
  calificacion: string | null;
  creado_en: string;
  ultima_interaccion: string | null;
  notas_ia: string | null;
  motivo_ultima_consulta: string | null;
}

const Clientes = () => {
  const { terms } = useBusinessTerms();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCalificacion, setFilterCalificacion] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrganizacion = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: perfil } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (perfil?.organizacion_id) {
        setOrganizacionId(perfil.organizacion_id);
      }
    };

    fetchOrganizacion();
  }, []);

  useEffect(() => {
    if (!organizacionId) return;

    const fetchClientes = async () => {
      try {
        const { data, error } = await supabase
          .from("clientes")
          .select("*")
          .eq("organizacion_id", organizacionId)
          .order("creado_en", { ascending: false });

        if (error) throw error;
        setClientes(data || []);
      } catch (error) {
        console.error("Error fetching clientes:", error);
        toast.error("Error al cargar clientes");
      } finally {
        setLoading(false);
      }
    };

    fetchClientes();
  }, [organizacionId]);

  const getCalificacionBadge = (calificacion: string | null) => {
    const variants: Record<string, { variant: "destructive" | "default" | "secondary"; label: string }> = {
      caliente: { variant: "destructive", label: "Caliente" },
      tibio: { variant: "default", label: "Tibio" },
      frio: { variant: "secondary", label: "Frío" },
    };
    return variants[calificacion || "frio"] || variants.frio;
  };

  const handleRowClick = (cliente: Cliente) => {
    setSelectedCliente(cliente);
    setSheetOpen(true);
  };

  const filteredClientes = clientes.filter((c) => {
    const matchesSearch = c.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.telefono?.includes(searchQuery);
    
    const matchesCalificacion = filterCalificacion
      ? (filterCalificacion === "frio" ? (!c.calificacion || c.calificacion === "frio") : c.calificacion === filterCalificacion)
      : true;

    return matchesSearch && matchesCalificacion;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Lista de {terms.clientes}</h1>
        <p className="text-muted-foreground">Busca y gestiona tu base de datos de {terms.clientes.toLowerCase()}</p>
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Badge
              variant={filterCalificacion === null ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilterCalificacion(null)}
            >
              Todos
            </Badge>
            <Badge
              variant={filterCalificacion === "caliente" ? "destructive" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilterCalificacion("caliente")}
            >
              Caliente
            </Badge>
            <Badge
              variant={filterCalificacion === "tibio" ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilterCalificacion("tibio")}
            >
              Tibio
            </Badge>
            <Badge
              variant={filterCalificacion === "frio" ? "secondary" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilterCalificacion("frio")}
            >
              Frío
            </Badge>
          </div>
        </div>
      </Card>

      {/* Tabla de Clientes */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Calificación</TableHead>
              <TableHead>Fecha de Creación</TableHead>
              <TableHead>Última Interacción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  No se encontraron clientes
                </TableCell>
              </TableRow>
            ) : (
              filteredClientes.map((cliente) => {
                const calBadge = getCalificacionBadge(cliente.calificacion);
                return (
                  <TableRow
                    key={cliente.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleRowClick(cliente)}
                  >
                    <TableCell className="font-medium">{cliente.nombre || "Sin nombre"}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-sm">
                        {cliente.email && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {cliente.email}
                          </div>
                        )}
                        {cliente.telefono && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {cliente.telefono}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={calBadge.variant}>{calBadge.label}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(cliente.creado_en), "dd MMM yyyy", { locale: es })}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {cliente.ultima_interaccion
                        ? format(new Date(cliente.ultima_interaccion), "dd MMM yyyy", { locale: es })
                        : "-"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Sheet de Detalles */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Detalles del Cliente</SheetTitle>
          </SheetHeader>
          {selectedCliente && (
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Nombre</h3>
                <p className="text-base">{selectedCliente.nombre || "Sin nombre"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </h3>
                <p className="text-base">{selectedCliente.email || "-"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Teléfono
                </h3>
                <p className="text-base">{selectedCliente.telefono || "-"}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">Calificación</h3>
                <Badge variant={getCalificacionBadge(selectedCliente.calificacion).variant}>
                  {getCalificacionBadge(selectedCliente.calificacion).label}
                </Badge>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Fecha de Creación
                </h3>
                <p className="text-base">
                  {format(new Date(selectedCliente.creado_en), "dd 'de' MMMM 'de' yyyy", { locale: es })}
                </p>
              </div>
              {selectedCliente.ultima_interaccion && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Última Interacción</h3>
                  <p className="text-base">
                    {format(new Date(selectedCliente.ultima_interaccion), "dd 'de' MMMM 'de' yyyy", {
                      locale: es,
                    })}
                  </p>
                </div>
              )}
              {selectedCliente.motivo_ultima_consulta && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Motivo Última Consulta</h3>
                  <p className="text-base">{selectedCliente.motivo_ultima_consulta}</p>
                </div>
              )}
              {selectedCliente.notas_ia && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">Notas IA</h3>
                  <p className="text-base text-sm">{selectedCliente.notas_ia}</p>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Clientes;
