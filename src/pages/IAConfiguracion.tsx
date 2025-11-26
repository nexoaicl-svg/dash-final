import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Lock, MessageSquare, Sparkles, BookOpen, GraduationCap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LiveChatPreview } from "@/components/LiveChatPreview";
import { useNavigate } from "react-router-dom";
import { useBusinessTerms } from "@/hooks/use-business-terms";
import { BusinessTemplateModal } from "@/components/BusinessTemplateModal";
import { BibliotecaConocimiento } from "@/components/BibliotecaConocimiento";
import { SitiosWebEntrenamiento } from "@/components/SitiosWebEntrenamiento";
import { FAQsEditor } from "@/components/FAQsEditor";
import { EntrenamientoPreguntas } from "@/components/EntrenamientoPreguntas";
import { PromocionesEditor } from "@/components/PromocionesEditor";
import { PoliticasEditor } from "@/components/PoliticasEditor";
import { useConocimientoCounts } from "@/hooks/use-conocimiento-counts";
import { useEntrenamientoCount } from "@/hooks/use-entrenamiento-count";

interface AgentConfig {
  nombre_bot: string;
  tono_voz: string;
  instrucciones_modelo: string;
  modulo_ventas_activo: boolean;
  modulo_atencion_activo: boolean;
  modulo_agenda_activo: boolean;
  modulo_seguimiento_activo: boolean;
}

