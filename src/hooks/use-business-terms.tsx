import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

type BusinessType = "salud" | "belleza" | "deporte" | "alojamiento" | "generico";

interface BusinessTerms {
  profesionales: string;
  profesional: string;
  clientes: string;
  cliente: string;
  servicios: string;
  servicio: string;
  cita: string;
  citas: string;
  agenda: string;
}

const termsMap: Record<BusinessType, BusinessTerms> = {
  salud: {
    profesionales: "Doctores/Especialistas",
    profesional: "Doctor/Especialista",
    clientes: "Pacientes",
    cliente: "Paciente",
    servicios: "Tratamientos",
    servicio: "Tratamiento",
    cita: "Consulta",
    citas: "Consultas",
    agenda: "Agenda Médica",
  },
  belleza: {
    profesionales: "Estilistas",
    profesional: "Estilista",
    clientes: "Clientes",
    cliente: "Cliente",
    servicios: "Servicios",
    servicio: "Servicio",
    cita: "Cita",
    citas: "Citas",
    agenda: "Agenda de Turnos",
  },
  deporte: {
    profesionales: "Canchas",
    profesional: "Cancha",
    clientes: "Jugadores",
    cliente: "Jugador",
    servicios: "Reservas de Cancha",
    servicio: "Reserva de Cancha",
    cita: "Reserva",
    citas: "Reservas",
    agenda: "Disponibilidad de Canchas",
  },
  alojamiento: {
    profesionales: "Habitaciones/Cabañas",
    profesional: "Habitación/Cabaña",
    clientes: "Huéspedes",
    cliente: "Huésped",
    servicios: "Tipos de Alojamiento",
    servicio: "Tipo de Alojamiento",
    cita: "Reserva",
    citas: "Reservas",
    agenda: "Calendario de Reservas",
  },
  generico: {
    profesionales: "Profesionales",
    profesional: "Profesional",
    clientes: "Clientes",
    cliente: "Cliente",
    servicios: "Servicios",
    servicio: "Servicio",
    cita: "Cita",
    citas: "Citas",
    agenda: "Agenda",
  },
};

interface BusinessTermsContextType {
  terms: BusinessTerms;
  businessType: BusinessType;
  loading: boolean;
}

const BusinessTermsContext = createContext<BusinessTermsContextType>({
  terms: termsMap.generico,
  businessType: "generico",
  loading: true,
});

export const BusinessTermsProvider = ({ children }: { children: ReactNode }) => {
  const [businessType, setBusinessType] = useState<BusinessType>("generico");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBusinessType();
  }, []);

  const loadBusinessType = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: profile } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (!profile?.organizacion_id) {
        setLoading(false);
        return;
      }

      const { data: org } = await supabase
        .from("organizaciones")
        .select("tipo_negocio")
        .eq("id", profile.organizacion_id)
        .single();

      if (org?.tipo_negocio) {
        setBusinessType(org.tipo_negocio as BusinessType);
      }
    } catch (error) {
      console.error("Error loading business type:", error);
    } finally {
      setLoading(false);
    }
  };

  const terms = termsMap[businessType];

  return (
    <BusinessTermsContext.Provider value={{ terms, businessType, loading }}>
      {children}
    </BusinessTermsContext.Provider>
  );
};

export const useBusinessTerms = () => {
  const context = useContext(BusinessTermsContext);
  if (!context) {
    throw new Error("useBusinessTerms must be used within BusinessTermsProvider");
  }
  return context;
};
