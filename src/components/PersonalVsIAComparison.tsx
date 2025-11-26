import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Cpu, ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";

interface ComparisonProps {
  citasMensuales: number;
  consultasMensuales: number;
}

const PersonalVsIAComparison = ({ citasMensuales, consultasMensuales }: ComparisonProps) => {
  // Cálculos para contratar personal
  const salarioRecepcionista = 600; // USD por mes
  const salarioVendedor = 800; // USD por mes
  const costosTotalesPersonal = salarioRecepcionista + salarioVendedor;
  const costoAnualPersonal = costosTotalesPersonal * 12;

  // Limitaciones de personal humano
  const horasTrabajoMes = 160; // ~40 horas/semana
  const capacidadCitasMes = Math.floor(horasTrabajoMes / (5 / 60)); // 5 min por cita
  const capacidadConsultasMes = Math.floor(horasTrabajoMes / (8 / 60)); // 8 min por consulta

  // Cálculos para IA
  const planRecepcionAnual = 29 * 12; // $348/año
  const planCrecimientoAnual = 79 * 12; // $948/año
  
  // La IA puede manejar volumen ilimitado 24/7
  const disponibilidadIA = "24/7";
  const capacidadIA = "Ilimitada";

  // Animated counts for savings
  const ahorroMensualAnimated = useCountUp(costosTotalesPersonal - 79, 1200);
  const ahorroAnualAnimated = useCountUp(costoAnualPersonal - planCrecimientoAnual, 1500);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Personal Tradicional vs. Automatización IA</h3>
        <p className="text-muted-foreground">
          Compara costos, capacidad y disponibilidad
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Opción Personal */}
        <Card className="border-destructive/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-destructive/10 px-3 py-1 rounded-bl-lg">
            <TrendingDown className="h-4 w-4 text-destructive inline mr-1" />
            <span className="text-xs font-semibold text-destructive">Mayor Costo</span>
          </div>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-destructive" />
              <CardTitle className="text-xl">Contratar Personal</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Recepcionista</span>
                <span className="font-semibold">${salarioRecepcionista}/mes</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Vendedor</span>
                <span className="font-semibold">${salarioVendedor}/mes</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-destructive/5 px-2 rounded">
                <span className="font-semibold">Total Mensual</span>
                <span className="text-lg font-bold text-destructive">${costosTotalesPersonal}</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-destructive/10 px-2 rounded">
                <span className="font-semibold">Costo Anual</span>
                <span className="text-xl font-bold text-destructive">${costoAnualPersonal}</span>
              </div>
            </div>

            <div className="pt-4 space-y-2 border-t">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Limitaciones</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>⏰ Horario limitado (8-10 horas/día)</li>
                <li>📅 Requiere vacaciones y descansos</li>
                <li>📊 Capacidad: ~{capacidadCitasMes} citas/mes</li>
                <li>💬 Capacidad: ~{capacidadConsultasMes} consultas/mes</li>
                <li>🏥 Ausencias por enfermedad</li>
                <li>📚 Requiere capacitación constante</li>
              </ul>
            </div>

            {citasMensuales > capacidadCitasMes && (
              <div className="bg-destructive/10 p-3 rounded text-sm">
                <p className="font-semibold text-destructive">⚠️ Sobrecarga de trabajo</p>
                <p className="text-xs mt-1">
                  Necesitas {citasMensuales} citas/mes pero la capacidad es solo {capacidadCitasMes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Opción IA */}
        <Card className="border-primary relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 bg-primary px-3 py-1 rounded-bl-lg">
            <TrendingUp className="h-4 w-4 text-primary-foreground inline mr-1" />
            <span className="text-xs font-semibold text-primary-foreground">Mejor ROI</span>
          </div>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Cpu className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl">Automatización IA</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Plan Recepción</span>
                <span className="font-semibold">$29/mes</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm text-muted-foreground">Plan Crecimiento</span>
                <span className="font-semibold">$79/mes</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-primary/5 px-2 rounded">
                <span className="font-semibold">Total Mensual</span>
                <span className="text-lg font-bold text-primary">$29 - $79</span>
              </div>
              <div className="flex justify-between items-center py-2 bg-primary/10 px-2 rounded">
                <span className="font-semibold">Costo Anual</span>
                <span className="text-xl font-bold text-primary">${planRecepcionAnual} - ${planCrecimientoAnual}</span>
              </div>
            </div>

            <div className="pt-4 space-y-2 border-t">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Ventajas</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>⏰ Disponibilidad: {disponibilidadIA}</li>
                <li>📅 Sin vacaciones ni descansos</li>
                <li>📊 Capacidad: {capacidadIA}</li>
                <li>💬 Respuestas instantáneas</li>
                <li>🏥 Nunca se enferma</li>
                <li>📚 Mejora automáticamente con el tiempo</li>
              </ul>
            </div>

            <div className="bg-primary/10 p-3 rounded text-sm">
              <p className="font-semibold text-primary">✅ Escala perfectamente</p>
              <p className="text-xs mt-1">
                Maneja {citasMensuales} citas y {consultasMensuales} consultas sin problema
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Comparación de ahorro */}
      <Card className="bg-gradient-to-r from-primary/5 to-green-500/5 border-primary">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-sm text-muted-foreground mb-1">Ahorro mensual con IA</p>
              <p className="text-3xl font-bold text-primary">
                ${ahorroMensualAnimated}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                (usando Plan Crecimiento)
              </p>
            </div>
            
            <ArrowRight className="h-8 w-8 text-primary hidden md:block" />
            
            <div className="text-center md:text-right">
              <p className="text-sm text-muted-foreground mb-1">Ahorro anual con IA</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                ${ahorroAnualAnimated}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                ¡Invierte en crecer tu negocio!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonalVsIAComparison;
