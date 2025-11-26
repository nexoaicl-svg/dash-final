import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Zap } from "lucide-react";
import { useState } from "react";
import { InformesRendimientoIA } from "./InformesRendimientoIA";
import { InformesVentas } from "./InformesVentas";
import { InformesMapaCalor } from "./InformesMapaCalor";

export default function Informes() {
  const [activeTab, setActiveTab] = useState("rendimiento");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Informes</h1>
        <p className="text-muted-foreground mt-2">
          Analiza el rendimiento de tu negocio y la inteligencia artificial
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rendimiento" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Rendimiento IA
          </TabsTrigger>
          <TabsTrigger value="ventas" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Ventas y Negocio
          </TabsTrigger>
          <TabsTrigger value="mapa-calor" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Mapa de Calor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rendimiento" className="space-y-6">
          <InformesRendimientoIA />
        </TabsContent>

        <TabsContent value="ventas" className="space-y-6">
          <InformesVentas />
        </TabsContent>

        <TabsContent value="mapa-calor" className="space-y-6">
          <InformesMapaCalor />
        </TabsContent>
      </Tabs>
    </div>
  );
}
