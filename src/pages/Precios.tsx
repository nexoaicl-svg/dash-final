import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Sparkles, ArrowRight, Filter } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import ROICalculator from "@/components/landing/ROICalculator";
import { PublicNavbar } from "@/components/PublicNavbar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const Precios = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    return localStorage.getItem("preferredCurrency") || "USD";
  });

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

  const currencyRates: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    MXN: 17.5,
    COP: 4200,
    ARS: 1000,
    CLP: 950
  };

  const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    MXN: "$",
    COP: "$",
    ARS: "$",
    CLP: "$"
  };

  const convertPrice = (usdPrice: number) => {
    const rate = currencyRates[selectedCurrency];
    const converted = usdPrice * rate;
    const symbol = currencySymbols[selectedCurrency];
    
    // Format based on currency
    if (selectedCurrency === "USD" || selectedCurrency === "EUR") {
      return `${symbol}${converted.toFixed(0)}`;
    }
    // For Latin American currencies, round to nearest hundred
    const rounded = Math.round(converted / 100) * 100;
    return `${symbol}${rounded.toLocaleString()}`;
  };

  const plans = [
    {
      name: "Starter",
      price: "$29",
      period: "/mes",
      description: "Perfecto para emprender",
      popular: false,
      features: {
        agenda: [
          { text: "500 conversaciones/mes", included: true },
          { text: "Agenda automática 24/7", included: true },
          { text: "Recordatorios automáticos", included: true },
          { text: "1 canal (WhatsApp)", included: true }
        ],
        ia: [
          { text: "Respuestas automáticas IA", included: true },
          { text: "Entrenamiento básico", included: true },
          { text: "Análisis de sentimiento", included: false }
        ],
        marketing: [
          { text: "Campañas masivas", included: false },
          { text: "Segmentación avanzada", included: false }
        ],
        soporte: [
          { text: "Soporte por email", included: true },
          { text: "Soporte prioritario", included: false }
        ]
      }
    },
    {
      name: "Recepción",
      price: "$79",
      period: "/mes",
      description: "El más popular",
      popular: true,
      features: {
        agenda: [
          { text: "2,000 conversaciones/mes", included: true },
          { text: "Agenda automática 24/7", included: true },
          { text: "Recordatorios automáticos", included: true },
          { text: "3 canales (WhatsApp, IG, Web)", included: true }
        ],
        ia: [
          { text: "Respuestas automáticas IA", included: true },
          { text: "Entrenamiento avanzado", included: true },
          { text: "Análisis de sentimiento", included: true }
        ],
        marketing: [
          { text: "Campañas masivas básicas", included: true },
          { text: "Segmentación avanzada", included: false }
        ],
        soporte: [
          { text: "Soporte por email", included: true },
          { text: "Soporte prioritario", included: true }
        ]
      }
    },
    {
      name: "Crecimiento",
      price: "$199",
      period: "/mes",
      description: "Para escalar rápido",
      popular: false,
      features: {
        agenda: [
          { text: "Conversaciones ilimitadas", included: true },
          { text: "Agenda automática 24/7", included: true },
          { text: "Recordatorios automáticos", included: true },
          { text: "Canales ilimitados", included: true }
        ],
        ia: [
          { text: "Respuestas automáticas IA", included: true },
          { text: "Entrenamiento personalizado", included: true },
          { text: "Análisis predictivo completo", included: true }
        ],
        marketing: [
          { text: "Campañas masivas ilimitadas", included: true },
          { text: "Segmentación avanzada + Automatización", included: true }
        ],
        soporte: [
          { text: "Soporte 24/7 multicanal", included: true },
          { text: "Account Manager dedicado", included: true }
        ]
      }
    }
  ];

  const competitorComparison = [
    {
      feature: "Agenda Online 24/7",
      category: "agenda",
      nexo: true,
      calendly: true,
      dentalink: true,
      manychat: false
    },
    {
      feature: "Recordatorios automáticos",
      category: "agenda",
      nexo: true,
      calendly: false,
      dentalink: true,
      manychat: false
    },
    {
      feature: "Asistente WhatsApp IA",
      category: "ia",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: true
    },
    {
      feature: "Venta Proactiva Automática",
      category: "ia",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: false
    },
    {
      feature: "Aprende de tu negocio",
      category: "ia",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: false
    },
    {
      feature: "Análisis de sentimiento",
      category: "ia",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: false
    },
    {
      feature: "Campañas masivas",
      category: "marketing",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: true
    },
    {
      feature: "Segmentación avanzada",
      category: "marketing",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: true
    },
    {
      feature: "Múltiples canales integrados",
      category: "marketing",
      nexo: true,
      calendly: false,
      dentalink: true,
      manychat: true
    },
    {
      feature: "CRM Automático",
      category: "marketing",
      nexo: true,
      calendly: false,
      dentalink: true,
      manychat: false
    },
    {
      feature: "Soporte prioritario",
      category: "soporte",
      nexo: true,
      calendly: false,
      dentalink: true,
      manychat: false
    },
    {
      feature: "Account Manager dedicado",
      category: "soporte",
      nexo: true,
      calendly: false,
      dentalink: false,
      manychat: false
    },
    {
      feature: "Precio desde",
      category: "all",
      nexo: "$29/mes",
      calendly: "$12/mes",
      dentalink: "$80+/mes",
      manychat: "$15/mes"
    },
    {
      feature: "Tiempo configuración",
      category: "all",
      nexo: "5 minutos",
      calendly: "10 minutos",
      dentalink: "2 semanas",
      manychat: "1-2 días"
    },
    {
      feature: "Requiere capacitación",
      category: "all",
      nexo: false,
      calendly: false,
      dentalink: true,
      manychat: true
    }
  ];

  const filteredComparison = selectedCategory === "all"
    ? competitorComparison
    : competitorComparison.filter(row => row.category === selectedCategory || row.category === "all");

  const categories = [
    { key: "agenda", title: "Agenda y Reservas" },
    { key: "ia", title: "Inteligencia Artificial" },
    { key: "marketing", title: "Marketing" },
    { key: "soporte", title: "Soporte" }
  ];

  const filteredCategories = selectedCategory === "all"
    ? categories 
    : categories.filter(cat => cat.key === selectedCategory);

  return (
    <div className="min-h-screen bg-background pt-16 animate-fade-in">
      {/* Navbar */}
      <PublicNavbar 
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        currentPath="/precios"
      />

      {/* Header */}
      <div id="planes" className="bg-gradient-to-br from-primary/10 via-accent/5 to-background py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink onClick={() => navigate("/")} className="cursor-pointer hover:text-primary">
                  Inicio
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Precios</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Elige el plan que{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                acelere tu negocio
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Sin contratos forzosos. Prueba gratis 14 días.
            </p>
          </div>
        </div>
      </div>

      {/* Plans Section */}
      <div className="container mx-auto px-4 py-16 max-w-7xl">
        {/* Billing Period Toggle */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <Label htmlFor="billing-toggle-precios" className={!isAnnual ? "font-semibold" : "text-muted-foreground"}>
            Pagar Mensual
          </Label>
          <Switch
            id="billing-toggle-precios"
            checked={isAnnual}
            onCheckedChange={setIsAnnual}
          />
          <Label htmlFor="billing-toggle-precios" className={isAnnual ? "font-semibold" : "text-muted-foreground"}>
            Pagar Anual
            <span className="ml-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
              20% descuento
            </span>
          </Label>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`relative ${
                plan.popular
                  ? "border-2 border-primary shadow-2xl scale-105"
                  : "border border-border"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    Más Popular
                  </div>
                </div>
              )}

              <CardHeader className="text-center pb-8 pt-8">
                <CardTitle className="text-2xl font-bold mb-2">{plan.name}</CardTitle>
                <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1 transition-all duration-300">
                  <span className="text-5xl font-bold">
                    {convertPrice(calculatePrice(parseInt(plan.price.replace("$", ""))))}
                  </span>
                  <span className="text-muted-foreground">/mes</span>
                </div>
                {isAnnual ? (
                  <div className="space-y-1 pt-3">
                    <p className="text-xs text-muted-foreground">
                      Facturado anualmente: {convertPrice(parseInt(plan.price.replace("$", "")))} x 12
                    </p>
                    <p className="text-xs text-primary font-semibold">
                      Ahorras {convertPrice(calculateAnnualSavings(parseInt(plan.price.replace("$", ""))))} USD al año
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground pt-3">
                    Máxima flexibilidad
                  </p>
                )}
              </CardHeader>

              <CardContent className="space-y-6">
                {filteredCategories.map((category) => (
                  <div key={category.key} className="animate-fade-in">
                    <h4 className="font-semibold text-sm text-primary mb-3">{category.title}</h4>
                    <ul className="space-y-2">
                      {plan.features[category.key as keyof typeof plan.features].map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          {feature.included ? (
                            <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <X className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          )}
                          <span className={feature.included ? "text-foreground" : "text-muted-foreground"}>
                            {feature.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <Button
                  onClick={() => navigate(`/auth?mode=signup&plan=${plan.name.toLowerCase()}&billing=${isAnnual ? 'annual' : 'monthly'}`)}
                  className="w-full mt-6"
                  size="lg"
                  variant={plan.popular ? "default" : "outline"}
                >
                  Comenzar ahora
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ROI Calculator */}
        <ROICalculator currency={selectedCurrency} />

        {/* Competitor Comparison */}
        <div id="comparativa" className="mt-20">
          <div className="text-center mb-8">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              ¿Por qué elegir{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Nexo AI
              </span>?
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Compara y descubre la diferencia
            </p>

            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
              <Badge 
                variant={selectedCategory === "all" ? "default" : "outline"}
                className="cursor-pointer px-4 py-2"
                onClick={() => setSelectedCategory("all")}
              >
                <Filter className="h-3 w-3 mr-2" />
                Todas las características
              </Badge>
              {categories.map((category) => (
                <Badge
                  key={category.key}
                  variant={selectedCategory === category.key ? "default" : "outline"}
                  className="cursor-pointer px-4 py-2"
                  onClick={() => setSelectedCategory(category.key)}
                >
                  {category.title}
                </Badge>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto animate-fade-in">
            <table className="w-full border-collapse bg-card rounded-xl overflow-hidden">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-4 text-left font-semibold">Característica</th>
                  <th className="p-4 text-center bg-primary/10">
                    <div className="font-bold text-primary">Nexo AI</div>
                    <div className="text-xs text-muted-foreground">Nuestra solución</div>
                  </th>
                  <th className="p-4 text-center">Calendly / Google</th>
                  <th className="p-4 text-center">Dentalink / AgendaPro</th>
                  <th className="p-4 text-center">ManyChat / Chatfuel</th>
                </tr>
              </thead>
              <tbody>
                {filteredComparison.map((row, index) => (
                  <tr 
                    key={index} 
                    className="border-b border-border hover:bg-primary/5 transition-all duration-200 hover:scale-[1.01] hover:shadow-sm group"
                  >
                    <td className="p-4 font-medium group-hover:text-primary transition-colors">{row.feature}</td>
                    <td className="p-4 text-center bg-primary/5">
                      {typeof row.nexo === "boolean" ? (
                        row.nexo ? (
                          <Check className="h-6 w-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-6 w-6 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        <span className="font-semibold text-primary">{row.nexo}</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.calendly === "boolean" ? (
                        row.calendly ? (
                          <Check className="h-6 w-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-6 w-6 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{row.calendly}</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.dentalink === "boolean" ? (
                        row.dentalink ? (
                          <Check className="h-6 w-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-6 w-6 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{row.dentalink}</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.manychat === "boolean" ? (
                        row.manychat ? (
                          <Check className="h-6 w-6 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-6 w-6 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        <span className="text-muted-foreground">{row.manychat}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Final CTA */}
        <div id="faq" className="mt-20 text-center">
          <Card className="inline-block border-2 border-primary/50 bg-gradient-to-br from-primary/5 to-accent/5">
            <CardContent className="p-12">
              <h3 className="text-3xl font-bold mb-4">
                ¿Listo para transformar tu negocio?
              </h3>
              <p className="text-lg text-muted-foreground mb-6 max-w-2xl">
                Únete a cientos de negocios que ya confían en Nexo AI para automatizar su operación
              </p>
              <Button
                onClick={() => navigate("/auth?mode=signup")}
                size="lg"
                className="text-lg px-12 py-6 h-auto"
              >
                Comenzar Prueba Gratis Ahora
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                ✨ Sin tarjeta de crédito • 14 días gratis • Cancela cuando quieras
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Precios;
