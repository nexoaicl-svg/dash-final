import { NavLink } from "@/components/NavLink";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SecondarySidebarProps {
  activeSection: string;
  isCollapsed: boolean;
  onToggle: () => void;
}

const sectionConfigs: Record<string, {
  title: string;
  items: { label: string; url: string; badge?: string }[];
}> = {
  "dashboard": {
    title: "Inicio",
    items: [
      { label: "Dashboard Principal", url: "/dashboard" },
    ],
  },
  "conversaciones": {
    title: "Conversaciones",
    items: [
      { label: "Chat en Vivo", url: "/mensajes" },
    ],
  },
  "agenda": {
    title: "Agenda",
    items: [
      { label: "Calendario", url: "/agenda" },
      { label: "Servicios", url: "/agenda/servicios" },
      { label: "Recursos", url: "/agenda/recursos" },
    ],
  },
  "clientes": {
    title: "Clientes",
    items: [
      { label: "Lista de Clientes", url: "/clientes" },
      { label: "Analítica de Leads", url: "/clientes/analitica" },
    ],
  },
  "ia-agentes": {
    title: "Inteligencia Artificial",
    items: [
      { label: "Configuración", url: "/ia-agentes" },
    ],
  },
  "informes": {
    title: "Informes",
    items: [
      { label: "General", url: "/informes" },
    ],
  },
  "suscripcion": {
    title: "Suscripción",
    items: [
      { label: "Plan Actual", url: "/suscripcion" },
      { label: "Planes Disponibles", url: "/suscripcion/planes" },
      { label: "Gestión y Pagos", url: "/suscripcion/gestion" },
      { label: "Calculadora ROI", url: "/suscripcion/roi" },
      { label: "Ayuda", url: "/suscripcion/ayuda" },
    ],
  },
  "configuracion": {
    title: "Configuración",
    items: [
      { label: "Configuración General", url: "/configuracion" },
      { label: "Integraciones", url: "/configuracion/canales" },
      { label: "Mi Equipo", url: "/configuracion/equipo" },
    ],
  },
};

export function SecondarySidebar({ activeSection, isCollapsed, onToggle }: SecondarySidebarProps) {
  const config = sectionConfigs[activeSection] || sectionConfigs["dashboard"];

  if (isCollapsed) {
    return (
      <div className="w-12 bg-muted/30 border-r border-border flex flex-col items-center py-4 transition-all duration-300 ease-in-out">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-8 w-8"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-56 bg-muted/30 border-r border-border flex flex-col h-screen transition-all duration-300 ease-in-out">
      {/* Header with collapse button */}
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-sm text-foreground truncate">{config.title}</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-7 w-7 flex-shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation Items */}
      <ScrollArea className="flex-1 px-2 py-3">
        <nav className="space-y-1">
          {config.items.map((item) => (
            <NavLink
              key={item.url}
              to={item.url}
              className="flex items-center justify-between px-2 py-2 rounded-md text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              activeClassName="bg-muted text-foreground font-medium"
            >
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full flex-shrink-0 ml-1">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </ScrollArea>
    </div>
  );
}
