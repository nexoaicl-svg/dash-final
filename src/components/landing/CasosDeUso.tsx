import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Stethoscope, Scissors, Trophy, Building } from "lucide-react";
import dentistWhatsAppImage from "@/assets/dentist-whatsapp-chat.jpg";

const CasosDeUso = () => {
  const [activeTab, setActiveTab] = useState("dentistas");

  const useCases = [
    {
      id: "dentistas",
      title: "Dentistas",
      icon: Stethoscope,
      description: "Gestiona consultas odontológicas con recordatorios automáticos",
      features: [
        "Agenda citas por tratamiento",
        "Recordatorios de limpieza semestral",
        "Confirmación automática de citas",
        "Gestión de urgencias 24/7"
      ],
      emoji: "🦷"
    },
    {
      id: "barberias",
      title: "Barberías",
      icon: Scissors,
      description: "Optimiza turnos de corte y estilismo con tu equipo",
      features: [
        "Asignación inteligente de barberos",
        "Gestión de servicios por tiempo",
        "Confirmación vía WhatsApp",
        "Promociones en horarios bajos"
      ],
      emoji: "✂️"
    },
    {
      id: "canchas",
      title: "Canchas Deportivas",
      icon: Trophy,
      description: "Reserva espacios deportivos sin complicaciones",
      features: [
        "Reserva por hora y cancha",
        "Pagos y señas automáticos",
        "Gestión de torneos",
        "Bloqueos por mantenimiento"
      ],
      emoji: "⚽"
    },
    {
      id: "hoteles",
      title: "Hoteles & Spa",
      icon: Building,
      description: "Administra reservas de habitaciones y servicios premium",
      features: [
        "Check-in/out automático",
        "Reserva de servicios adicionales",
        "Atención multilingüe",
        "Gestión de disponibilidad"
      ],
      emoji: "🏨"
    }
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Adaptado a{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              tu industria
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Nexo AI se configura automáticamente según tu tipo de negocio
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-6xl mx-auto">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full h-auto gap-2 bg-transparent">
            {useCases.map((useCase) => {
              const Icon = useCase.icon;
              return (
                <TabsTrigger 
                  key={useCase.id} 
                  value={useCase.id}
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground h-20 flex flex-col gap-2 border-2 data-[state=active]:border-primary"
                >
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{useCase.title}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {useCases.map((useCase) => (
            <TabsContent key={useCase.id} value={useCase.id} className="mt-8">
              <Card className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="p-8 md:p-12">
                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    {/* Content */}
                    <div className="space-y-6 animate-fade-in">
                      <div className="text-6xl mb-4">{useCase.emoji}</div>
                      <h3 className="text-3xl font-bold">{useCase.title}</h3>
                      <p className="text-lg text-muted-foreground leading-relaxed">
                        {useCase.description}
                      </p>
                      
                      <ul className="space-y-3">
                        {useCase.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-3">
                            <span className="text-primary text-xl flex-shrink-0">✓</span>
                            <span className="text-foreground">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Visual representation */}
                    <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
                      <div className="relative">
                        <div className="absolute -inset-2 bg-gradient-to-r from-primary to-accent rounded-2xl blur-xl opacity-20" />
                        <div className="relative bg-gradient-to-br from-muted to-background rounded-2xl overflow-hidden border-2 border-primary/20 aspect-video">
                          {useCase.id === "dentistas" ? (
                            <img 
                              src={dentistWhatsAppImage} 
                              alt="WhatsApp conversation with dental clinic AI assistant"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center p-8">
                              <div className="text-center space-y-4">
                                <div className="text-8xl">{useCase.emoji}</div>
                                <p className="text-xl font-semibold">{useCase.title}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default CasosDeUso;
