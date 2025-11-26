import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp } from "lucide-react";

interface SavingsProjectionChartProps {
  monthlyRecepcionSavings: number;
  monthlyCrecimientoSavings: number;
}

const SavingsProjectionChart = ({ monthlyRecepcionSavings, monthlyCrecimientoSavings }: SavingsProjectionChartProps) => {
  // Generate 12 months of accumulated savings data
  const data = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    return {
      month: `Mes ${month}`,
      recepcion: Math.round(monthlyRecepcionSavings * month),
      crecimiento: Math.round(monthlyCrecimientoSavings * month),
    };
  });

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <CardTitle>Proyección de Ahorro Acumulado</CardTitle>
        </div>
        <CardDescription>
          Visualiza cómo crecen tus ahorros mes a mes durante el primer año
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="month" 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
            />
            <YAxis 
              className="text-xs"
              tick={{ fill: 'hsl(var(--muted-foreground))' }}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              formatter={(value: number) => [`$${value}`, '']}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="recepcion" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              name="Plan Recepción"
              dot={{ fill: 'hsl(var(--primary))' }}
            />
            <Line 
              type="monotone" 
              dataKey="crecimiento" 
              stroke="hsl(142.1 76.2% 36.3%)" 
              strokeWidth={2}
              name="Plan Crecimiento"
              dot={{ fill: 'hsl(142.1 76.2% 36.3%)' }}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4 grid grid-cols-2 gap-4 text-center">
          <div className="p-3 bg-primary/5 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Ahorro al año (Recepción)</p>
            <p className="text-xl font-bold text-primary">${Math.round(monthlyRecepcionSavings * 12)}</p>
          </div>
          <div className="p-3 bg-green-500/5 rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Ahorro al año (Crecimiento)</p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              ${Math.round(monthlyCrecimientoSavings * 12)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SavingsProjectionChart;
