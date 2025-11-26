import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useBusinessTerms } from "@/hooks/use-business-terms";

interface Servicio {
  id: string;
  nombre: string;
  descripcion: string | null;
  precio: number | null;
  duracion_minutos: number | null;
  activo: boolean | null;
  color: string | null;
}

const Servicios = () => {
  const { terms } = useBusinessTerms();
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingServicio, setEditingServicio] = useState<Servicio | null>(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    duracion_minutos: "",
    color: "#4F46E5",
  });

  useEffect(() => {
    fetchOrganizacionId();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      fetchServicios();
    }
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

  const fetchServicios = async () => {
    if (!organizacionId) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("servicios")
      .select("*")
      .eq("organizacion_id", organizacionId)
      .order("nombre");

    if (error) {
      toast.error("Error al cargar servicios");
      console.error(error);
    } else {
      setServicios(data || []);
    }
    setLoading(false);
  };

  const handleOpenModal = (servicio?: Servicio) => {
    if (servicio) {
      setEditingServicio(servicio);
      setFormData({
        nombre: servicio.nombre,
        descripcion: servicio.descripcion || "",
        precio: servicio.precio?.toString() || "",
        duracion_minutos: servicio.duracion_minutos?.toString() || "",
        color: servicio.color || "#4F46E5",
      });
    } else {
      setEditingServicio(null);
      setFormData({
        nombre: "",
        descripcion: "",
        precio: "",
        duracion_minutos: "",
        color: "#4F46E5",
      });
    }
    setShowModal(true);
  };

  const handleSaveServicio = async () => {
    if (!organizacionId || !formData.nombre) {
      toast.error("Completa todos los campos requeridos");
      return;
    }

    const servicioData = {
      organizacion_id: organizacionId,
      nombre: formData.nombre,
      descripcion: formData.descripcion || null,
      precio: formData.precio ? parseFloat(formData.precio) : null,
      duracion_minutos: formData.duracion_minutos ? parseInt(formData.duracion_minutos) : null,
      color: formData.color,
      activo: true,
    };

    if (editingServicio) {
      const { error } = await supabase
        .from("servicios")
        .update(servicioData)
        .eq("id", editingServicio.id);

      if (error) {
        toast.error("Error al actualizar servicio");
        console.error(error);
      } else {
        toast.success("Servicio actualizado");
        fetchServicios();
        setShowModal(false);
      }
    } else {
      const { error } = await supabase.from("servicios").insert(servicioData);

      if (error) {
        toast.error("Error al crear servicio");
        console.error(error);
      } else {
        toast.success("Servicio creado");
        fetchServicios();
        setShowModal(false);
      }
    }
  };

  const handleDeleteServicio = async (id: string) => {
    if (!confirm("¿Seguro que quieres eliminar este servicio?")) return;

    const { error } = await supabase.from("servicios").delete().eq("id", id);

    if (error) {
      toast.error("Error al eliminar servicio");
      console.error(error);
    } else {
      toast.success("Servicio eliminado");
      fetchServicios();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Cargando servicios...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{terms.servicios}</h1>
          <p className="text-muted-foreground">Gestiona los {terms.servicios.toLowerCase()} que ofreces</p>
        </div>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo {terms.servicio}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingServicio ? `Editar ${terms.servicio}` : `Nuevo ${terms.servicio}`}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Corte de Cabello"
                />
              </div>
              <div>
                <Label htmlFor="descripcion">Descripción</Label>
                <Input
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  placeholder="Descripción del servicio"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="precio">Precio</Label>
                  <Input
                    id="precio"
                    type="number"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="duracion">Duración (min)</Label>
                  <Input
                    id="duracion"
                    type="number"
                    value={formData.duracion_minutos}
                    onChange={(e) => setFormData({ ...formData, duracion_minutos: e.target.value })}
                    placeholder="60"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveServicio}>Guardar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Duración</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {servicios.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No hay servicios registrados
                </TableCell>
              </TableRow>
            ) : (
              servicios.map((servicio) => (
                <TableRow key={servicio.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: servicio.color || "#4F46E5" }}
                      />
                      {servicio.nombre}
                    </div>
                  </TableCell>
                  <TableCell>{servicio.descripcion || "-"}</TableCell>
                  <TableCell>${servicio.precio || 0}</TableCell>
                  <TableCell>{servicio.duracion_minutos || 0} min</TableCell>
                  <TableCell>
                    <Badge variant={servicio.activo ? "default" : "secondary"}>
                      {servicio.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenModal(servicio)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteServicio(servicio.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
};

export default Servicios;
