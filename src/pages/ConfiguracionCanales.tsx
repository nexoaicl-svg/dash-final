import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare, Send, Instagram, Facebook, Calendar, Users, CreditCard, Boxes } from "lucide-react";
import { ChannelCard } from "@/components/canales/ChannelCard";
import { useAppContext } from "@/hooks/use-app-context";
import { WhatsAppConfigDialog } from "@/components/canales/WhatsAppConfigDialog";
import { InstagramConfigDialog } from "@/components/canales/InstagramConfigDialog";
import { TelegramConfigDialog } from "@/components/canales/TelegramConfigDialog";
import { MessengerConfigDialog } from "@/components/canales/MessengerConfigDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ConfiguracionCanales = () => {
  const { organizacionId } = useAppContext();
  const [isWhatsAppConnected, setIsWhatsAppConnected] = useState(false);
  const [isInstagramConnected, setIsInstagramConnected] = useState(false);
  const [isTelegramConnected, setIsTelegramConnected] = useState(false);
  const [isMessengerConnected, setIsMessengerConnected] = useState(false);
  const [instagramUsername, setInstagramUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dialog states
  const [whatsappDialogOpen, setWhatsappDialogOpen] = useState(false);
  const [instagramDialogOpen, setInstagramDialogOpen] = useState(false);
  const [telegramDialogOpen, setTelegramDialogOpen] = useState(false);
  const [messengerDialogOpen, setMessengerDialogOpen] = useState(false);

  useEffect(() => {
    if (!organizacionId) return;
    loadChannelsConfig(organizacionId);
  }, [organizacionId]);

  const loadChannelsConfig = async (orgId: string) => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from("config_agente")
        .select(`
          meta_phone_id, 
          meta_waba_id, 
          meta_token,
          instagram_page_id,
          instagram_token,
          instagram_username,
          telegram_bot_token,
          messenger_page_id,
          messenger_token
        `)
        .eq("organizacion_id", orgId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setIsWhatsAppConnected(!!(data.meta_phone_id && data.meta_waba_id && data.meta_token));
        setIsInstagramConnected(!!(data.instagram_page_id && data.instagram_token));
        setIsTelegramConnected(!!data.telegram_bot_token);
        setIsMessengerConnected(!!(data.messenger_page_id && data.messenger_token));
        setInstagramUsername(data.instagram_username || null);
      }
    } catch (err) {
      console.error("Error loading channels config:", err);
      setError("No se pudo cargar la configuración de canales.");
    } finally {
      setLoading(false);
    }
  };

  const handleChannelSaved = () => {
    if (organizacionId) {
      loadChannelsConfig(organizacionId);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Integraciones</h1>
        <p className="text-muted-foreground">
          Conecta tus herramientas favoritas para centralizar toda tu gestión
        </p>
      </div>

      {error && (
        <div className="text-sm text-destructive">
          {error}
        </div>
      )}

      {!organizacionId && (
        <p className="text-sm text-muted-foreground">
          No se encontró ninguna organización asociada a tu usuario.
        </p>
      )}

      <Tabs defaultValue="mensajeria" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="mensajeria" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Mensajería
          </TabsTrigger>
          <TabsTrigger value="calendarios" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Calendarios
          </TabsTrigger>
          <TabsTrigger value="crm" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            CRM
          </TabsTrigger>
          <TabsTrigger value="pagos" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Pagos
          </TabsTrigger>
          <TabsTrigger value="otros" className="flex items-center gap-2">
            <Boxes className="h-4 w-4" />
            Otros
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mensajeria" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ChannelCard
              title="WhatsApp Business"
              description="Conecta WhatsApp Business API via Facebook para recibir y responder mensajes de tus clientes"
              icon={
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-green-500" />
                </div>
              }
              isConnected={isWhatsAppConnected}
              isPopular
              onConnect={() => setWhatsappDialogOpen(true)}
              disabled={!organizacionId || loading}
            />

            <ChannelCard
              title="Instagram"
              description={
                isInstagramConnected && instagramUsername
                  ? `Conectado como @${instagramUsername}`
                  : "Conecta Instagram para responder mensajes directos y construir relaciones sólidas con tu audiencia"
              }
              icon={
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Instagram className="h-6 w-6 text-white" />
                </div>
              }
              isConnected={isInstagramConnected}
              isPopular
              onConnect={() => setInstagramDialogOpen(true)}
              disabled={!organizacionId || loading}
            />

            <ChannelCard
              title="Facebook Messenger"
              description="Conecta Facebook Messenger para interactuar con tus clientes en la plataforma social más grande"
              icon={
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Facebook className="h-6 w-6 text-blue-500" />
                </div>
              }
              isConnected={isMessengerConnected}
              isPopular
              onConnect={() => setMessengerDialogOpen(true)}
              disabled={!organizacionId || loading}
            />

            <ChannelCard
              title="Telegram"
              description="Conecta tu Bot de Telegram para proporcionar soporte en tiempo real cuando los clientes te contacten"
              icon={
                <div className="h-12 w-12 rounded-full bg-sky-500/10 flex items-center justify-center">
                  <Send className="h-6 w-6 text-sky-500" />
                </div>
              }
              isConnected={isTelegramConnected}
              onConnect={() => setTelegramDialogOpen(true)}
              disabled={!organizacionId || loading}
            />
          </div>
        </TabsContent>

        <TabsContent value="calendarios" className="mt-6">
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Integraciones de calendario próximamente</p>
          </div>
        </TabsContent>

        <TabsContent value="crm" className="mt-6">
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Integraciones de CRM próximamente</p>
          </div>
        </TabsContent>

        <TabsContent value="pagos" className="mt-6">
          <div className="text-center py-12 text-muted-foreground">
            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Integraciones de pagos próximamente</p>
          </div>
        </TabsContent>

        <TabsContent value="otros" className="mt-6">
          <div className="text-center py-12 text-muted-foreground">
            <Boxes className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Otras integraciones próximamente</p>
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <WhatsAppConfigDialog
        open={whatsappDialogOpen}
        onOpenChange={setWhatsappDialogOpen}
        organizacionId={organizacionId}
        onSaved={handleChannelSaved}
      />

      <InstagramConfigDialog
        open={instagramDialogOpen}
        onOpenChange={setInstagramDialogOpen}
        organizacionId={organizacionId}
        onSaved={handleChannelSaved}
      />

      <TelegramConfigDialog
        open={telegramDialogOpen}
        onOpenChange={setTelegramDialogOpen}
        organizacionId={organizacionId}
        onSaved={handleChannelSaved}
      />

      <MessengerConfigDialog
        open={messengerDialogOpen}
        onOpenChange={setMessengerDialogOpen}
        organizacionId={organizacionId}
        onSaved={handleChannelSaved}
      />
    </div>
  );
};

export default ConfiguracionCanales;