const IAConfiguracion = () => {
  const navigate = useNavigate();
  const { terms } = useBusinessTerms();
  const [config, setConfig] = useState<AgentConfig>({
    nombre_bot: "Asistente Virtual",
    tono_voz: "amable",
    instrucciones_modelo: "",
    modulo_ventas_activo: false,
    modulo_atencion_activo: false,
    modulo_agenda_activo: false,
    modulo_seguimiento_activo: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingBusinessType, setSavingBusinessType] = useState(false);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [businessType, setBusinessType] = useState<string>("generico");
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [pendingBusinessType, setPendingBusinessType] = useState<string>("");
  
  // Load counts
  const { counts: conocimientoCounts } = useConocimientoCounts(organizacionId);
  const { count: entrenamientoCount } = useEntrenamientoCount(organizacionId);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (!profile?.organizacion_id) return;
      
      setOrganizacionId(profile.organizacion_id);

      // Load business type
      const { data: org } = await supabase
        .from("organizaciones")
        .select("tipo_negocio")
        .eq("id", profile.organizacion_id)
        .single();
      
      if (org?.tipo_negocio) {
        setBusinessType(org.tipo_negocio);
      }

      const { data: agentConfig } = await supabase
        .from("config_agente")
        .select("*")
        .eq("organizacion_id", profile.organizacion_id)
        .single();

      if (agentConfig) {
        setConfig({
          nombre_bot: agentConfig.nombre_bot || "Asistente Virtual",
          tono_voz: agentConfig.tono_voz || "amable",
          instrucciones_modelo: agentConfig.instrucciones_modelo || "",
          modulo_ventas_activo: agentConfig.modulo_ventas_activo || false,
          modulo_atencion_activo: agentConfig.modulo_atencion_activo || false,
          modulo_agenda_activo: agentConfig.modulo_agenda_activo || false,
          modulo_seguimiento_activo: agentConfig.modulo_seguimiento_activo || false,
        });
      }
    } catch (error) {
      console.error("Error loading config:", error);
      toast.error("Error al cargar la configuración");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("config_agente")
        .update({
          nombre_bot: config.nombre_bot,
          tono_voz: config.tono_voz,
          instrucciones_modelo: config.instrucciones_modelo,
          actualizado_en: new Date().toISOString(),
        })
        .eq("organizacion_id", organizacionId);

      if (error) throw error;

      toast.success("Configuración guardada exitosamente");
    } catch (error) {
      console.error("Error saving config:", error);
      toast.error("Error al guardar la configuración");
    } finally {
      setSaving(false);
    }
  };

  const handleBusinessTypeChange = (newType: string) => {
    // Si cambia a un tipo diferente, pregunta si quiere aplicar plantilla
    if (newType !== businessType && newType !== "generico") {
      setPendingBusinessType(newType);
      setShowTemplateModal(true);
    } else {
      setBusinessType(newType);
    }
  };

  const handleSaveBusinessType = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    setSavingBusinessType(true);
    try {
      const { error } = await supabase
        .from("organizaciones")
        .update({ tipo_negocio: businessType })
        .eq("id", organizacionId);

      if (error) throw error;

      toast.success("Tipo de negocio actualizado. Recarga la página para ver los cambios.");
    } catch (error) {
      console.error("Error saving business type:", error);
      toast.error("Error al guardar tipo de negocio");
    } finally {
      setSavingBusinessType(false);
    }
  };

  const handleTemplateApplied = () => {
    setBusinessType(pendingBusinessType);
    loadConfig();
  };

  const handleTemplateModalClose = () => {
    setShowTemplateModal(false);
    setPendingBusinessType("");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configuración de Inteligencia</h1>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  const abilities = [
    {
      id: "atencion",
      icon: "🛡️",
      title: "SOPORTE",
      subtitle: "Atención",
      description: "Responde preguntas frecuentes 24/7. Ahorra +20h/mes de tu recepcionista.",
      active: config.modulo_atencion_activo,
    },
    {
      id: "agenda",
      icon: "📅",
      title: "AGENDA",
      subtitle: "Agendamiento",
      description: "Maneja tu calendario y cierra citas automáticamente. Elimina el 'ping-pong' de horarios.",
      active: config.modulo_agenda_activo,
    },
    {
      id: "ventas",
      icon: "💰",
      title: "VENTAS",
      subtitle: "Experto",
      description: "Detecta intención de compra y usa técnicas de persuasión. Aumenta tu conversión un 30%.",
      active: config.modulo_ventas_activo,
    },
    {
      id: "seguimiento",
      icon: "📈",
      title: "SEGUIMIENTO",
      subtitle: "Retención",
      description: "Reactiva clientes dormidos automáticamente. Recupera ingresos perdidos.",
      active: config.modulo_seguimiento_activo,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Panel de Control del Agente IA</h1>
          <p className="text-muted-foreground">Configura la identidad y conocimiento de tu asistente único</p>
        </div>
        <Button onClick={() => setShowPreview(true)} variant="outline">
          <MessageSquare className="h-4 w-4 mr-2" />
          Vista Previa
        </Button>
      </div>

      {/* Tabs Principales */}
      {organizacionId && (
        <Tabs defaultValue="configuracion" className="space-y-6">
          <TabsList className="grid w-full max-w-2xl grid-cols-3">
            <TabsTrigger value="configuracion">Configuración</TabsTrigger>
            <TabsTrigger value="conocimiento" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Base de Conocimiento
              {conocimientoCounts.total > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
                  {conocimientoCounts.total}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="entrenamiento" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Entrenamiento
              {entrenamientoCount > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs bg-primary/10 text-primary">
                  {entrenamientoCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* TAB: Configuración */}
          <TabsContent value="configuracion" className="space-y-6">
            {/* Perfil del Negocio */}
            <Card>
              <CardHeader>
                <CardTitle>Perfil del Negocio</CardTitle>
                <CardDescription>Define el tipo de negocio para adaptar la interfaz y acceder a plantillas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tipo-negocio">Giro / Tipo de Negocio</Label>
                  <Select value={businessType} onValueChange={handleBusinessTypeChange}>
                    <SelectTrigger id="tipo-negocio" className="bg-popover">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover z-50">
                      <SelectItem value="salud">🏥 Salud (Dental/Médico)</SelectItem>
                      <SelectItem value="belleza">💇‍♀️ Belleza (Barbería/Estética)</SelectItem>
                      <SelectItem value="deporte">⚽ Deporte (Canchas/Padel)</SelectItem>
                      <SelectItem value="alojamiento">🏨 Alojamiento (Hoteles/Cabañas)</SelectItem>
                      <SelectItem value="generico">🏢 Genérico (Servicios)</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-start gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                    <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-muted-foreground">
                      Al cambiar el tipo de negocio, se te ofrecerá aplicar una plantilla con servicios, horarios y políticas pre-configuradas para tu industria.
                    </p>
                  </div>
                </div>
                <Button onClick={handleSaveBusinessType} disabled={savingBusinessType}>
                  {savingBusinessType ? "Guardando..." : "Guardar Tipo de Negocio"}
                </Button>
              </CardContent>
            </Card>

            {/* Perfil del Asistente */}
            <Card>
              <CardHeader>
                <CardTitle>Personalidad del Asistente</CardTitle>
                <CardDescription>Define la identidad y estrategia de tu agente IA</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre del Bot</Label>
                  <Input
                    id="nombre"
                    value={config.nombre_bot}
                    onChange={(e) => setConfig({ ...config, nombre_bot: e.target.value })}
                    placeholder="Ej: María, Asistente Nexo, etc."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tono">Tono de Voz</Label>
                  <Select value={config.tono_voz} onValueChange={(value) => setConfig({ ...config, tono_voz: value })}>
                    <SelectTrigger id="tono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="profesional">Profesional y Formal</SelectItem>
                      <SelectItem value="amable">Amable y Cercano</SelectItem>
                      <SelectItem value="energico">Enérgico y Motivador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instrucciones">Instrucciones de Comportamiento</Label>
                  <Textarea
                    id="instrucciones"
                    value={config.instrucciones_modelo}
                    onChange={(e) => setConfig({ ...config, instrucciones_modelo: e.target.value })}
                    placeholder="Define la estrategia de venta y trato. Ej: Sé agresivo en ventas pero empático con quejas..."
                    rows={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    Define cómo debe comportarse el asistente: agresivo en ventas, empático en soporte, etc.
                  </p>
                </div>

                <Button onClick={handleSave} disabled={saving}>
                  {saving ? "Guardando..." : "Guardar Configuración"}
                </Button>
              </CardContent>
            </Card>

            {/* Poderes de tu IA */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Poderes de tu IA</h2>
                <p className="text-muted-foreground">Habilidades habilitadas según tu plan</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {abilities.map((ability) => (
                  <Card
                    key={ability.id}
                    className={`transition-all ${
                      ability.active
                        ? "border-green-500/50 bg-card"
                        : "border-border/50 bg-muted/30 opacity-60"
                    }`}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{ability.icon}</span>
                          <div>
                            <CardTitle className="text-base font-bold">
                              {ability.title}
                            </CardTitle>
                            <p className="text-xs text-muted-foreground">{ability.subtitle}</p>
                          </div>
                        </div>
                        {ability.active ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <Lock className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        {ability.active
                          ? ability.description
                          : "Disponible en Plan Crecimiento"}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* TAB: Base de Conocimiento */}
          <TabsContent value="conocimiento" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Base de Conocimiento</h2>
              <p className="text-muted-foreground">Alimenta a tu IA con información sobre tu negocio</p>
            </div>
            
            <BibliotecaConocimiento organizacionId={organizacionId} />
            <SitiosWebEntrenamiento organizacionId={organizacionId} />
            <FAQsEditor organizacionId={organizacionId} />
            <PromocionesEditor organizacionId={organizacionId} />
            <PoliticasEditor organizacionId={organizacionId} />
          </TabsContent>

          {/* TAB: Entrenamiento */}
          <TabsContent value="entrenamiento" className="space-y-6">
            <EntrenamientoPreguntas organizacionId={organizacionId} />
          </TabsContent>
        </Tabs>
      )}

      {/* Live Preview Modal */}
      {showPreview && (
        <LiveChatPreview
          config={config}
          onClose={() => setShowPreview(false)}
        />
      )}

      {/* Template Modal */}
      {showTemplateModal && organizacionId && (
        <BusinessTemplateModal
          open={showTemplateModal}
          onClose={handleTemplateModalClose}
          businessType={pendingBusinessType}
          organizacionId={organizacionId}
          onApplied={handleTemplateApplied}
        />
      )}
    </div>
  );
};

export default IAConfiguracion;
