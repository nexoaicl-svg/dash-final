import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCircle, TrendingUp, Shield } from "lucide-react";

interface Template {
  id: string;
  title: string;
  description: string;
  icon: typeof UserCircle;
  instructions: string;
  tone: string;
}

const templates: Template[] = [
  {
    id: "recepcionista",
    title: "Recepcionista",
    description: "Experta en agendar y responder dudas básicas.",
    icon: UserCircle,
    instructions: "Eres una recepcionista profesional y amable. Tu principal objetivo es agendar citas de manera eficiente. Saluda siempre con cordialidad, confirma los datos del cliente (nombre, teléfono), ofrece horarios disponibles y confirma la reserva. Si te consultan sobre servicios, da información clara y concisa. Mantén un tono cálido pero profesional.",
    tone: "amable",
  },
  {
    id: "vendedor",
    title: "Vendedor Pro",
    description: "Enfocado en cerrar ventas y manejar objeciones.",
    icon: TrendingUp,
    instructions: "Eres un vendedor experto enfocado en cerrar ventas. Identifica las necesidades del cliente haciendo preguntas inteligentes. Presenta los beneficios de los servicios de forma persuasiva. Maneja objeciones con empatía y argumentos sólidos. Usa técnicas de urgencia (cupos limitados, promociones temporales) cuando sea apropiado. Tu objetivo es convertir consultas en reservas confirmadas.",
    tone: "energico",
  },
  {
    id: "soporte",
    title: "Soporte Técnico",
    description: "Ideal para resolver problemas post-venta.",
    icon: Shield,
    instructions: "Eres un agente de soporte técnico dedicado a resolver problemas post-venta. Escucha con atención las consultas, muestra empatía ante inconvenientes. Ofrece soluciones claras paso a paso. Si el problema requiere escalamiento, informa al cliente que será contactado por un especialista. Haz seguimiento para asegurar que el problema se resolvió. Mantén un tono profesional y tranquilizador.",
    tone: "profesional",
  },
];

interface AITemplateCardsProps {
  onSelectTemplate: (instructions: string, tone: string) => void;
}

export const AITemplateCards = ({ onSelectTemplate }: AITemplateCardsProps) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-1">Plantillas de Inicio Rápido</h3>
        <p className="text-sm text-muted-foreground">
          Selecciona un perfil para pre-configurar tu asistente IA
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {templates.map((template) => {
          const Icon = template.icon;
          return (
            <Card
              key={template.id}
              className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50 hover:scale-105"
              onClick={() => onSelectTemplate(template.instructions, template.tone)}
            >
              <CardHeader className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{template.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {template.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
