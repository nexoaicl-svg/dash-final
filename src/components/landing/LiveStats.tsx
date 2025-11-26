import { useCountUp } from "@/hooks/use-count-up";
import { Calendar, Users, Clock } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const LiveStats = () => {
  const { ref, isVisible } = useScrollReveal();
  const citasHoy = useCountUp(isVisible ? 127 : 0, 2000, isVisible);
  const clientesActivos = useCountUp(isVisible ? 342 : 0, 2000, isVisible);
  const horasAhorradas = useCountUp(isVisible ? 1840 : 0, 2000, isVisible);

  const stats = [
    {
      icon: Calendar,
      value: citasHoy,
      label: "Citas Agendadas Hoy",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      description: "En las últimas 24 horas"
    },
    {
      icon: Users,
      value: clientesActivos,
      label: "Clientes Activos",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      description: "Usando Nexo AI ahora"
    },
    {
      icon: Clock,
      value: horasAhorradas,
      label: "Horas Ahorradas",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      description: "Este mes en total"
    }
  ];

  return (
    <section 
      ref={ref}
      className={`py-20 bg-gradient-to-br from-background via-muted/30 to-background transition-all duration-1000 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-semibold mb-4">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
            En Vivo
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Estadísticas en Tiempo Real
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Miles de negocios confiando en Nexo AI cada día
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="relative p-8 bg-card rounded-2xl border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`inline-flex p-4 rounded-xl ${stat.bgColor} mb-4`}>
                  <Icon className={`h-8 w-8 ${stat.color}`} />
                </div>
                
                <div className="text-5xl font-bold mb-2 bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">
                  {stat.value.toLocaleString()}
                </div>
                
                <div className="text-lg font-semibold text-foreground mb-2">
                  {stat.label}
                </div>
                
                <p className="text-sm text-muted-foreground">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LiveStats;
