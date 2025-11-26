import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useState } from "react";

interface PricingSectionProps {
  selectedCurrency?: string;
  convertPrice?: (price: number) => string;
}

const PricingSection = ({ selectedCurrency = "USD", convertPrice }: PricingSectionProps) => {
  const navigate = useNavigate();
  const [isAnnual, setIsAnnual] = useState(true);

  const defaultConvertPrice = (usdPrice: number) => {
    return `$${usdPrice}`;
  };

  const priceConverter = convertPrice || defaultConvertPrice;

  const calculatePrice = (annualPrice: number) => {
    if (isAnnual) {
      return annualPrice;
    }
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

  const plans = [
    {
      name: "Starter",
      price: "$29",
      period: "/mes",
      description: "Perfecto para emprender",
      features: [
        "500 conversaciones/mes",
        "Agenda automática 24/7",
        "1 canal (WhatsApp)"
      ],
      cta: "Comenzar Gratis",
      highlighted: false
    },
    {
      name: "Recepción",
      price: "$79",
      period: "/mes",
      description: "El más popular",
      features: [
        "2,000 conversaciones/mes",
        "IA avanzada + Análisis",
        "3 canales (WhatsApp, IG, Web)"
      ],
      cta: "Comenzar Gratis",
      highlighted: true
    },
    {
      name: "Crecimiento",
      price: "$199",
      period: "/mes",
      description: "Para escalar rápido",
      features: [
        "Conversaciones ilimitadas",
        "IA personalizada + Predicción",
        "Canales ilimitados + Account Manager"
      ],
      cta: "Comenzar Gratis",
      highlighted: false
    }
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">Planes simples y transparentes</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Elige el plan que mejor se adapte a tu negocio. Todos incluyen 14 días de prueba gratis
          </p>
          
          {/* Billing Period Toggle */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Label htmlFor="billing-toggle" className={!isAnnual ? "font-medium" : "text-muted-foreground"}>
              Mensual
            </Label>
            <Switch
              id="billing-toggle"
              checked={isAnnual}
              onCheckedChange={setIsAnnual}
              className="data-[state=checked]:bg-primary"
            />
            <Label htmlFor="billing-toggle" className={isAnnual ? "font-medium" : "text-muted-foreground"}>
              Anual
              <span className="ml-2 text-xs bg-accent text-accent-foreground px-2 py-1 rounded-full font-medium">
                20% ahorro
              </span>
            </Label>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative rounded-2xl transition-all ${
                plan.highlighted 
                  ? 'border-primary/50 shadow-cal-md scale-[1.02]' 
                  : 'border-border/50 shadow-cal hover-lift'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 shadow-cal">
                  <Star className="h-3.5 w-3.5" fill="currentColor" />
                  Recomendado
                </div>
              )}
              <CardHeader className="text-center pb-8">
                <CardTitle className="text-2xl font-semibold mb-2">{plan.name}</CardTitle>
                <CardDescription className="text-sm mb-6">{plan.description}</CardDescription>
                <div className="mb-4">
                  <span className="text-5xl font-semibold">
                    {priceConverter(calculatePrice(parseInt(plan.price.replace("$", ""))))}
                  </span>
                  <span className="text-muted-foreground text-lg">/mes</span>
                </div>
                {isAnnual ? (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      Facturado anualmente
                    </p>
                    <p className="text-xs text-accent font-medium">
                      Ahorras {priceConverter(calculateAnnualSavings(parseInt(plan.price.replace("$", ""))))} al año
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Facturado mensualmente
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" strokeWidth={2} />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  className={`w-full h-11 rounded-xl shadow-cal ${plan.highlighted ? '' : ''}`}
                  variant={plan.highlighted ? "default" : "outline"}
                  onClick={() => navigate(`/auth?plan=${plan.name.toLowerCase()}&billing=${isAnnual ? 'annual' : 'monthly'}`)}
                >
                  {plan.cta}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
