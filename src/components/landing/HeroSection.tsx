import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const HeroSection = () => {
  const navigate = useNavigate();
  const [showVideoModal, setShowVideoModal] = useState(false);

  return (
    <>
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-background">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]" />
        
        <div className="container mx-auto px-6 py-24 relative z-10">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            {/* Main heading */}
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-tight">
              Tu asistente con IA que{" "}
              <span className="text-primary">
                vende mientras duermes
              </span>
            </h1>
            
            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              Agenda citas, responde dudas y recupera clientes por WhatsApp automáticamente
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button 
                size="lg" 
                onClick={() => navigate("/auth?mode=signup")} 
                className="text-base h-12 px-8 rounded-xl shadow-cal hover:shadow-cal-md"
              >
                Prueba Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                onClick={() => setShowVideoModal(true)}
                className="text-base h-12 px-8 rounded-xl"
              >
                <Play className="mr-2 h-4 w-4" />
                Ver Demo
              </Button>
            </div>

            <p className="text-sm text-muted-foreground pt-2">
              14 días gratis • Sin tarjeta de crédito
            </p>

            {/* Dashboard preview - Cal.com style */}
            <div className="mt-16 pt-8">
              <div className="relative mx-auto max-w-5xl">
                <div className="absolute -inset-4 bg-primary/5 rounded-2xl blur-2xl" />
                <div className="relative bg-card border border-border rounded-2xl shadow-cal overflow-hidden">
                  <div className="aspect-[16/9] bg-gradient-to-br from-muted/50 to-background p-12 flex items-center justify-center">
                    <div className="text-center space-y-3">
                      <div className="text-5xl">📅</div>
                      <p className="text-lg font-medium">Dashboard Preview</p>
                      <p className="text-sm text-muted-foreground">Gestión inteligente de tu agenda</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      <Dialog open={showVideoModal} onOpenChange={setShowVideoModal}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Demo en Vivo de Nexo AI</DialogTitle>
            <DialogDescription>
              Descubre cómo Nexo AI puede transformar tu negocio
            </DialogDescription>
          </DialogHeader>
          <div className="aspect-video bg-muted rounded-xl flex items-center justify-center">
            <div className="text-center space-y-4">
              <Play className="h-16 w-16 mx-auto text-primary" />
              <p className="text-muted-foreground">Video demo próximamente</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HeroSection;
