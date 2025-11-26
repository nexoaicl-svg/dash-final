import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Shield, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Database } from "@/integrations/supabase/types";

type AppRole = Database["public"]["Enums"]["app_role"];
type PermissionType = Database["public"]["Enums"]["permission_type"];

interface Permission {
  id: string;
  role: AppRole;
  permission: PermissionType;
  organizacion_id: string;
}

const PERMISSION_LABELS: Record<string, string> = {
  clientes_view: "Ver clientes",
  clientes_edit: "Editar clientes",
  clientes_delete: "Eliminar clientes",
  conversaciones_view: "Ver conversaciones",
  conversaciones_edit: "Editar conversaciones",
  conversaciones_delete: "Eliminar conversaciones",
  agenda_view: "Ver agenda",
  agenda_edit: "Editar agenda",
  agenda_delete: "Eliminar citas",
  servicios_view: "Ver servicios",
  servicios_edit: "Editar servicios",
  servicios_delete: "Eliminar servicios",
  profesionales_view: "Ver profesionales",
  profesionales_edit: "Editar profesionales",
  profesionales_delete: "Eliminar profesionales",
  entrenamiento_view: "Ver entrenamiento IA",
  entrenamiento_edit: "Editar entrenamiento IA",
  ia_config_view: "Ver configuración IA",
  ia_config_edit: "Editar configuración IA",
  canales_view: "Ver integraciones",
  canales_edit: "Editar integraciones",
  analitica_view: "Ver analítica",
  equipo_view: "Ver equipo",
  equipo_invite: "Invitar miembros",
  equipo_manage: "Gestionar equipo",
  organizacion_view: "Ver organización",
  organizacion_edit: "Editar organización",
  organizacion_delete: "Eliminar organización",
};

const PERMISSION_CATEGORIES: Record<string, string[]> = {
  "Clientes y CRM": ["clientes_view", "clientes_edit", "clientes_delete"],
  "Conversaciones": ["conversaciones_view", "conversaciones_edit", "conversaciones_delete"],
  "Agenda": ["agenda_view", "agenda_edit", "agenda_delete"],
  "Servicios": ["servicios_view", "servicios_edit", "servicios_delete"],
  "Profesionales": ["profesionales_view", "profesionales_edit", "profesionales_delete"],
  "Inteligencia Artificial": ["entrenamiento_view", "entrenamiento_edit", "ia_config_view", "ia_config_edit"],
  "Integraciones": ["canales_view", "canales_edit"],
  "Analítica": ["analitica_view"],
  "Equipo": ["equipo_view", "equipo_invite", "equipo_manage"],
  "Organización": ["organizacion_view", "organizacion_edit", "organizacion_delete"],
};

const PermissionsManager = () => {
  const [loading, setLoading] = useState(true);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadUserOrganization();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      loadPermissions();
    }
  }, [organizacionId]);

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

  const loadPermissions = async () => {
    if (!organizacionId) return;

    try {
      const { data, error } = await supabase
        .from("role_permissions")
        .select("*")
        .eq("organizacion_id", organizacionId);

      if (error) throw error;
      setPermissions(data || []);
    } catch (error) {
      console.error("Error loading permissions:", error);
      toast.error("Error al cargar los permisos");
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (role: AppRole, permission: PermissionType) => {
    return permissions.some(
      (p) => p.role === role && p.permission === permission
    );
  };

  const togglePermission = async (role: AppRole, permission: PermissionType, currentValue: boolean) => {
    if (!organizacionId) return;

    const key = `${role}-${permission}`;
    setUpdating(key);

    try {
      if (currentValue) {
        // Remove permission
        const { error } = await supabase
          .from("role_permissions")
          .delete()
          .eq("role", role)
          .eq("permission", permission)
          .eq("organizacion_id", organizacionId);

        if (error) throw error;
        toast.success("Permiso removido");
      } else {
        // Add permission
        const { error } = await supabase
          .from("role_permissions")
          .insert([{
            role,
            permission,
            organizacion_id: organizacionId,
          }]);

        if (error) throw error;
        toast.success("Permiso agregado");
      }

      await loadPermissions();
    } catch (error) {
      console.error("Error updating permission:", error);
      toast.error("Error al actualizar el permiso");
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          <CardTitle>Permisos por Rol</CardTitle>
        </div>
        <CardDescription>
          Configura qué permisos tiene cada rol en tu organización
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="agente" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="admin">Admin</TabsTrigger>
            <TabsTrigger value="agente">Agente</TabsTrigger>
          </TabsList>

          {(["admin", "agente"] as AppRole[]).map((role) => (
            <TabsContent key={role} value={role} className="space-y-6">
              {Object.entries(PERMISSION_CATEGORIES).map(([category, perms]) => (
                <div key={category} className="space-y-3">
                  <h3 className="font-semibold text-sm text-foreground">{category}</h3>
                  <div className="space-y-2 pl-4">
                    {perms.map((perm) => {
                      const hasIt = hasPermission(role, perm as PermissionType);
                      const key = `${role}-${perm}`;
                      const isUpdating = updating === key;

                      return (
                        <div
                          key={perm}
                          className="flex items-center justify-between py-2 border-b border-border"
                        >
                          <Label
                            htmlFor={key}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {PERMISSION_LABELS[perm] || perm}
                          </Label>
                          <div className="flex items-center gap-2">
                            {isUpdating && (
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            )}
                            <Switch
                              id={key}
                              checked={hasIt}
                              disabled={isUpdating || role === "admin"}
                              onCheckedChange={() => togglePermission(role, perm as PermissionType, hasIt)}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              {role === "admin" && (
                <p className="text-sm text-muted-foreground italic">
                  Los administradores tienen todos los permisos por defecto
                </p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PermissionsManager;