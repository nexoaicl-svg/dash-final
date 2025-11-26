import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Paywall } from "@/components/Paywall";
import { useAppContext } from "@/hooks/use-app-context";

interface AuthGuardProps {
  children: React.ReactNode;
}

interface OrganizacionStatus {
  subscription_status: string | null;
  periodo_fin: string | null;
  plan_name: string | null;
}

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const navigate = useNavigate();
  const { user, session, organizacion, initializing } = useAppContext();
  const [showPaywall, setShowPaywall] = useState(false);

  // Redirect to auth when initialization finished and there's no session
  useEffect(() => {
    if (!initializing && !session) {
      navigate("/auth");
    }
  }, [initializing, session, navigate]);

  // Calculate paywall visibility when organization changes
  useEffect(() => {
    if (!organizacion) {
      setShowPaywall(false);
      return;
    }

    const today = new Date();
    const periodEnd = organizacion.periodo_fin ? new Date(organizacion.periodo_fin) : null;

    const isExpired = periodEnd && periodEnd < today;
    const isInactive = organizacion.subscription_status !== "active";
    const isPastDue = organizacion.subscription_status === "past_due";
    const isCanceled = organizacion.subscription_status === "canceled";

    if ((isInactive && isExpired) || isPastDue || isCanceled) {
      setShowPaywall(true);
    } else {
      setShowPaywall(false);
    }
  }, [organizacion]);

  if (!user || !session) {
    return null;
  }

  if (showPaywall && organizacion) {
    return (
      <Paywall
        planName={organizacion.plan_name || "Recepción"}
        planPrice={79}
        periodEnd={organizacion.periodo_fin || ""}
      />
    );
  }

  return <>{children}</>;
};
