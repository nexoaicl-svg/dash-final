import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Trash2, UserPlus, Search, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import PermissionsManager from "@/components/equipo/PermissionsManager";
import AuditLog from "@/components/equipo/AuditLog";

interface Invitacion {
  id: string;
  email: string;
  rol: string;
  estado: string;
  creado_en: string;
}

const ConfiguracionEquipo = () => {
  const [loading, setLoading] = useState(false);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [invitaciones, setInvitaciones] = useState<Invitacion[]>([]);
  const [filteredInvitaciones, setFilteredInvitaciones] = useState<Invitacion[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [nuevoEmail, setNuevoEmail] = useState("");
  const [nuevoRol, setNuevoRol] = useState<"admin" | "agente">("agente");
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    loadUserOrganization();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      loadInvitaciones();
    }
  }, [organizacionId]);

  useEffect(() => {
    // Filter invitations based on search query
    if (searchQuery) {
      const filtered = invitaciones.filter(inv =>
        inv.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.rol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.estado.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredInvitaciones(filtered);
    } else {
      setFilteredInvitaciones(invitaciones);
    }
  }, [searchQuery, invitaciones]);

  const loadUserOrganization = async () => {
    try {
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
    } catch (error) {
      console.error("Error loading organization:", error);
    }
  };

  const loadInvitaciones = async () => {
    if (!organizacionId) return;

    try {
      const { data, error } = await supabase
        .from("invitaciones_equipo")
        .select("*")
        .eq("organizacion_id", organizacionId)
        .order("creado_en", { ascending: false });

      if (error) throw error;
      setInvitaciones(data || []);
    } catch (error) {
      console.error("Error loading invitations:", error);
    }
  };

  const handleEnviarInvitacion = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    if (!nuevoEmail.trim()) {
      toast.error("Por favor ingresa un email");
      return;
    }

    setLoading(true);

    try {
      const { data: invitacionData, error } = await supabase
        .from("invitaciones_equipo")
        .insert({
          organizacion_id: organizacionId,
          email: nuevoEmail.trim().toLowerCase(),
          rol: nuevoRol,
        })
        .select()
        .single();

      if (error) {
        if (error.code === "23505") {
          toast.error("Este email ya tiene una invitación pendiente");
        } else {
          throw error;
        }
        return;
      }

      // Generar link de invitación
      const invitacionLink = `${window.location.origin}/invitacion?id=${invitacionData.id}&email=${encodeURIComponent(nuevoEmail.trim().toLowerCase())}`;

      toast.success("Invitación enviada", {
        description: `Comparte este enlace con ${nuevoEmail}`,
        action: {
          label: "Copiar enlace",
          onClick: () => {
            navigator.clipboard.writeText(invitacionLink);
            toast.success("Enlace copiado al portapapeles");
          },
        },
        duration: 8000,
      });

      setNuevoEmail("");
      setNuevoRol("agente");
      setDialogOpen(false);
      loadInvitaciones();
    } catch (error) {
      console.error("Error sending invitation:", error);
      toast.error("Error al enviar la invitación");
    } finally {
      setLoading(false);
    }
  };

  const handleEliminarInvitacion = async (id: string) => {
    try {
      const { error } = await supabase
        .from("invitaciones_equipo")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast.success("Invitación eliminada");
      loadInvitaciones();
    } catch (error) {
      console.error("Error deleting invitation:", error);
      toast.error("Error al eliminar la invitación");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Gestión de Equipo</h1>
        <p className="text-muted-foreground">
          Gestiona los miembros de tu equipo y configura permisos granulares
        </p>
      </div>

      <Tabs defaultValue="members" className="w-full">
        <TabsList>
          <TabsTrigger value="members">Miembros del Equipo</TabsTrigger>
          <TabsTrigger value="permissions">Permisos</TabsTrigger>
          <TabsTrigger value="audit">Historial</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-6 mt-6">

      {/* Actions Bar */}
      <div className="flex items-center justify-between gap-4">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Invitar Miembro
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invitar Nuevo Miembro</DialogTitle>
              <DialogDescription>
                Envía una invitación a un nuevo miembro de tu organización
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email del nuevo miembro</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="email@ejemplo.com"
                  value={nuevoEmail}
                  onChange={(e) => setNuevoEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rol">Rol</Label>
                <Select value={nuevoRol} onValueChange={(v) => setNuevoRol(v as "admin" | "agente")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="agente">Agente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  onClick={handleEnviarInvitacion}
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Enviando..." : "Enviar Invitación"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar miembros..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Content */}
      {invitaciones.length === 0 ? (
        // Empty State
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-6 mb-4">
              <Users className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Crea tu primer equipo</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Los equipos se pueden usar para agrupar usuarios y organizar las bandejas de entrada y las asignaciones de contactos
            </p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Invitar Primer Miembro
            </Button>
          </CardContent>
        </Card>
      ) : (
        // Table
        <Card>
          <CardHeader>
            <CardTitle>Invitaciones Enviadas</CardTitle>
            <CardDescription>
              Lista de miembros invitados a tu organización
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvitaciones.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No se encontraron resultados
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvitaciones.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell className="font-medium">{inv.email}</TableCell>
                      <TableCell>
                        <Badge variant={inv.rol === "admin" ? "default" : "secondary"}>
                          {inv.rol}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            inv.estado === "aceptada" ? "default" : 
                            inv.estado === "cancelada" ? "destructive" : 
                            "secondary"
                          }
                        >
                          {inv.estado}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(inv.creado_en).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEliminarInvitacion(inv.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
        </TabsContent>

        <TabsContent value="permissions" className="mt-6">
          <PermissionsManager />
        </TabsContent>

        <TabsContent value="audit" className="mt-6">
          <AuditLog />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ConfiguracionEquipo;
