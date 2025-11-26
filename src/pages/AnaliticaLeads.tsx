import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AnaliticaGeneral from "./AnaliticaGeneral";
import AnaliticaConversaciones from "./AnaliticaConversaciones";
import { BarChart, MessageSquare, TrendingUp } from "lucide-react";

const AnaliticaLeads = () => {
  const [activeTab, setActiveTab] = useState("general");


  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resumen y Analítica</h1>
        <p className="text-muted-foreground">Métricas y tendencias de tu negocio</p>
      </div>

      {/* Tabs con Sub-navegación */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <BarChart className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="conversaciones" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Conversaciones
          </TabsTrigger>
          <TabsTrigger value="leads" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Leads
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <AnaliticaGeneral />
        </TabsContent>

        <TabsContent value="conversaciones" className="space-y-6">
          <AnaliticaConversaciones />
        </TabsContent>

        <TabsContent value="leads" className="space-y-6">
          {/* Placeholder - puedes crear AnaliticaLeadsDetalle.tsx */}
          <div className="text-center py-12 text-muted-foreground">
            Vista de Leads detallada próximamente
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnaliticaLeads;
