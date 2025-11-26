import { Button } from "@/components/ui/button";
import { MessageSquareOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const EmptyStateConversaciones = () => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center h-full bg-background/50">
      <div className="text-center space-y-6 max-w-md px-6">
        {/* Ilustración */}
        <div className="flex justify-center">
          <div className="h-32 w-32 rounded-full bg-muted flex items-center justify-center">
            <MessageSquareOff className="h-16 w-16 text-muted-foreground" />
          </div>
        </div>

        {/* Título y Subtítulo */}
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Tu bandeja de entrada está vacía
          </h2>
          <p className="text-muted-foreground">
            Conecta tu WhatsApp para empezar a recibir mensajes de tus clientes
          </p>
        </div>

        {/* Botón de Acción */}
        <Button
          onClick={() => navigate("/configuracion")}
          size="lg"
          className="shadow-md"
        >
          Conectar Canal
        </Button>
      </div>
    </div>
  );
};
