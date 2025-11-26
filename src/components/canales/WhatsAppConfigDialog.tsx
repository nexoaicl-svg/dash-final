import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy, Eye, EyeOff, HelpCircle, Loader2, CheckCircle2, XCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

interface WhatsAppConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizacionId: string | null;
  onSaved: () => void;
}

export function WhatsAppConfigDialog({
  open,
  onOpenChange,
  organizacionId,
  onSaved,
}: WhatsAppConfigDialogProps) {
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [metaPhoneId, setMetaPhoneId] = useState("");
  const [metaWabaId, setMetaWabaId] = useState("");
  const [metaToken, setMetaToken] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  
  const verifyToken = "nexo_verification_token";

  useEffect(() => {
    if (open && organizacionId) {
      loadConfig();
    }
  }, [open, organizacionId]);

  const loadConfig = async () => {
    if (!organizacionId) return;

    try {
      const { data, error } = await supabase
        .from("config_agente")
        .select("meta_phone_id, meta_waba_id, meta_token")
        .eq("organizacion_id", organizacionId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const phoneId = data.meta_phone_id || "";
        const wabaId = data.meta_waba_id || "";
        const token = data.meta_token || "";
        
        setMetaPhoneId(phoneId);
        setMetaWabaId(wabaId);
        setMetaToken(token);
        setIsConnected(!!(phoneId && wabaId && token));
      }
    } catch (error) {
      console.error("Error loading WhatsApp config:", error);
    }
  };

  const handleSave = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    if (!metaPhoneId || !metaWabaId || !metaToken) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("config_agente")
        .upsert({
          organizacion_id: organizacionId,
          meta_phone_id: metaPhoneId.trim(),
          meta_waba_id: metaWabaId.trim(),
          meta_token: metaToken.trim(),
          meta_verify_token: verifyToken,
          actualizado_en: new Date().toISOString(),
        }, {
          onConflict: "organizacion_id"
        });

      if (error) throw error;

      toast.success("WhatsApp conectado exitosamente");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving WhatsApp:", error);
      toast.error("Error al guardar la conexión");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado al portapapeles");
  };

  const handleConnectWithMeta = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    setConnecting(true);

    try {
      console.log("Iniciando conexión OAuth con WhatsApp...");
      const { data, error } = await supabase.functions.invoke("whatsapp-oauth-start", {
        body: { organizacion_id: organizacionId },
      });

      if (error) {
        console.error("Error al iniciar OAuth:", error);
        toast.error("Error al conectar con WhatsApp");
        setConnecting(false);
        return;
      }

      if (data?.auth_url) {
        console.log("Abriendo ventana popup para WhatsApp OAuth:", data.auth_url);
        
        // Abrir ventana popup para OAuth
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        const popup = window.open(
          data.auth_url,
          'WhatsApp OAuth',
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Escuchar el mensaje del callback
        const handleMessage = async (event: MessageEvent) => {
          if (event.data.type === 'whatsapp-oauth-success') {
            popup?.close();
            setConnecting(false);
            toast.success("WhatsApp se conectó correctamente");
            await loadConfig();
            onSaved();
            window.removeEventListener('message', handleMessage);
          } else if (event.data.type === 'whatsapp-oauth-error') {
            popup?.close();
            setConnecting(false);
            const errorMessage = event.data.error || "Hubo un error al conectar WhatsApp. Intenta nuevamente.";
            toast.error(errorMessage);
            console.error('Error de OAuth WhatsApp:', event.data);
            window.removeEventListener('message', handleMessage);
          }
        };

        window.addEventListener('message', handleMessage);
      } else {
        console.error("No se recibió URL de autenticación");
        toast.error("Error al obtener URL de autenticación");
        setConnecting(false);
      }
    } catch (err) {
      console.error("Error inesperado:", err);
      toast.error("Error inesperado al conectar WhatsApp");
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    if (!organizacionId) return;

    try {
      setLoading(true);

      const { error } = await supabase
        .from("config_agente")
        .update({
          meta_phone_id: null,
          meta_waba_id: null,
          meta_token: null,
        })
        .eq("organizacion_id", organizacionId);

      if (error) throw error;

      toast.success("WhatsApp desconectado correctamente");
      setIsConnected(false);
      setMetaPhoneId("");
      setMetaWabaId("");
      setMetaToken("");
      onSaved();
    } catch (error) {
      console.error("Error disconnecting WhatsApp:", error);
      toast.error("Error al desconectar WhatsApp");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configurar WhatsApp Business</DialogTitle>
          <DialogDescription>
            Conecta tu cuenta de WhatsApp Business API para empezar a recibir mensajes
          </DialogDescription>
        </DialogHeader>

        {isConnected ? (
          <div className="space-y-4">
            <Alert className="border-green-500/20 bg-green-500/10">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="text-green-600 font-medium">
                    WhatsApp conectado correctamente
                  </p>
                  <div className="space-y-1 text-sm">
                    {metaPhoneId && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">Phone Number ID:</span>
                        <span className="font-medium">{metaPhoneId}</span>
                      </div>
                    )}
                    {metaWabaId && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">WABA ID:</span>
                        <span className="font-medium">{metaWabaId}</span>
                      </div>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleConnectWithMeta}
                disabled={connecting}
                className="flex-1"
              >
                {connecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Volver a conectar
              </Button>
              <Button
                variant="outline"
                onClick={handleDisconnect}
                disabled={loading}
                className="text-destructive hover:text-destructive"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Desconectar
              </Button>
            </div>
            
            <Separator />
            
            <div className="text-sm text-muted-foreground">
              <p className="font-medium mb-2">¿Quieres cambiar la configuración?</p>
              <p>Puedes volver a conectar con Meta o desconectar para ingresar los datos manualmente.</p>
            </div>
          </div>
        ) : (
          <>
            {/* Opción 1: Conectar con Meta */}
            <div className="space-y-4">
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <h3 className="font-semibold mb-2">Conexión automática con Meta</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  La forma más rápida de conectar tu WhatsApp Business. Autoriza con tu cuenta de Meta y obtén automáticamente tu configuración.
                </p>
                <Button
                  onClick={handleConnectWithMeta}
                  disabled={connecting}
                  className="w-full"
                >
                  {connecting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Conectando con WhatsApp...
                    </>
                  ) : (
                    "Conectar con Meta"
                  )}
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    O configura manualmente
                  </span>
                </div>
              </div>
            </div>
          </>
        )}

        {!isConnected && (
          <>
            <Alert>
              <HelpCircle className="h-4 w-4" />
              <AlertDescription>
                ¿Necesitas ayuda? Consulta la guía paso a paso a continuación
              </AlertDescription>
            </Alert>

            <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="guide">
            <AccordionTrigger>📖 Guía paso a paso: Cómo obtener las credenciales</AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div>
                  <h4 className="font-semibold mb-2">Paso 1: Accede a Meta Business Suite</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Ve a <a href="https://business.facebook.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">business.facebook.com</a></li>
                    <li>Inicia sesión con tu cuenta de Facebook</li>
                    <li>Selecciona tu cuenta de negocio o crea una nueva</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 2: Obtén el Phone Number ID</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>En el menú lateral, haz clic en "WhatsApp"</li>
                    <li>Ve a "Configuración de API"</li>
                    <li>Encontrarás el "Phone Number ID" en la sección de números de teléfono</li>
                    <li>Copia este número (ejemplo: 123456789012345)</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 3: Obtén el WhatsApp Business Account ID (WABA ID)</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>En "Configuración de empresa" en el menú superior</li>
                    <li>Selecciona "Cuentas de WhatsApp"</li>
                    <li>El WABA ID aparece junto al nombre de tu cuenta</li>
                    <li>Copia este identificador</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 4: Genera un Token de Acceso Permanente</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Ve a "Configuración del sistema" → "Tokens de acceso"</li>
                    <li>Haz clic en "Generar nuevo token"</li>
                    <li>Selecciona tu aplicación de WhatsApp</li>
                    <li>Marca los permisos: whatsapp_business_management, whatsapp_business_messaging</li>
                    <li>Haz clic en "Generar token" y cópialo inmediatamente</li>
                    <li>⚠️ Importante: Guárdalo en un lugar seguro, no podrás verlo de nuevo</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 5: Configura el Webhook</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>En Meta for Developers, ve a tu aplicación</li>
                    <li>Selecciona "Configuración de Webhook"</li>
                    <li>Ingresa la URL de tu webhook (te la proporcionaremos después)</li>
                    <li>Usa el token de verificación que aparece abajo</li>
                    <li>Suscríbete a los eventos: messages, messaging_postbacks</li>
                  </ol>
                </div>
              </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone-id">Phone Number ID</Label>
            <Input
              id="phone-id"
              type="text"
              placeholder="123456789012345"
              value={metaPhoneId}
              onChange={(e) => setMetaPhoneId(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Encuéntralo en: Meta Business → WhatsApp → Configuración de API → Phone Number ID
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="waba-id">WhatsApp Business Account ID</Label>
            <Input
              id="waba-id"
              type="text"
              placeholder="123456789012345"
              value={metaWabaId}
              onChange={(e) => setMetaWabaId(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Encuéntralo en: Meta Business → Configuración de empresa → WABA ID
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsapp-token">Token de Acceso Permanente</Label>
            <div className="relative">
              <Input
                id="whatsapp-token"
                type={showToken ? "text" : "password"}
                placeholder="EAAG..."
                value={metaToken}
                onChange={(e) => setMetaToken(e.target.value)}
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowToken(!showToken)}
              >
                {showToken ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Genera un token permanente en: Meta Business → Configuración del sistema → Token de acceso
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="verify-token">Webhook Verify Token</Label>
            <div className="flex gap-2">
              <Input
                id="verify-token"
                type="text"
                value={verifyToken}
                readOnly
                className="bg-muted"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(verifyToken)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Copia este token y pégalo en la configuración del Webhook en Facebook Developers
            </p>
          </div>

            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleSave}
                disabled={loading}
                className="flex-1"
              >
                {loading ? "Guardando..." : "Guardar Configuración"}
              </Button>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancelar
              </Button>
            </div>
          </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
