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

interface Profesional {
  id: string;
  nombre: string;
  especialidad: string | null;
  activo: boolean | null;
  creado_en: string | null;
}

const Recursos = () => {
  const { terms } = useBusinessTerms();
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProfesional, setEditingProfesional] = useState<Profesional | null>(null);
  const [formData, setFormData] = useState({
    nombre: "",
    especialidad: "",
  });

  useEffect(() => {
    fetchOrganizacionId();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      fetchProfesionales();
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

  const fetchProfesionales = async () => {
    if (!organizacionId) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("profesionales")
      .select("*")
      .eq("organizacion_id", organizacionId)
      .order("nombre");

    if (error) {
      toast.error("Error al cargar recursos");
      console.error(error);
    } else {
      setProfesionales(data || []);
    }
    setLoading(false);
  };

  const handleOpenModal = (profesional?: Profesional) => {
    if (profesional) {
      setEditingProfesional(profesional);
      setFormData({
        nombre: profesional.nombre,
        especialidad: profesional.especialidad || "",
      });
    } else {
      setEditingProfesional(null);
      setFormData({
        nombre: "",
        especialidad: "",
      });
    }
    setShowModal(true);
  };

  const handleSaveProfesional = async () => {
    if (!organizacionId || !formData.nombre) {
      toast.error("El nombre es requerido");
      return;
    }

    const profesionalData = {
      organizacion_id: organizacionId,
      nombre: formData.nombre,
      especialidad: formData.especialidad || null,
      activo: true,
    };

    if (editingProfesional) {
      const { error } = await supabase
        .from("profesionales")
        .update(profesionalData)
        .eq("id", editingProfesional.id);

      if (error) {
        toast.error("Error al actualizar recurso");
        console.error(error);
      } else {
        toast.success("Recurso actualizado");
        fetchProfesionales();
        setShowModal(false);
      }
    } else {
      const { error } = await supabase.from("profesionales").insert(profesionalData);

      if (error) {
        toast.error("Error al crear recurso");
        console.error(error);
      } else {
        toast.success("Recurso creado");
        fetchProfesionales();
        setShowModal(false);
      }
    }
  };

  const handleToggleActivo = async (id: string, activo: boolean) => {
    const { error } = await supabase
      .from("profesionales")
      .update({ activo: !activo })
      .eq("id", id);

    if (error) {
      toast.error("Error al cambiar estado");
      console.error(error);
    } else {
      toast.success("Estado actualizado");
      fetchProfesionales();
    }
  };

  const handleDeleteProfesional = async (id: string) => {
    if (!confirm("¿Seguro que quieres eliminar este recurso?")) return;

    const { error } = await supabase.from("profesionales").delete().eq("id", id);

    if (error) {
      toast.error("Error al eliminar recurso");
      console.error(error);
    } else {
      toast.success("Recurso eliminado");
      fetchProfesionales();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Cargando recursos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{terms.profesionales}</h1>
          <p className="text-muted-foreground">Gestiona {terms.profesionales.toLowerCase()} disponibles</p>
        </div>
        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenModal()}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo {terms.profesional}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingProfesional ? `Editar ${terms.profesional}` : `Nuevo ${terms.profesional}`}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre *</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Dr. Juan Pérez / Cancha 1"
                />
              </div>
              <div>
                <Label htmlFor="especialidad">Especialidad / Tipo</Label>
                <Input
                  id="especialidad"
                  value={formData.especialidad}
                  onChange={(e) => setFormData({ ...formData, especialidad: e.target.value })}
                  placeholder="Ej: Traumatología / Fútbol 5"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleSaveProfesional}>Guardar</Button>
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
              <TableHead>Especialidad/Tipo</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profesionales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No hay recursos registrados
                </TableCell>
              </TableRow>
            ) : (
              profesionales.map((profesional) => (
                <TableRow key={profesional.id}>
                  <TableCell className="font-medium">{profesional.nombre}</TableCell>
                  <TableCell>{profesional.especialidad || "-"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={profesional.activo ? "default" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => handleToggleActivo(profesional.id, profesional.activo || false)}
                    >
                      {profesional.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenModal(profesional)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteProfesional(profesional.id)}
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

export default Recursos;
