import { useCountUp } from "@/hooks/use-count-up";

const PruebaSocial = () => {
  const citasAgendadas = useCountUp(10000, 2000);
  const negocios = useCountUp(50, 2000);
  const satisfaccion = useCountUp(98, 2000);
  const tiempoAhorrado = useCountUp(120, 2000);

  const stats = [
    {
      value: citasAgendadas,
      suffix: "+",
      label: "Citas Agendadas",
      description: "Miles de reservas automatizadas"
    },
    {
      value: negocios,
      suffix: "+",
      label: "Negocios",
      description: "Confían en Nexo AI"
    },
    {
      value: satisfaccion,
      suffix: "%",
      label: "Satisfacción",
      description: "Clientes recomiendan"
    },
    {
      value: tiempoAhorrado,
      suffix: "h",
      label: "Tiempo Ahorrado",
      description: "Por negocio al mes"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-primary/10 via-accent/5 to-primary/10 border-y border-primary/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {stats.map((stat, index) => (
            <div 
              key={index} 
              className="text-center animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="space-y-2">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-lg md:text-xl font-semibold text-foreground">
                  {stat.label}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PruebaSocial;
