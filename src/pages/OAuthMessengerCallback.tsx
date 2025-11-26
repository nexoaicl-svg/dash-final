import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

export default function OAuthMessengerCallback() {
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      const params = new URLSearchParams(location.search);
      const code = params.get('code');
      const state = params.get('state');
      const errorParam = params.get('error');

      if (errorParam) {
        console.error('Error en OAuth:', errorParam);
        if (window.opener) {
          window.opener.postMessage({
            type: 'messenger-oauth-error',
            error: `Error de autorización: ${errorParam}`
          }, '*');
        }
        setError(`Error de autorización: ${errorParam}`);
        return;
      }

      if (!code || !state) {
        console.error('Faltan parámetros code o state');
        if (window.opener) {
          window.opener.postMessage({
            type: 'messenger-oauth-error',
            error: 'Faltan parámetros de autorización'
          }, '*');
        }
        setError('Faltan parámetros de autorización');
        return;
      }

      try {
        console.log('Llamando a messenger-oauth-callback...');
        const { data, error: callbackError } = await supabase.functions.invoke(
          'messenger-oauth-callback',
          {
            body: { code, state }
          }
        );

        if (callbackError) throw callbackError;

        if (data?.success) {
          console.log('Messenger conectado exitosamente');
          if (window.opener) {
            window.opener.postMessage({
              type: 'messenger-oauth-success',
              data: data
            }, '*');
          }
        } else {
          throw new Error(data?.error || 'Error desconocido');
        }
      } catch (err: any) {
        console.error('Error en el callback:', err);
        const errorMessage = err.message || 'Error al conectar Messenger';
        setError(errorMessage);
        if (window.opener) {
          window.opener.postMessage({
            type: 'messenger-oauth-error',
            error: errorMessage
          }, '*');
        }
      }
    };

    handleCallback();
  }, [location]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center space-y-4">
        {error ? (
          <>
            <div className="text-destructive text-lg font-semibold">
              {error}
            </div>
            <p className="text-muted-foreground">
              Puedes cerrar esta ventana
            </p>
          </>
        ) : (
          <>
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
            <div className="text-lg font-semibold">
              Conectando Messenger...
            </div>
            <p className="text-muted-foreground">
              Por favor espera mientras completamos la conexión
            </p>
          </>
        )}
      </div>
    </div>
  );
}
