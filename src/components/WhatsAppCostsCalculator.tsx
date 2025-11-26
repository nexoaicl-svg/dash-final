import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info, DollarSign, HelpCircle } from "lucide-react";

const WhatsAppCostsCalculator = () => {
  const [marketingConversations, setMarketingConversations] = useState<number>(0);
  const [serviceConversations, setServiceConversations] = useState<number>(0);
  const [country, setCountry] = useState<string>("chile");

  // Tarifas aproximadas de Meta por país (USD por conversación)
  const rates: Record<string, { marketing: number; service: number }> = {
    chile: { marketing: 0.068, service: 0.034 },
    mexico: { marketing: 0.053, service: 0.027 },
    colombia: { marketing: 0.018, service: 0.009 },
    españa: { marketing: 0.092, service: 0.046 },
    usa: { marketing: 0.171, service: 0.086 },
  };

  const selectedRate = rates[country];
  
  // Calcular costo total
  const freeServiceConversations = 1000;
  const billableServiceConversations = Math.max(0, serviceConversations - freeServiceConversations);
  
  const marketingCost = marketingConversations * selectedRate.marketing;
  const serviceCost = billableServiceConversations * selectedRate.service;
  const totalCost = marketingCost + serviceCost;

  return (
    <TooltipProvider>
      <div className="space-y-6">
      {/* Tarjeta Informativa */}
      <Card className="bg-muted/30 border-primary/20">
        <CardHeader>
          <div className="flex items-start gap-2">
            <Info className="h-5 w-5 text-primary mt-0.5" />
            <div>
              <CardTitle className="text-xl">¿Necesito verificar mi negocio en Facebook?</CardTitle>
              <CardDescription className="mt-2">
                Límites según el estado de verificación de tu Business Manager
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Estado</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Límite diario</th>
                  <th className="text-left py-3 px-4 font-semibold text-foreground">Recomendación</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border/50">
                  <td className="py-3 px-4">
                    <span className="font-medium text-foreground">Sin Verificar</span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">250 conversaciones/día</td>
                  <td className="py-3 px-4 text-muted-foreground">Ideal para empezar</td>
                </tr>
                <tr>
                  <td className="py-3 px-4">
                    <span className="font-medium text-foreground">Verificado</span>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">1,000 - 10,000 o ilimitadas</td>
                  <td className="py-3 px-4 text-muted-foreground">Para negocios escalables</td>
                </tr>
              </tbody>
            </table>
          </div>

          <Alert className="mt-4 bg-green-500/10 border-green-500/30">
            <Info className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-sm text-foreground">
              <strong>Nota importante:</strong> Las primeras 1,000 conversaciones de servicio al mes son <strong>GRATIS</strong> por Meta.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Calculadora de Costos */}
      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">Estima tu factura de WhatsApp</CardTitle>
          </div>
          <CardDescription>
            Calcula el costo aproximado según tu uso mensual
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="marketing">
                  Conversaciones de Marketing <span className="text-muted-foreground text-xs">(Tú inicias)</span>
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Conversaciones de Marketing</p>
                    <p className="text-sm mb-2">Son mensajes que TÚ envías primero al cliente para promocionar tu negocio.</p>
                    <p className="text-sm font-medium">Ejemplos:</p>
                    <ul className="text-sm list-disc list-inside space-y-1">
                      <li>Promociones y ofertas especiales</li>
                      <li>Recordatorios de carrito abandonado</li>
                      <li>Anuncios de nuevos productos</li>
                      <li>Campañas de temporada</li>
                    </ul>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="marketing"
                type="number"
                value={marketingConversations || ""}
                onChange={(e) => setMarketingConversations(Number(e.target.value) || 0)}
                min={0}
                placeholder="0"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="service">
                  Conversaciones de Servicio <span className="text-muted-foreground text-xs">(Cliente inicia)</span>
                </Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="font-semibold mb-1">Conversaciones de Servicio</p>
                    <p className="text-sm mb-2">Son mensajes que el CLIENTE envía primero y tú respondes dentro de 24 horas.</p>
                    <p className="text-sm font-medium">Ejemplos:</p>
                    <ul className="text-sm list-disc list-inside space-y-1">
                      <li>Consultas sobre productos o servicios</li>
                      <li>Solicitudes de soporte técnico</li>
                      <li>Preguntas sobre pedidos</li>
                      <li>Seguimiento de entregas</li>
                    </ul>
                    <p className="text-sm text-green-600 dark:text-green-400 mt-2">¡Las primeras 1,000 al mes son GRATIS!</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="service"
                type="number"
                value={serviceConversations || ""}
                onChange={(e) => setServiceConversations(Number(e.target.value) || 0)}
                min={0}
                placeholder="0"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">País</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger id="country">
                <SelectValue placeholder="Selecciona tu país" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chile">Chile</SelectItem>
                <SelectItem value="mexico">México</SelectItem>
                <SelectItem value="colombia">Colombia</SelectItem>
                <SelectItem value="españa">España</SelectItem>
                <SelectItem value="usa">Estados Unidos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Resultados */}
          <div className="pt-4 border-t">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Conversaciones de Marketing:</span>
                <span className="text-sm font-medium text-foreground">
                  {marketingConversations} × ${selectedRate.marketing.toFixed(3)} = ${marketingCost.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Conversaciones de Servicio:
                  {serviceConversations > freeServiceConversations && (
                    <span className="text-green-600 dark:text-green-400 ml-1">(-1,000 gratis)</span>
                  )}
                </span>
                <span className="text-sm font-medium text-foreground">
                  {billableServiceConversations} × ${selectedRate.service.toFixed(3)} = ${serviceCost.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-foreground">Total Estimado:</span>
                  <span className="text-2xl font-bold text-primary">${totalCost.toFixed(2)} USD</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Costo mensual aproximado por uso de WhatsApp Business API</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="bg-muted/20 border-muted">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground text-center">
            <strong>Importante:</strong> Estos costos se pagan directamente a Meta en tu Business Manager. 
            Nexo AI no cobra comisión sobre estos mensajes. Las tarifas son aproximadas y pueden variar 
            según la categoría del mensaje y actualizaciones de Meta.
          </p>
        </CardContent>
      </Card>
    </div>
    </TooltipProvider>
  );
};

export default WhatsAppCostsCalculator;