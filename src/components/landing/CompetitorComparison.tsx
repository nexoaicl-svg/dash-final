import { Check, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const CompetitorComparison = () => {
  const { ref, isVisible } = useScrollReveal();

  const competitors = [
    { name: "Nexo AI", isUs: true },
    { name: "Calendly / Google Calendar", isUs: false },
    { name: "Dentalink / AgendaPro", isUs: false },
    { name: "ManyChat / Chatfuel", isUs: false }
  ];

  const features = [
    {
      category: "Funcionalidades",
      items: [
        { name: "Respuestas con IA contextual", nexo: true, calendly: false, tradicional: false, chatbot: true },
        { name: "Agenda automática 24/7", nexo: true, calendly: true, tradicional: false, chatbot: false },
        { name: "Integración WhatsApp nativa", nexo: true, calendly: false, tradicional: false, chatbot: true },
        { name: "Aprende de tu negocio", nexo: true, calendly: false, tradicional: false, chatbot: false },
        { name: "Multicanal (WhatsApp, IG, Web)", nexo: true, calendly: false, tradicional: false, chatbot: true }
      ]
    },
    {
      category: "Precio y Valor",
      items: [
        { name: "Desde $29/mes", nexo: true, calendly: false, tradicional: false, chatbot: true },
        { name: "Sin costo de personal", nexo: true, calendly: true, tradicional: false, chatbot: true },
        { name: "Prueba gratis 14 días", nexo: true, calendly: true, tradicional: false, chatbot: false },
        { name: "Sin contratos largos", nexo: true, calendly: true, tradicional: false, chatbot: true }
      ]
    },
    {
      category: "Soporte",
      items: [
        { name: "Configuración en 5 minutos", nexo: true, calendly: true, tradicional: false, chatbot: false },
        { name: "Soporte en español 24/7", nexo: true, calendly: false, tradicional: true, chatbot: false },
        { name: "Actualizaciones automáticas", nexo: true, calendly: true, tradicional: false, chatbot: true },
        { name: "Personalización total", nexo: true, calendly: false, tradicional: true, chatbot: false }
      ]
    }
  ];

  const getFeatureValue = (feature: any, competitor: string) => {
    switch(competitor) {
      case "Nexo AI": return feature.nexo;
      case "Calendly / Google Calendar": return feature.calendly;
      case "Dentalink / AgendaPro": return feature.tradicional;
      case "ManyChat / Chatfuel": return feature.chatbot;
      default: return false;
    }
  };

  return (
    <section 
      ref={ref}
      className={`py-20 bg-background transition-all duration-1000 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            ¿Por qué elegir{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Nexo AI
            </span>?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Compara y descubre por qué somos la mejor opción
          </p>
        </div>

        <div className="max-w-7xl mx-auto overflow-x-auto">
          <div className="min-w-[800px]">
            {/* Header */}
            <div className="grid grid-cols-5 gap-4 mb-4">
              <div className="col-span-1"></div>
              {competitors.map((competitor, index) => (
                <div 
                  key={index}
                  className={`text-center p-4 rounded-t-xl ${
                    competitor.isUs 
                      ? "bg-gradient-to-br from-primary to-accent text-primary-foreground" 
                      : "bg-muted"
                  }`}
                >
                  <h3 className={`font-bold text-lg ${competitor.isUs ? "" : "text-foreground"}`}>
                    {competitor.name}
                  </h3>
                  {competitor.isUs && (
                    <p className="text-xs mt-1">Nuestra solución</p>
                  )}
                </div>
              ))}
            </div>

            {/* Features by category */}
            {features.map((category, catIndex) => (
              <div key={catIndex} className="mb-6">
                <div className="bg-muted/50 p-3 rounded-lg mb-2">
                  <h4 className="font-semibold text-foreground">{category.category}</h4>
                </div>
                
                {category.items.map((feature, featureIndex) => (
                  <div 
                    key={featureIndex}
                    className="grid grid-cols-5 gap-4 py-3 border-b border-border hover:bg-muted/30 transition-colors"
                  >
                    <div className="col-span-1 flex items-center">
                      <span className="text-sm text-foreground">{feature.name}</span>
                    </div>
                    {competitors.map((competitor, compIndex) => (
                      <div 
                        key={compIndex}
                        className="flex items-center justify-center"
                      >
                        {getFeatureValue(feature, competitor.name) ? (
                          <div className={`${
                            competitor.isUs 
                              ? "bg-primary/20 text-primary" 
                              : "bg-muted text-muted-foreground"
                          } p-2 rounded-full`}>
                            <Check className="h-5 w-5" />
                          </div>
                        ) : (
                          <div className="bg-muted text-muted-foreground p-2 rounded-full">
                            <X className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <Card className="inline-block border-2 border-primary/50">
            <CardContent className="p-6">
              <p className="text-lg font-semibold mb-2">
                ¿Listo para probar la mejor solución?
              </p>
              <p className="text-sm text-muted-foreground">
                Únete a los negocios que ya confían en Nexo AI
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default CompetitorComparison;
