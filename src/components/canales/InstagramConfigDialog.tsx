import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface InstagramConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizacionId: string | null;
  onSaved: () => void;
}

export function InstagramConfigDialog({
  open,
  onOpenChange,
  organizacionId,
  onSaved,
}: InstagramConfigDialogProps) {
  const [loading, setLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [instagramPageId, setInstagramPageId] = useState("");
  const [instagramPageName, setInstagramPageName] = useState("");
  const [instagramUsername, setInstagramUsername] = useState("");
  const [connectedAt, setConnectedAt] = useState<string | null>(null);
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
          instagram_page_id, 
          instagram_token, 
          instagram_page_name, 
          instagram_username,
          instagram_connected_at
        `)
        .eq("organizacion_id", organizacionId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const pageId = data.instagram_page_id || "";
        const token = data.instagram_token || "";
        const pageName = data.instagram_page_name || "";
        const username = data.instagram_username || "";
        const connectedDate = data.instagram_connected_at || null;
        
        setInstagramPageId(pageId);
        setInstagramPageName(pageName);
        setInstagramUsername(username);
        setConnectedAt(connectedDate);
        setIsConnected(!!(pageId && token));
      }
    } catch (error) {
      console.error("Error loading Instagram config:", error);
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
      
      const { data, error } = await supabase.functions.invoke('instagram-oauth-start', {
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
          'Instagram OAuth',
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Escuchar el mensaje del callback
        const handleMessage = async (event: MessageEvent) => {
          if (event.data.type === 'instagram-oauth-success') {
            popup?.close();
            setConnecting(false);
            
            // Mostrar toast según el estado del webhook
            if (event.data.webhookStatus === 'success') {
              toast.success("Instagram conectado correctamente");
            } else {
              toast.warning("Instagram conectado, pero revisa el webhook");
            }
            
            await loadConfig();
            onSaved();
            window.removeEventListener('message', handleMessage);
          } else if (event.data.type === 'instagram-oauth-error') {
            popup?.close();
            setConnecting(false);
            const errorMessage = event.data.error || "Hubo un error al conectar Instagram. Intenta nuevamente.";
            toast.error(errorMessage);
            console.error('Error de OAuth Instagram:', event.data);
            window.removeEventListener('message', handleMessage);
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (error) {
      console.error("Error iniciando OAuth:", error);
      toast.error("Hubo un error al conectar Instagram. Intenta nuevamente.");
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
          instagram_page_id: null,
          instagram_token: null,
          instagram_page_name: null,
          instagram_username: null,
          instagram_connected_at: null,
        })
        .eq("organizacion_id", organizacionId);

      if (error) throw error;

      toast.success("Instagram desconectado correctamente");
      setIsConnected(false);
      setInstagramPageId("");
      setInstagramPageName("");
      setInstagramUsername("");
      setConnectedAt(null);
      onSaved();
    } catch (error) {
      console.error("Error disconnecting Instagram:", error);
      toast.error("Error al desconectar Instagram");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configuración de Instagram</DialogTitle>
          <DialogDescription>
            Conecta tu cuenta de Instagram Business para recibir y responder mensajes directos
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
                      Instagram conectado correctamente
                    </p>
                    <div className="space-y-1 text-sm">
                      {instagramPageName && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Página:</span>
                          <span className="font-medium">{instagramPageName}</span>
                        </div>
                      )}
                      {instagramUsername && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Usuario:</span>
                          <span className="font-medium">@{instagramUsername}</span>
                        </div>
                      )}
                      {connectedAt && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Conectado:</span>
                          <span className="font-medium">
                            {new Date(connectedAt).toLocaleString('es-ES', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      )}
                      {instagramPageId && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>Page ID:</span>
                          <span>{instagramPageId}</span>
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
                  Para conectar Instagram, necesitas:
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Una cuenta de Instagram Business</li>
                    <li>Vinculada a una página de Facebook</li>
                    <li>Permisos de administrador en la página</li>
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
                    Conectando con Instagram...
                  </>
                ) : (
                  "Conectar Instagram"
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
