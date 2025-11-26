import { createContext, useContext, useEffect, useState } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface OrganizacionStatus {
  subscription_status: string | null;
  periodo_fin: string | null;
  plan_name: string | null;
}

interface AppContextValue {
  user: User | null;
  session: Session | null;
  organizacionId: string | null;
  organizacion: OrganizacionStatus | null;
  initializing: boolean;
  error: string | null;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

interface AppProviderProps {
  children: React.ReactNode;
}

export const AppProvider = ({ children }: AppProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [organizacion, setOrganizacion] = useState<OrganizacionStatus | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionInitialized, setSessionInitialized] = useState(false);
  const [orgInitialized, setOrgInitialized] = useState(false);

  // Initialize auth session and listen for changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
    });

    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
      })
      .catch((err) => {
        console.error("Error obteniendo sesión:", err);
        setError("Error obteniendo sesión.");
      })
      .finally(() => {
        setSessionInitialized(true);
      });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Load organization info whenever user changes
  useEffect(() => {
    const loadOrganization = async () => {
      setError(null);

      if (!user) {
        setOrganizacionId(null);
        setOrganizacion(null);
        setOrgInitialized(true);
        return;
      }

      try {
        const { data: perfil, error: perfilError } = await supabase
          .from("perfiles")
          .select("organizacion_id")
          .eq("id", user.id)
          .maybeSingle();

        if (perfilError) throw perfilError;

        if (!perfil?.organizacion_id) {
          setOrganizacionId(null);
          setOrganizacion(null);
          setOrgInitialized(true);
          return;
        }

        setOrganizacionId(perfil.organizacion_id);

        const { data: org, error: orgError } = await supabase
          .from("organizaciones")
          .select("subscription_status, periodo_fin, plan_name")
          .eq("id", perfil.organizacion_id)
          .maybeSingle();

        if (orgError) throw orgError;

        setOrganizacion(org ?? null);
      } catch (err) {
        console.error("Error cargando organización:", err);
        setError("Error cargando datos de la organización.");
      } finally {
        setOrgInitialized(true);
      }
    };

    // Only attempt to load organization after session has been checked once
    if (sessionInitialized) {
      setOrgInitialized(false);
      loadOrganization();
    }
  }, [user, sessionInitialized]);

  useEffect(() => {
    setInitializing(!(sessionInitialized && orgInitialized));
  }, [sessionInitialized, orgInitialized]);

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <AppContext.Provider
      value={{
        user,
        session,
        organizacionId,
        organizacion,
        initializing,
        error,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext debe usarse dentro de un AppProvider");
  }
  return context;
};
