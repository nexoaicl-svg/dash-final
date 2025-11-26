import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

const TestimonialsCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      name: "Dr. María González",
      role: "Dentista",
      business: "Clínica Dental Sonrisa",
      image: "👨‍⚕️",
      rating: 5,
      testimonial: "Antes perdíamos el 40% de las consultas por no contestar a tiempo. Ahora Nexo AI agenda automáticamente y llenamos toda nuestra capacidad. Recuperamos la inversión en 2 semanas.",
      metrics: "+85% conversiones • 120h ahorradas/mes"
    },
    {
      name: "Carlos Ramírez",
      role: "Propietario",
      business: "Barbería Premium Style",
      image: "💈",
      rating: 5,
      testimonial: "La IA responde exactamente como yo lo haría. Mis clientes ni notan la diferencia y puedo dedicarme 100% a cortar cabello sin interrupciones. Las reservas nocturnas aumentaron un 300%.",
      metrics: "+300% reservas nocturnas • 5 barberos gestionados"
    },
    {
      name: "Laura Mendoza",
      role: "Gerente",
      business: "Complejo Deportivo Los Andes",
      image: "⚽",
      rating: 5,
      testimonial: "Gestionar 8 canchas era un caos. Nexo AI automatizó todo: reservas, confirmaciones, y hasta cobros de señas. Redujimos no-shows un 70% con los recordatorios automáticos.",
      metrics: "-70% no-shows • 8 canchas optimizadas"
    },
    {
      name: "Roberto Silva",
      role: "Director",
      business: "Hotel & Spa Montaña Azul",
      image: "🏨",
      rating: 5,
      testimonial: "Tenemos huéspedes internacionales y la IA responde en múltiples idiomas. Las reservas de spa aumentaron 150% porque ahora respondemos 24/7, incluso cuando nuestro staff duerme.",
      metrics: "+150% reservas spa • Soporte multiidioma"
    }
  ];

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Casos de{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              éxito reales
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Negocios que transformaron su operación con Nexo AI
          </p>
        </div>

        <div className="max-w-5xl mx-auto relative">
          {/* Main testimonial card */}
          <Card className="border-2 border-primary/20 shadow-2xl">
            <CardContent className="p-8 md:p-12">
              <div className="grid md:grid-cols-[120px,1fr] gap-8 items-start">
                {/* Avatar and business info */}
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="text-7xl">{currentTestimonial.image}</div>
                  <div className="flex gap-1">
                    {Array.from({ length: currentTestimonial.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>

                {/* Testimonial content */}
                <div className="space-y-6">
                  <div className="relative">
                    <span className="text-6xl text-primary/20 absolute -top-4 -left-2">"</span>
                    <p className="text-lg md:text-xl text-foreground leading-relaxed relative z-10 pl-6">
                      {currentTestimonial.testimonial}
                    </p>
                  </div>

                  {/* Metrics badge */}
                  <div className="inline-block bg-primary/10 border border-primary/20 rounded-lg px-4 py-2">
                    <p className="text-sm font-semibold text-primary">
                      {currentTestimonial.metrics}
                    </p>
                  </div>

                  {/* Author info */}
                  <div className="pt-4">
                    <p className="font-bold text-lg text-foreground">{currentTestimonial.name}</p>
                    <p className="text-muted-foreground">{currentTestimonial.role}</p>
                    <p className="text-sm text-primary font-medium">{currentTestimonial.business}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Navigation buttons */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={prevTestimonial}
              className="h-12 w-12 rounded-full border-2 hover:border-primary"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Dots indicator */}
            <div className="flex gap-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-8 bg-primary"
                      : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={nextTestimonial}
              className="h-12 w-12 rounded-full border-2 hover:border-primary"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsCarousel;
