import { useState } from "react";
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { TrendingUp, Users, Clock, DollarSign } from "lucide-react";

interface ROICalculatorProps {
  currency?: string;
}

const ROICalculator = ({ currency = "USD" }: ROICalculatorProps) => {
  const [employees, setEmployees] = useState(2);
  const [hourlyWage, setHourlyWage] = useState(15);
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [monthlyLeads, setMonthlyLeads] = useState(100);
  const [isCalculating, setIsCalculating] = useState(false);

  const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    MXN: "$",
    COP: "$",
    ARS: "$",
    CLP: "$"
  };

  const symbol = currencySymbols[currency] || "$";

  // Trigger animation when currency changes
  React.useEffect(() => {
    setIsCalculating(true);
    const timer = setTimeout(() => setIsCalculating(false), 400);
    return () => clearTimeout(timer);
  }, [currency]);

  // Cálculos
  const monthlyCostReceptionist = employees * hourlyWage * hoursPerDay * 30;
  const conversionRate = 0.15; // 15% conversion rate
  const convertedLeads = monthlyLeads * conversionRate;
  const averageTicket = 100;
  const monthlyRevenue = convertedLeads * averageTicket;
  const nexoAICost = 79; // Plan Recepción
  const monthlySavings = monthlyCostReceptionist - nexoAICost;
  const yearlySavings = monthlySavings * 12;
  const roi = ((monthlySavings / nexoAICost) * 100).toFixed(0);

  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Calcula tu{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ahorro real
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Descubre cuánto dinero puedes ahorrar con Nexo AI comparado con contratar personal
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Inputs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Datos de tu negocio
              </CardTitle>
              <CardDescription>
                Ajusta los valores según tu realidad
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Empleados */}
              <div className="space-y-3">
                <Label>Número de recepcionistas: {employees}</Label>
                <Slider
                  value={[employees]}
                  onValueChange={(value) => setEmployees(value[0])}
                  min={1}
                  max={10}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Salario por hora */}
              <div className="space-y-3">
                <Label>Salario por hora ({symbol}): {hourlyWage}</Label>
                <Slider
                  value={[hourlyWage]}
                  onValueChange={(value) => setHourlyWage(value[0])}
                  min={10}
                  max={50}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Horas por día */}
              <div className="space-y-3">
                <Label>Horas de atención diaria: {hoursPerDay}</Label>
                <Slider
                  value={[hoursPerDay]}
                  onValueChange={(value) => setHoursPerDay(value[0])}
                  min={1}
                  max={12}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Leads mensuales */}
              <div className="space-y-3">
                <Label>Consultas mensuales estimadas</Label>
                <Input
                  type="number"
                  value={monthlyLeads}
                  onChange={(e) => setMonthlyLeads(Number(e.target.value))}
                  min={10}
                  max={10000}
                />
              </div>
            </CardContent>
          </Card>

          {/* Resultados */}
          <div className="space-y-4">
            <Card className={`border-2 border-primary transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Tu ahorro estimado
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Costo actual (personal)</div>
                  <div className="text-3xl font-bold text-destructive">
                    {symbol}{monthlyCostReceptionist.toLocaleString()}/mes
                  </div>
                </div>

                <div className="p-4 bg-primary/10 rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Costo con Nexo AI</div>
                  <div className="text-3xl font-bold text-primary">
                    {symbol}{nexoAICost}/mes
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg border-2 border-green-500/30">
                  <div className="text-sm text-muted-foreground mb-1 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Ahorro mensual
                  </div>
                  <div className="text-4xl font-bold text-green-600 dark:text-green-400">
                    {symbol}{monthlySavings.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground mt-2">
                    {symbol}{yearlySavings.toLocaleString()} al año
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <Clock className="h-5 w-5 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{roi}%</div>
                    <div className="text-xs text-muted-foreground">ROI mensual</div>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-lg text-center">
                    <Users className="h-5 w-5 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{convertedLeads.toFixed(0)}</div>
                    <div className="text-xs text-muted-foreground">Leads convertidos</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={`bg-accent/5 border-accent transition-opacity duration-300 ${isCalculating ? 'opacity-50' : 'opacity-100'}`}>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    💡 <strong>Ingresos adicionales estimados:</strong>
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {symbol}{monthlyRevenue.toLocaleString()}/mes
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Basado en {conversionRate * 100}% de conversión a {symbol}{averageTicket} ticket promedio
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            * Estos cálculos son estimaciones basadas en promedios de la industria. 
            Los resultados reales pueden variar según tu negocio específico.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ROICalculator;
