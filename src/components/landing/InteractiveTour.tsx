import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, ArrowRight, ArrowLeft, Play } from "lucide-react";

interface TourStep {
  title: string;
  description: string;
  position: { top?: string; bottom?: string; left?: string; right?: string };
  highlightArea?: string;
}

const InteractiveTour = () => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasSeenTour, setHasSeenTour] = useState(false);

  const steps: TourStep[] = [
    {
      title: "Bienvenido a Nexo AI",
      description: "¡Hola! Te guiaré a través de las funcionalidades principales de nuestra plataforma. Comencemos el recorrido.",
      position: { top: "50%", left: "50%", right: "auto", bottom: "auto" }
    },
    {
      title: "Respuestas Automáticas 24/7",
      description: "Tu IA responde automáticamente a todas las consultas en WhatsApp, Instagram y más, sin importar la hora.",
      position: { top: "30%", left: "20%" }
    },
    {
      title: "Agenda Inteligente",
      description: "El sistema agenda citas automáticamente según tu disponibilidad, enviando confirmaciones y recordatorios.",
      position: { top: "40%", right: "20%" }
    },
    {
      title: "Aprende de tu Negocio",
      description: "La IA se entrena con tu información: servicios, precios, políticas y responde como tú lo harías.",
      position: { bottom: "30%", left: "20%" }
    },
    {
      title: "Análisis en Tiempo Real",
      description: "Visualiza estadísticas de conversaciones, citas agendadas y rendimiento de tu IA en tiempo real.",
      position: { bottom: "30%", right: "20%" }
    },
    {
      title: "¡Listo para comenzar!",
      description: "Ahora conoces las funcionalidades principales. ¿Listo para probar Nexo AI gratis?",
      position: { top: "50%", left: "50%", right: "auto", bottom: "auto" }
    }
  ];

  useEffect(() => {
    // Check if user has seen tour
    const tourSeen = sessionStorage.getItem("tour-completed");
    if (!tourSeen) {
      // Show tour after 3 seconds on first visit
      const timer = setTimeout(() => {
        setIsActive(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
    setHasSeenTour(true);
  }, []);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setIsActive(false);
    sessionStorage.setItem("tour-completed", "true");
    setHasSeenTour(true);
    setCurrentStep(0);
  };

  const handleSkip = () => {
    handleComplete();
  };

  const restartTour = () => {
    setCurrentStep(0);
    setIsActive(true);
  };

  const currentTourStep = steps[currentStep];
  
  // Calculate position style
  const getPositionStyle = () => {
    const pos = currentTourStep.position;
    const style: React.CSSProperties = {
      position: "fixed",
      zIndex: 100
    };

    if (pos.top === "50%" && pos.left === "50%") {
      // Center position
      style.top = "50%";
      style.left = "50%";
      style.transform = "translate(-50%, -50%)";
    } else {
      if (pos.top) style.top = pos.top;
      if (pos.bottom) style.bottom = pos.bottom;
      if (pos.left) style.left = pos.left;
      if (pos.right) style.right = pos.right;
    }

    return style;
  };

  if (!isActive && !hasSeenTour) return null;

  return (
    <>
      {/* Restart tour button (when not active) */}
      {!isActive && hasSeenTour && (
        <Button
          onClick={restartTour}
          className="fixed bottom-24 right-6 z-50 shadow-lg"
          size="sm"
        >
          <Play className="h-4 w-4 mr-2" />
          Ver Tour
        </Button>
      )}

      {/* Tour overlay */}
      {isActive && (
        <>
          {/* Dark overlay */}
          <div 
            className="fixed inset-0 bg-black/60 z-[90] animate-fade-in"
            onClick={handleSkip}
          />

          {/* Tour tooltip */}
          <Card 
            className="w-96 p-6 animate-scale-in shadow-2xl border-2 border-primary"
            style={getPositionStyle()}
          >
            {/* Close button */}
            <Button
              onClick={handleSkip}
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>

            {/* Step indicator */}
            <div className="flex gap-1 mb-4">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    index === currentStep
                      ? "bg-primary"
                      : index < currentStep
                      ? "bg-primary/50"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>

            {/* Content */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {currentTourStep.title}
                </h3>
                <p className="text-muted-foreground">
                  {currentTourStep.description}
                </p>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between pt-4">
                <Button
                  onClick={handlePrev}
                  variant="outline"
                  size="sm"
                  disabled={currentStep === 0}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Anterior
                </Button>

                <span className="text-sm text-muted-foreground">
                  {currentStep + 1} / {steps.length}
                </span>

                {currentStep < steps.length - 1 ? (
                  <Button onClick={handleNext} size="sm">
                    Siguiente
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button onClick={handleComplete} size="sm">
                    Finalizar
                  </Button>
                )}
              </div>

              {/* Skip button */}
              {currentStep < steps.length - 1 && (
                <div className="text-center pt-2">
                  <Button
                    onClick={handleSkip}
                    variant="link"
                    size="sm"
                    className="text-xs text-muted-foreground"
                  >
                    Saltar tour
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </>
      )}
    </>
  );
};

export default InteractiveTour;
