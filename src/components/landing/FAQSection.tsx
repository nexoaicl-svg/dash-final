import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQSection = () => {
  const faqs = [
    {
      question: "¿Necesito pagarle a WhatsApp?",
      answer: "No, usamos la API Cloud directa de Meta que incluye 1.000 conversaciones gratis al mes. Solo pagas si superas ese límite, y el costo adicional es mínimo."
    },
    {
      question: "¿La IA se puede equivocar?",
      answer: "Nuestra IA usa tus datos para responder. Si no sabe algo o detecta una situación compleja, automáticamente le pedirá al cliente que espere a que un humano de tu equipo lo atienda."
    },
    {
      question: "¿Puedo cancelar cuando quiera?",
      answer: "Sí, no hay contratos forzosos ni compromisos a largo plazo. Puedes cancelar tu suscripción en cualquier momento desde tu panel de control."
    },
    {
      question: "¿Cómo funciona la prueba gratuita?",
      answer: "Todos los planes incluyen 14 días de prueba gratis. No se requiere tarjeta de crédito para comenzar. Puedes probar todas las funcionalidades sin compromiso."
    },
    {
      question: "¿Qué pasa con mis datos si cancelo?",
      answer: "Tus datos permanecen seguros y accesibles durante 30 días después de la cancelación. Puedes exportarlos en cualquier momento o reactivar tu cuenta si cambias de opinión."
    }
  ];

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Preguntas Frecuentes</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Resolvemos tus dudas más comunes
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
