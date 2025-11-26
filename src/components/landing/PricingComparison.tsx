import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PricingComparisonProps {
  selectedCurrency?: string;
  convertPrice?: (price: number) => string;
}

const PricingComparison = ({ selectedCurrency = "USD", convertPrice }: PricingComparisonProps) => {
  const navigate = useNavigate();

  const defaultConvertPrice = (usdPrice: number) => {
    return `$${usdPrice}`;
  };

  const priceConverter = convertPrice || defaultConvertPrice;

  const features = [
    { category: "Conversaciones", items: [
      { name: "Respuestas automáticas 24/7", starter: true, reception: true, growth: true },
      { name: "Conversaciones mensuales", starter: "100", reception: "1,000", growth: "Ilimitadas" },
      { name: "WhatsApp Business", starter: true, reception: true, growth: true },
      { name: "Instagram DM", starter: false, reception: true, growth: true },
      { name: "Web Chat", starter: false, reception: true, growth: true },
    ]},
    { category: "Agenda", items: [
      { name: "Reservas automáticas", starter: true, reception: true, growth: true },
      { name: "Servicios configurables", starter: "3", reception: "10", growth: "Ilimitados" },
      { name: "Recursos/Profesionales", starter: "1", reception: "3", growth: "Ilimitados" },
      { name: "Recordatorios automáticos", starter: false, reception: true, growth: true },
      { name: "Confirmaciones SMS", starter: false, reception: false, growth: true },
    ]},
    { category: "Inteligencia Artificial", items: [
      { name: "Base de conocimiento", starter: "Básica", reception: "Avanzada", growth: "Premium" },
      { name: "Entrenamiento personalizado", starter: false, reception: true, growth: true },
      { name: "Análisis de sentimientos", starter: false, reception: false, growth: true },
      { name: "Predicción de intenciones", starter: false, reception: false, growth: true },
    ]},
    { category: "Informes y Análisis", items: [
      { name: "Dashboard básico", starter: true, reception: true, growth: true },
      { name: "Informes de rendimiento IA", starter: false, reception: true, growth: true },
      { name: "Análisis de ventas", starter: false, reception: true, growth: true },
      { name: "Mapa de calor de conversaciones", starter: false, reception: false, growth: true },
      { name: "Exportación de datos", starter: false, reception: false, growth: true },
    ]},
    { category: "Soporte", items: [
      { name: "Email", starter: true, reception: true, growth: true },
      { name: "Chat en vivo", starter: false, reception: true, growth: true },
      { name: "Llamada prioritaria", starter: false, reception: false, growth: true },
      { name: "Onboarding personalizado", starter: false, reception: false, growth: true },
    ]},
  ];

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "$29",
      period: "/mes",
      description: "Ideal para emprendedores",
      color: "border-muted",
      bgColor: "bg-muted/5"
    },
    {
      id: "reception",
      name: "Reception",
      price: "$79",
      period: "/mes",
      description: "El más popular",
      color: "border-primary",
      bgColor: "bg-primary/5",
      popular: true
    },
    {
      id: "growth",
      name: "Growth",
      price: "$199",
      period: "/mes",
      description: "Para negocios en expansión",
      color: "border-accent",
      bgColor: "bg-accent/5"
    }
  ];

  const renderValue = (value: boolean | string) => {
    if (typeof value === "boolean") {
      return value ? (
        <Check className="h-5 w-5 text-primary mx-auto" />
      ) : (
        <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />
      );
    }
    return <span className="text-sm font-medium text-foreground">{value}</span>;
  };

  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Compara{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              todos los planes
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Encuentra el plan perfecto para tu negocio
          </p>
        </div>

        <div className="max-w-7xl mx-auto">
          {/* Plan headers - Mobile tabs style */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {plans.map((plan) => (
              <Card key={plan.id} className={`${plan.color} ${plan.bgColor} border-2 relative overflow-hidden`}>
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Popular
                  </div>
                )}
                <CardHeader className="text-center pb-4 pt-6">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-xs">{plan.description}</CardDescription>
                  <div className="pt-4 transition-all duration-300">
                    <span className="text-4xl font-bold text-foreground">{priceConverter(parseInt(plan.price.replace("$", "")))}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="pb-6">
                  <Button 
                    className="w-full" 
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => navigate("/auth?mode=signup")}
                  >
                    Comenzar
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Features comparison table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <tbody>
                  {features.map((category, categoryIndex) => (
                    <>
                      <tr key={`category-${categoryIndex}`} className="bg-muted/50">
                        <td colSpan={4} className="px-6 py-4">
                          <h3 className="font-bold text-lg text-foreground">{category.category}</h3>
                        </td>
                      </tr>
                      {category.items.map((feature, featureIndex) => (
                        <tr 
                          key={`feature-${categoryIndex}-${featureIndex}`}
                          className="border-b border-border hover:bg-muted/20 transition-colors"
                        >
                          <td className="px-6 py-4 text-sm text-foreground font-medium min-w-[200px]">
                            {feature.name}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {renderValue(feature.starter)}
                          </td>
                          <td className="px-6 py-4 text-center bg-primary/5">
                            {renderValue(feature.reception)}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {renderValue(feature.growth)}
                          </td>
                        </tr>
                      ))}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Bottom CTA */}
          <div className="text-center mt-12 animate-fade-in">
            <p className="text-muted-foreground mb-4">
              ¿Necesitas un plan empresarial con funcionalidades personalizadas?
            </p>
            <Button variant="outline" size="lg">
              Contactar Ventas
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingComparison;
