import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const OAuthInstagramCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');
      const error = params.get('error');

      if (error) {
        // Notificar al opener y cerrar
        if (window.opener) {
          window.opener.postMessage({
            type: 'instagram-oauth-error',
            error: 'Autorización cancelada por el usuario'
          }, window.location.origin);
        }
        window.close();
        return;
      }

      if (!code || !state) {
        if (window.opener) {
          window.opener.postMessage({
            type: 'instagram-oauth-error',
            error: 'Parámetros faltantes en el callback'
          }, window.location.origin);
        }
        window.close();
        return;
      }

      try {
        // Llamar a la edge function de callback
        const { data, error: callbackError } = await supabase.functions.invoke(
          'instagram-oauth-callback',
          {
            body: { code, state }
          }
        );

        if (callbackError) throw callbackError;

        if (data?.success) {
          // Notificar éxito al opener
          if (window.opener) {
            window.opener.postMessage({
              type: 'instagram-oauth-success',
              data,
              webhookStatus: data.webhook_subscribed ? 'success' : 'warning'
            }, window.location.origin);
          }
          window.close();
        } else {
          throw new Error(data?.error || 'Error desconocido');
        }
      } catch (err) {
        console.error('Error en callback:', err);
        if (window.opener) {
          window.opener.postMessage({
            type: 'instagram-oauth-error',
            error: err instanceof Error ? err.message : 'Error procesando la autorización'
          }, window.location.origin);
        }
        window.close();
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="text-muted-foreground">Procesando conexión con Instagram...</p>
      </div>
    </div>
  );
};

export default OAuthInstagramCallback;
