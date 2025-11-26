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
import { Eye, EyeOff, HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface TelegramConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizacionId: string | null;
  onSaved: () => void;
}

export function TelegramConfigDialog({
  open,
  onOpenChange,
  organizacionId,
  onSaved,
}: TelegramConfigDialogProps) {
  const [loading, setLoading] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [telegramBotToken, setTelegramBotToken] = useState("");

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
        .select("telegram_bot_token")
        .eq("organizacion_id", organizacionId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setTelegramBotToken(data.telegram_bot_token || "");
      }
    } catch (error) {
      console.error("Error loading Telegram config:", error);
    }
  };

  const handleSave = async () => {
    if (!organizacionId) {
      toast.error("No se encontró la organización");
      return;
    }

    if (!telegramBotToken) {
      toast.error("Por favor completa el token del bot");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from("config_agente")
        .upsert({
          organizacion_id: organizacionId,
          telegram_bot_token: telegramBotToken.trim(),
          actualizado_en: new Date().toISOString(),
        }, {
          onConflict: "organizacion_id"
        });

      if (error) throw error;

      toast.success("Telegram conectado exitosamente");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving Telegram:", error);
      toast.error("Error al guardar la conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configurar Telegram</DialogTitle>
          <DialogDescription>
            Conecta tu bot de Telegram para recibir mensajes
          </DialogDescription>
        </DialogHeader>

        <Alert>
          <HelpCircle className="h-4 w-4" />
          <AlertDescription>
            ¿Necesitas ayuda? Consulta la guía paso a paso a continuación
          </AlertDescription>
        </Alert>

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="guide">
            <AccordionTrigger>📖 Guía paso a paso: Cómo crear un bot de Telegram</AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="space-y-3 text-sm">
                <div>
                  <h4 className="font-semibold mb-2">Paso 1: Abre Telegram</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Descarga e instala Telegram si no lo tienes</li>
                    <li>Disponible en iOS, Android, Windows, Mac y Linux</li>
                    <li>Crea una cuenta si es necesario</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 2: Encuentra a BotFather</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>En la barra de búsqueda de Telegram, busca "@BotFather"</li>
                    <li>Es un bot oficial de Telegram con una marca de verificación azul</li>
                    <li>Haz clic para abrir el chat</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 3: Crea tu bot</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Inicia el chat escribiendo /start</li>
                    <li>Escribe el comando /newbot</li>
                    <li>BotFather te pedirá un nombre para tu bot (ejemplo: "Mi Bot de Atención")</li>
                    <li>Luego te pedirá un username que debe terminar en "bot" (ejemplo: "MiAtencionBot")</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 4: Obtén el token</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>BotFather te enviará un mensaje con tu token de API</li>
                    <li>Se ve así: 123456789:ABCdefGHIjklMNOpqrsTUVwxyz</li>
                    <li>⚠️ Importante: Guarda este token de forma segura</li>
                    <li>No lo compartas públicamente</li>
                    <li>Si lo pierdes, puedes obtener uno nuevo con /token</li>
                  </ol>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Paso 5: Configura tu bot (Opcional)</h4>
                  <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                    <li>Usa /setdescription para agregar una descripción</li>
                    <li>Usa /setabouttext para el texto "Acerca de"</li>
                    <li>Usa /setuserpic para subir una foto de perfil</li>
                    <li>Usa /setcommands para definir comandos personalizados</li>
                  </ol>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="telegram-token">Bot Token</Label>
            <div className="relative">
              <Input
                id="telegram-token"
                type={showToken ? "text" : "password"}
                placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
                value={telegramBotToken}
                onChange={(e) => setTelegramBotToken(e.target.value)}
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
              Crea un bot con @BotFather en Telegram y copia el token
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
      </DialogContent>
    </Dialog>
  );
}
