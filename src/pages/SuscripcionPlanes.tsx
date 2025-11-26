import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const plans = [
  {
    id: "starter",
    name: "Starter",
    subtitle: "Perfecto para emprender",
    price: 29,
    period: "mes",
    features: [
      "500 conversaciones/mes",
      "Agenda automática 24/7",
      "1 canal (WhatsApp)"
    ],
    buttonText: "Comenzar Gratis",
    buttonVariant: "outline" as const,
    highlighted: false,
  },
  {
    id: "recepcion",
    name: "Recepción",
    subtitle: "El más popular",
    price: 79,
    period: "mes",
    features: [
      "2,000 conversaciones/mes",
      "IA avanzada + Análisis",
      "3 canales (WhatsApp, IG, Web)"
    ],
    buttonText: "Comenzar Gratis",
    buttonVariant: "default" as const,
    highlighted: true,
  },
  {
    id: "crecimiento",
    name: "Crecimiento",
    subtitle: "Para escalar rápido",
    price: 199,
    period: "mes",
    features: [
      "Conversaciones ilimitadas",
      "IA personalizada + Predicción",
      "Canales ilimitados + Account Manager"
    ],
    buttonText: "Comenzar Gratis",
    buttonVariant: "outline" as const,
    highlighted: false,
  },
];

const SuscripcionPlanes = () => {
  const { toast } = useToast();
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAnnual, setIsAnnual] = useState(true);

  // Calculate prices based on billing period
  const calculatePrice = (annualPrice: number) => {
    if (isAnnual) {
      return annualPrice;
    }
    // Monthly billing has 20% surcharge
    return Math.round(annualPrice * 1.2 * 100) / 100;
  };

  const calculateAnnualSavings = (annualPrice: number) => {
    const monthlyPrice = calculatePrice(annualPrice);
    if (isAnnual) {
      const monthlyTotal = monthlyPrice * 1.2 * 12;
      const annualTotal = annualPrice * 12;
      return Math.round((monthlyTotal - annualTotal) * 100) / 100;
    }
    return 0;
  };

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from('perfiles')
          .select('organizacion_id')
          .eq('id', user.id)
          .single();

        if (!profile?.organizacion_id) return;

        const { data: organization } = await supabase
          .from('organizaciones')
          .select('plan_name')
          .eq('id', profile.organizacion_id)
          .single();

        if (organization?.plan_name) {
          // Normalize plan name to match plan IDs
          const planNameMap: Record<string, string> = {
            'Starter': 'starter',
            'Recepción': 'recepcion',
            'Reception': 'recepcion',
            'Crecimiento': 'crecimiento',
            'Growth': 'crecimiento',
          };
          setCurrentPlan(planNameMap[organization.plan_name] || organization.plan_name.toLowerCase());
        }
      } catch (error) {
        console.error('Error fetching current plan:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentPlan();
  }, []);

  const handleUpgrade = (planId: string) => {
    toast({
      title: "Actualizar plan",
      description: `Próximamente: Proceso de actualización a ${planId}`,
    });
  };

  const isCurrentPlan = (planId: string) => currentPlan === planId;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Planes Disponibles</h1>
        <p className="text-muted-foreground">Elige el plan que mejor se adapte a tu negocio</p>
      </div>

      {/* Billing Period Toggle */}
      <div className="flex items-center justify-center gap-3 py-4">
        <Label htmlFor="billing-toggle-plans" className={!isAnnual ? "font-semibold" : "text-muted-foreground"}>
          Pagar Mensual
        </Label>
        <Switch
          id="billing-toggle-plans"
          checked={isAnnual}
          onCheckedChange={setIsAnnual}
        />
        <Label htmlFor="billing-toggle-plans" className={isAnnual ? "font-semibold" : "text-muted-foreground"}>
          Pagar Anual
          <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
            20% descuento
          </span>
        </Label>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Cargando planes...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrent = isCurrentPlan(plan.id);
            return (
            <Card
              key={plan.id}
              className={`relative ${
                isCurrent 
                  ? "border-2 border-green-500 bg-green-50 dark:bg-green-950/20" 
                  : plan.highlighted
                  ? "border-primary shadow-xl scale-105"
                  : ""
              }`}
            >
              {isCurrent && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                  <Check className="h-4 w-4" />
                  Tu Plan Actual
                </div>
              )}
              {!isCurrent && plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                  <Star className="h-4 w-4" fill="currentColor" />
                  Recomendado
                </div>
              )}
            <CardHeader>
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription className="text-sm italic">
                {plan.subtitle}
              </CardDescription>
              <div className="pt-2">
                <span className="text-3xl font-bold text-foreground">
                  ${calculatePrice(plan.price)}
                </span>
                <span className="text-muted-foreground"> USD/mes</span>
              </div>
              {isAnnual ? (
                <div className="space-y-1 pt-2">
                  <p className="text-xs text-muted-foreground">
                    Facturado anualmente: ${plan.price} x 12
                  </p>
                  <p className="text-xs text-primary font-semibold">
                    Ahorras ${calculateAnnualSavings(plan.price)} USD al año
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground pt-2">
                  Máxima flexibilidad
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
              <CardFooter>
                <Button
                  variant={isCurrent ? "outline" : plan.buttonVariant}
                  className="w-full"
                  disabled={isCurrent}
                  onClick={() => handleUpgrade(`${plan.id}-${isAnnual ? 'annual' : 'monthly'}`)}
                >
                  {isCurrent ? "Plan Actual" : plan.buttonText}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
        </div>
      )}
    </div>
  );
};

export default SuscripcionPlanes;
