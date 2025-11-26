import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, MessageSquare, Calendar, Sparkles, TestTube, Trophy, Instagram, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaWhatsapp, FaTelegram } from "react-icons/fa";
import { useOnboardingProgress } from "@/hooks/use-onboarding-progress";
import { supabase } from "@/integrations/supabase/client";
import confetti from "canvas-confetti";
import { TestChatModal } from "./TestChatModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface OnboardingWidgetProps {
  hasChannelConnected: boolean;
}

export const OnboardingWidget = ({ hasChannelConnected }: OnboardingWidgetProps) => {
  const navigate = useNavigate();
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [showTestModal, setShowTestModal] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [hasShownConfetti, setHasShownConfetti] = useState(false);
  const { steps, progress, completedCount, allComplete, loading } = useOnboardingProgress(organizacionId);

  useEffect(() => {
    const fetchOrg = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: perfil } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (perfil?.organizacion_id) {
        setOrganizacionId(perfil.organizacion_id);
      }
    };
    fetchOrg();
  }, []);

  useEffect(() => {
    if (allComplete && !hasShownConfetti) {
      // Epic confetti celebration
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#8b5cf6", "#ec4899", "#f59e0b"],
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#8b5cf6", "#ec4899", "#f59e0b"],
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };

      frame();
      setHasShownConfetti(true);
    }
  }, [allComplete, hasShownConfetti]);

  const handleStepClick = (stepId: number) => {
    switch (stepId) {
      case 1:
        navigate("/configuracion/canales");
        break;
      case 2:
        navigate("/agenda");
        break;
      case 3:
        navigate("/configuracion/ia");
        break;
      case 4:
        setShowTestModal(true);
        break;
      case 5:
        navigate("/dashboard");
        break;
    }
  };

  const handleExitAttempt = () => {
    if (!allComplete) {
      setShowExitDialog(true);
    }
  };

  const getStepIcon = (stepId: number) => {
    switch (stepId) {
      case 1:
        return MessageSquare;
      case 2:
        return Calendar;
      case 3:
        return Sparkles;
      case 4:
        return TestTube;
      case 5:
        return Trophy;
      default:
        return Circle;
    }
  };

  const getStepButton = (stepId: number, completed: boolean) => {
    if (completed) {
      return "Completado ✓";
    }

    switch (stepId) {
      case 1:
        return "Conectar WhatsApp";
      case 2:
        return "Ir a Agenda";
      case 3:
        return "Configurar Asistente";
      case 4:
        return "Enviar mensaje de prueba";
      case 5:
        return "Ir al Dashboard";
      default:
        return "Continuar";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <>
      <Card className="w-full bg-gradient-to-br from-primary/5 via-background to-primary/10 border-primary/20 shadow-xl">
        <CardHeader className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {allComplete ? "🎉 ¡Felicitaciones!" : "¡Configura tu Asistente IA!"}
            </h1>
            <p className="text-lg text-muted-foreground">
              {allComplete
                ? "Tu asistente está listo para vender 24/7 en piloto automático"
                : "En solo 5 pasos tendrás un empleado IA trabajando por ti"}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="space-y-3 bg-background/60 backdrop-blur-sm rounded-lg p-6 border border-primary/10">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-primary">
                {completedCount} de {steps.length} pasos completados
              </span>
              <span className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress value={progress} className="h-4" />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {steps.map((step) => {
            const StepIcon = getStepIcon(step.id);
            const isLast = step.id === 5;

            return (
              <div
                key={step.id}
                className={`relative p-6 rounded-xl border-2 transition-all duration-300 ${
                  step.completed
                    ? "bg-primary/5 border-primary/30 shadow-sm"
                    : step.current
                    ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary shadow-lg scale-[1.02]"
                    : "bg-card border-border opacity-60"
                }`}
              >
                <div className="flex items-start gap-6">
                  {/* Icon with status */}
                  <div className="flex-shrink-0 relative">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                        step.completed
                          ? "bg-primary text-primary-foreground"
                          : step.current
                          ? "bg-primary/20 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {step.completed ? (
                        <CheckCircle2 className="w-8 h-8" />
                      ) : (
                        <StepIcon className="w-8 h-8" />
                      )}
                    </div>
                    {!step.completed && !isLast && (
                      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-border" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div>
                      <h3 className="text-2xl font-bold mb-1 flex items-center gap-2">
                        {step.title}
                        {step.current && !step.completed && (
                          <span className="text-sm font-normal text-primary bg-primary/10 px-2 py-1 rounded">
                            Actual
                          </span>
                        )}
                      </h3>
                      <p className="text-muted-foreground">{step.description}</p>
                    </div>

                    {/* Channel icons for step 1 */}
                    {step.id === 1 && !step.completed && (
                      <div className="flex items-center gap-3 py-2">
                        <FaWhatsapp className="h-6 w-6 text-green-600" />
                        <Instagram className="h-6 w-6 text-pink-600" />
                        <Send className="h-6 w-6 text-blue-500" />
                        <FaTelegram className="h-6 w-6 text-blue-400" />
                      </div>
                    )}

                    {/* Action button */}
                    <Button
                      onClick={() => handleStepClick(step.id)}
                      disabled={step.completed}
                      size="lg"
                      variant={step.current && !step.completed ? "default" : step.completed ? "secondary" : "outline"}
                      className={`w-full sm:w-auto text-lg px-8 py-6 font-semibold ${
                        step.current && !step.completed ? "shadow-lg shadow-primary/25" : ""
                      } ${isLast && allComplete ? "bg-gradient-to-r from-primary to-primary/80" : ""}`}
                    >
                      {getStepButton(step.id, step.completed)}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Epic completion message */}
          {allComplete && (
            <div className="text-center space-y-4 py-8 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10 rounded-xl border-2 border-primary/30">
              <Trophy className="w-20 h-20 text-primary mx-auto animate-bounce" />
              <h2 className="text-3xl font-bold">¡Tu Asistente IA está LISTO!</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Ahora tienes un empleado que trabaja 24/7, responde en segundos, nunca se cansa y vende mientras duermes. 🚀
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test Chat Modal */}
      {organizacionId && (
        <TestChatModal
          open={showTestModal}
          onOpenChange={setShowTestModal}
          onTestComplete={() => {
            // Trigger a small confetti
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
            });
          }}
          organizacionId={organizacionId}
        />
      )}

      {/* Exit confirmation dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl">¡Ya casi! 🚀</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Termina en menos de 2 minutos y tu IA empezará a vender sola. ¿Seguro que quieres salir?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Salir de todos modos</AlertDialogCancel>
            <AlertDialogAction onClick={() => setShowExitDialog(false)}>
              Continuar configurando
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
