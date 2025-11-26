import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface MessengerConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizacionId: string | null;
  onSaved: () => void;
}

export function MessengerConfigDialog({
  open,
  onOpenChange,
  organizacionId,
  onSaved,
}: MessengerConfigDialogProps) {
  const [loading, setLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [messengerPageId, setMessengerPageId] = useState("");
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (open && organizacionId) {
      loadConfig();
    }
  }, [open, organizacionId]);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("config_agente")
        .select(`
          messenger_page_id, 
          messenger_token
        `)
        .eq("organizacion_id", organizacionId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const pageId = data.messenger_page_id || "";
        const token = data.messenger_token || "";
        
        setMessengerPageId(pageId);
        setIsConnected(!!(pageId && token));
      }
    } catch (error) {
      console.error("Error loading Messenger config:", error);
      toast.error("Error al cargar la configuración");
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!organizacionId) {
      toast.error("No se encontró el ID de organización");
      return;
    }

    try {
      setConnecting(true);
      
      const { data, error } = await supabase.functions.invoke('messenger-oauth-start', {
        body: { organizacion_id: organizacionId }
      });

      if (error) throw error;
      
      if (data?.auth_url) {
        // Abrir ventana popup para OAuth
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        
        const popup = window.open(
          data.auth_url,
          'Messenger OAuth',
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Escuchar el mensaje del callback
        const handleMessage = async (event: MessageEvent) => {
          if (event.data.type === 'messenger-oauth-success') {
            popup?.close();
            setConnecting(false);
            toast.success("Messenger se conectó correctamente");
            await loadConfig();
            onSaved();
            window.removeEventListener('message', handleMessage);
          } else if (event.data.type === 'messenger-oauth-error') {
            popup?.close();
            setConnecting(false);
            const errorMessage = event.data.error || "Hubo un error al conectar Messenger. Intenta nuevamente.";
            toast.error(errorMessage);
            console.error('Error de OAuth Messenger:', event.data);
            window.removeEventListener('message', handleMessage);
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (error) {
      console.error("Error iniciando OAuth:", error);
      toast.error("Hubo un error al conectar Messenger. Intenta nuevamente.");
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
          messenger_page_id: null,
          messenger_token: null
        })
        .eq("organizacion_id", organizacionId);

      if (error) throw error;

      toast.success("Messenger desconectado correctamente");
      setIsConnected(false);
      setMessengerPageId("");
      onSaved();
    } catch (error) {
      console.error("Error disconnecting Messenger:", error);
      toast.error("Error al desconectar Messenger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configuración de Facebook Messenger</DialogTitle>
          <DialogDescription>
            Conecta tu página de Facebook para recibir y responder mensajes de Messenger
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : isConnected ? (
            <>
              <Alert className="border-green-500/20 bg-green-500/10">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="text-green-600 font-medium">
                      Messenger conectado correctamente
                    </p>
                    <div className="space-y-1 text-sm">
                      {messengerPageId && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Page ID:</span>
                          <span>{messengerPageId}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleConnect}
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
            </>
          ) : (
            <>
              <Alert>
                <AlertDescription className="text-sm">
                  Para conectar Messenger, necesitas:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Una página de Facebook</li>
                    <li>Permisos de administrador en la página</li>
                    <li>Messenger habilitado en tu página</li>
                  </ul>
                </AlertDescription>
              </Alert>

              <Button
                onClick={handleConnect}
                disabled={connecting}
                className="w-full"
                size="lg"
              >
                {connecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Conectando con Messenger...
                  </>
                ) : (
                  "Conectar Messenger"
                )}
              </Button>
            </>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
