import { MessageCircle, Instagram, Mail, Calendar, Smartphone, Globe } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const Integrations = () => {
  const { ref, isVisible } = useScrollReveal();

  const integrations = [
    {
      name: "WhatsApp Business API",
      icon: MessageCircle,
      description: "Comunicación directa con clientes",
      color: "text-green-500"
    },
    {
      name: "Instagram",
      icon: Instagram,
      description: "Respuestas automáticas en DMs",
      color: "text-pink-500"
    },
    {
      name: "Email",
      icon: Mail,
      description: "Confirmaciones por correo",
      color: "text-blue-500"
    },
    {
      name: "Google Calendar",
      icon: Calendar,
      description: "Sincronización de agenda",
      color: "text-red-500"
    },
    {
      name: "SMS",
      icon: Smartphone,
      description: "Recordatorios por mensaje",
      color: "text-purple-500"
    },
    {
      name: "Web Widget",
      icon: Globe,
      description: "Chat en tu sitio web",
      color: "text-cyan-500"
    }
  ];

  return (
    <section 
      ref={ref}
      className={`py-20 bg-muted/30 transition-all duration-1000 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Integraciones Poderosas
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Conecta Nexo AI con las herramientas que ya usas
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 max-w-6xl mx-auto">
          {integrations.map((integration, index) => {
            const Icon = integration.icon;
            return (
              <div
                key={index}
                className="flex flex-col items-center justify-center p-6 bg-card rounded-lg border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <Icon className={`h-12 w-12 mb-3 ${integration.color}`} />
                <h3 className="font-semibold text-sm text-center mb-1">
                  {integration.name}
                </h3>
                <p className="text-xs text-muted-foreground text-center">
                  {integration.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Integrations;
