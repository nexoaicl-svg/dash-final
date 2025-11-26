import { Clock, Calendar, Zap, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useParallax } from "@/hooks/use-parallax";

const ProblemasSoluciones = () => {
  const features = [
    {
      icon: Clock,
      title: "Respuesta Inmediata",
      description: "No pierdas clientes por tardar en contestar. La IA responde al instante, 24/7.",
      gradient: "from-blue-500 to-cyan-500"
    },
    {
      icon: Calendar,
      title: "Agenda 24/7",
      description: "Llena tus huecos vacíos automáticamente mientras duermes o atiendes a otros clientes.",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: Zap,
      title: "Cero Configuración",
      description: "Listo para usar en 5 minutos. Sin complicaciones técnicas ni curva de aprendizaje.",
      gradient: "from-orange-500 to-yellow-500"
    },
    {
      icon: TrendingUp,
      title: "Más Conversiones",
      description: "Convierte cada consulta en una venta. Nunca más pierdas oportunidades de negocio.",
      gradient: "from-green-500 to-emerald-500"
    }
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Tu negocio siempre{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              abierto y activo
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Automatiza las tareas repetitivas y enfócate en hacer crecer tu negocio
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-2 hover:border-primary/50 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="pt-8 pb-8 px-6">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} mb-6 group-hover:scale-110 transition-transform duration-500`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProblemasSoluciones;
