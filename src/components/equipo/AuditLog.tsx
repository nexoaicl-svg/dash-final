import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { History, Loader2, UserPlus, UserMinus } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Database } from "@/integrations/supabase/types";

type AuditLog = {
  id: string;
  accion: string;
  role: Database["public"]["Enums"]["app_role"];
  permission: Database["public"]["Enums"]["permission_type"];
  usuario_email: string | null;
  creado_en: string;
};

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

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  agente: "Agente",
};

const AuditLog = () => {
  const [loading, setLoading] = useState(true);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    loadUserOrganization();
  }, []);

  useEffect(() => {
    if (organizacionId) {
      loadAuditLogs();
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

  const loadAuditLogs = async () => {
    if (!organizacionId) return;

    try {
      const { data, error } = await supabase
        .from("permission_audit_log")
        .select("*")
        .eq("organizacion_id", organizacionId)
        .order("creado_en", { ascending: false })
        .limit(100);

      if (error) throw error;
      setLogs(data || []);
    } catch (error) {
      console.error("Error loading audit logs:", error);
      toast.error("Error al cargar el historial");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <History className="h-5 w-5" />
          <CardTitle>Historial de Cambios</CardTitle>
        </div>
        <CardDescription>
          Registro de todos los cambios realizados en los permisos
        </CardDescription>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No hay cambios registrados</p>
          </div>
        ) : (
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                >
                  <div className="mt-1">
                    {log.accion === "crear" ? (
                      <UserPlus className="h-5 w-5 text-green-500" />
                    ) : (
                      <UserMinus className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={log.accion === "crear" ? "default" : "destructive"}>
                        {log.accion === "crear" ? "Agregado" : "Removido"}
                      </Badge>
                      <span className="text-sm font-medium">
                        {PERMISSION_LABELS[log.permission] || log.permission}
                      </span>
                      <span className="text-sm text-muted-foreground">para</span>
                      <Badge variant="secondary">
                        {ROLE_LABELS[log.role] || log.role}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>
                        {log.usuario_email || "Usuario desconocido"}
                      </span>
                      <span>•</span>
                      <span>
                        {format(new Date(log.creado_en), "PPP 'a las' p", { locale: es })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
};

export default AuditLog;