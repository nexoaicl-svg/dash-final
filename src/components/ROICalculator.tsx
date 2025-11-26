import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, DollarSign, TrendingUp } from "lucide-react";
import PersonalVsIAComparison from "./PersonalVsIAComparison";
import SavingsProjectionChart from "./SavingsProjectionChart";
import { useCountUp } from "@/hooks/use-count-up";

interface ROICalculatorProps {
  currency?: string;
}

const ROICalculator = ({ currency = "USD" }: ROICalculatorProps) => {
  const [citasMensuales, setCitasMensuales] = useState<number | "">(80);
  const [consultasMensuales, setConsultasMensuales] = useState<number | "">(150);
  const [costoPorHora, setCostoPorHora] = useState<number | "">(15);
  const [isCalculating, setIsCalculating] = useState(false);

  const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    MXN: "$",
    COP: "$",
    ARS: "$",
    CLP: "$"
  };

  const conversionRates: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    MXN: 17.5,
    COP: 4200,
    ARS: 1000,
    CLP: 950
  };

  const symbol = currencySymbols[currency] || "$";
  const rate = conversionRates[currency] || 1;

  const convertPrice = (usdPrice: number): string => {
    const converted = usdPrice * rate;
    if (currency === "USD" || currency === "EUR") {
      return `${symbol}${converted.toFixed(0)}`;
    }
    const rounded = Math.round(converted / 100) * 100;
    return `${symbol}${rounded.toLocaleString()}`;
  };

  useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => setIsCalculating(false), 400);
    return () => clearTimeout(timer);
  }, [currency]);

  // Tiempo promedio por tarea (en minutos)
  const tiempoAgendarManual = 5;
  const tiempoResponderConsulta = 8;
  const tiempoSeguimiento = 10;

  // Calculamos ahorros para cada plan
  const calcularAhorros = (plan: string) => {
    const citas = typeof citasMensuales === "number" ? citasMensuales : 0;
    const consultas = typeof consultasMensuales === "number" ? consultasMensuales : 0;
    const costo = typeof costoPorHora === "number" ? costoPorHora : 0;
    
    let horasAhorradasMes = 0;
    let caracteristicas = [];

    if (plan === "recepcion") {
      // Ahorro en agendamiento automático
      const horasAgendamiento = (citas * tiempoAgendarManual) / 60;
      // Ahorro en consultas atendidas por IA
      const horasConsultas = (consultas * 0.7 * tiempoResponderConsulta) / 60;
      
      horasAhorradasMes = horasAgendamiento + horasConsultas;
      caracteristicas = [
        `${Math.round(citas)} citas agendadas automáticamente`,
        `${Math.round(consultas * 0.7)} consultas resueltas por IA`,
      ];
    } else if (plan === "crecimiento") {
      // Todo lo de Recepción + Ventas y Seguimiento
      const horasAgendamiento = (citas * tiempoAgendarManual) / 60;
      const horasConsultas = (consultas * 0.8 * tiempoResponderConsulta) / 60;
      const horasSeguimiento = (citas * 0.3 * tiempoSeguimiento) / 60;
      
      horasAhorradasMes = horasAgendamiento + horasConsultas + horasSeguimiento;
      caracteristicas = [
        `${Math.round(citas)} citas agendadas automáticamente`,
        `${Math.round(consultas * 0.8)} consultas resueltas por IA`,
        `${Math.round(citas * 0.3)} seguimientos automáticos`,
      ];
    }

    const ahorroDineroMes = horasAhorradasMes * costo;
    const ahorroAnual = ahorroDineroMes * 12;

    return {
      horasAhorradasMes: Math.round(horasAhorradasMes),
      ahorroDineroMes: Math.round(ahorroDineroMes),
      ahorroAnual: Math.round(ahorroAnual),
      caracteristicas,
    };
  };

  const recepcion = calcularAhorros("recepcion");
  const crecimiento = calcularAhorros("crecimiento");

  // Animated counts for Recepción
  const recepcionHorasAnimated = useCountUp(recepcion.horasAhorradasMes, 1200);
  const recepcionDineroAnimated = useCountUp(recepcion.ahorroDineroMes, 1200);
  const recepcionAnualAnimated = useCountUp(recepcion.ahorroAnual, 1500);

  // Animated counts for Crecimiento
  const crecimientoHorasAnimated = useCountUp(crecimiento.horasAhorradasMes, 1200);
  const crecimientoDineroAnimated = useCountUp(crecimiento.ahorroDineroMes, 1200);
  const crecimientoAnualAnimated = useCountUp(crecimiento.ahorroAnual, 1500);

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle>Calculadora de ROI</CardTitle>
        </div>
        <CardDescription>
          Descubre cuánto tiempo y dinero puedes ahorrar automatizando tu negocio
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Inputs */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="citas">Citas por mes</Label>
            <Input
              id="citas"
              type="number"
              value={citasMensuales}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                setCitasMensuales(val);
              }}
              min={0}
              placeholder="80"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="consultas">Consultas por mes</Label>
            <Input
              id="consultas"
              type="number"
              value={consultasMensuales}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                setConsultasMensuales(val);
              }}
              min={0}
              placeholder="150"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="costo">Costo por hora ({symbol})</Label>
            <Input
              id="costo"
              type="number"
              value={costoPorHora}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                setCostoPorHora(val);
              }}
              min={0}
              placeholder="15"
            />
          </div>
        </div>

        {/* Resultados */}
        <Tabs defaultValue="recepcion" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="recepcion">Plan Recepción</TabsTrigger>
            <TabsTrigger value="crecimiento">Plan Crecimiento</TabsTrigger>
          </TabsList>

          <TabsContent value="recepcion" className="space-y-4 mt-4">
            <div className={`grid md:grid-cols-2 gap-4 transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">Ahorro de Tiempo</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{recepcionHorasAnimated}h</p>
                  <p className="text-xs text-muted-foreground mt-1">por mes</p>
                </CardContent>
              </Card>

              <Card className="bg-green-500/5 border-green-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <CardTitle className="text-base">Ahorro de Dinero</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {convertPrice(recepcionDineroAnimated)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">por mes</p>
                </CardContent>
              </Card>
            </div>

            <Card className={`bg-muted/30 transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Con este plan automatizarás:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {recepcion.caracteristicas.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                  <div className="pt-2 mt-2 border-t">
                    <p className="text-sm font-semibold">
                      ROI Anual: <span className="text-primary text-lg">{convertPrice(recepcionAnualAnimated)}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Inversión: {convertPrice(348)}/año - Retorno: {Math.round((recepcion.ahorroAnual / 348) * 100)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="crecimiento" className="space-y-4 mt-4">
            <div className={`grid md:grid-cols-2 gap-4 transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">Ahorro de Tiempo</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{crecimientoHorasAnimated}h</p>
                  <p className="text-xs text-muted-foreground mt-1">por mes</p>
                </CardContent>
              </Card>

              <Card className="bg-green-500/5 border-green-500/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <CardTitle className="text-base">Ahorro de Dinero</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {convertPrice(crecimientoDineroAnimated)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">por mes</p>
                </CardContent>
              </Card>
            </div>

            <Card className={`bg-muted/30 transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Con este plan automatizarás:</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {crecimiento.caracteristicas.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                  <div className="pt-2 mt-2 border-t">
                    <p className="text-sm font-semibold">
                      ROI Anual: <span className="text-primary text-lg">{convertPrice(crecimientoAnualAnimated)}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Inversión: {convertPrice(948)}/año - Retorno: {Math.round((crecimiento.ahorroAnual / 948) * 100)}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Gráfico de Proyección */}
        <div className="mt-6 pt-6 border-t">
          <SavingsProjectionChart 
            monthlyRecepcionSavings={recepcion.ahorroDineroMes}
            monthlyCrecimientoSavings={crecimiento.ahorroDineroMes}
          />
        </div>

        {/* Comparación Personal vs IA */}
        <div className="mt-6 pt-6 border-t">
          <PersonalVsIAComparison 
            citasMensuales={typeof citasMensuales === "number" ? citasMensuales : 0}
            consultasMensuales={typeof consultasMensuales === "number" ? consultasMensuales : 0}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default ROICalculator;
