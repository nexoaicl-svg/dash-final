import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, ArrowRight, Check } from "lucide-react";

interface PaywallProps {
  planName: string;
  planPrice: number;
  periodEnd: string;
}

export const Paywall = ({ planName, planPrice, periodEnd }: PaywallProps) => {
      const handlePayment = () => {
        // Redirect to payment success page for testing
        // In production, this would redirect to actual payment gateway
        window.location.href = `/payment-success?plan=${encodeURIComponent(planName)}`;
      };

  const features = [
    "Agente IA activo 24/7",
    "Gestión automática de reservas",
    "Chat con clientes en tiempo real",
    "Análisis y reportes detallados",
    "Soporte técnico prioritario"
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl border-2 border-primary/20 shadow-2xl">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-destructive/10">
              <Lock className="h-12 w-12 text-destructive" />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold">
              Tu periodo de prueba ha finalizado
            </CardTitle>
            <CardDescription className="text-lg">
              Para continuar usando los agentes IA y todas las funciones, elige un plan
            </CardDescription>
          </div>
          {periodEnd && (
            <Badge variant="outline" className="text-sm">
              Periodo de prueba finalizó: {new Date(periodEnd).toLocaleDateString('es-ES')}
            </Badge>
          )}
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Plan Summary */}
          <div className="bg-muted/50 rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">{planName}</h3>
                <p className="text-muted-foreground">Plan recomendado para tu negocio</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-primary">${planPrice}</div>
                <div className="text-sm text-muted-foreground">por mes</div>
              </div>
            </div>
            
            {/* Features */}
            <div className="space-y-2 pt-4 border-t">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Button */}
          <Button 
            onClick={handlePayment}
            size="lg"
            className="w-full text-lg h-14 gap-2"
          >
            Pagar y Reactivar mi Cuenta
            <ArrowRight className="h-5 w-5" />
          </Button>

          {/* Additional Info */}
          <div className="text-center text-sm text-muted-foreground space-y-1">
            <p>✓ Cancela cuando quieras</p>
            <p>✓ Soporte técnico incluido</p>
            <p>✓ Activación inmediata</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
