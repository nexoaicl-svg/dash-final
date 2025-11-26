import { LayoutGrid, MessageSquare, Calendar, Users, Bot, CreditCard, Settings, LogOut, BookOpen, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useNotificationCounts } from "@/hooks/use-notification-counts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface PrimarySidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const mainSections = [
  { id: "onboarding", label: "Guía de Inicio", icon: BookOpen },
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "conversaciones", label: "Conversaciones", icon: MessageSquare },
  { id: "agenda", label: "Agenda", icon: Calendar },
  { id: "clientes", label: "Clientes", icon: Users },
  { id: "ia-agentes", label: "IA y Agentes", icon: Bot },
  { id: "informes", label: "Informes", icon: BarChart3 },
  { id: "suscripcion", label: "Suscripción", icon: CreditCard },
  { id: "configuracion", label: "Configuración", icon: Settings },
];

export function PrimarySidebar({ activeSection, onSectionChange }: PrimarySidebarProps) {
  const counts = useNotificationCounts();
  const navigate = useNavigate();

  const getBadgeCount = (sectionId: string): number | null => {
    if (sectionId === "conversaciones" && counts.mensajes > 0) return counts.mensajes;
    if (sectionId === "agenda" && counts.agenda > 0) return counts.agenda;
    return null;
  };

  const handleSectionClick = (sectionId: string) => {
    console.log("PrimarySidebar: Clicking section:", sectionId);
    onSectionChange(sectionId);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Error al cerrar sesión");
    } else {
      toast.success("Sesión cerrada");
      navigate("/auth");
    }
  };

  return (
    <div className="fixed left-0 top-0 h-screen w-16 bg-sidebar-background border-r border-sidebar-border flex flex-col items-center pt-4 pb-4 z-50">

      {/* Logo */}
      <div className="mb-4">
        <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
          R
        </div>
      </div>

      {/* Menu Icons */}
      <div className="flex flex-col gap-2 mb-auto">
        {mainSections.map((section) => {
          const badgeCount = getBadgeCount(section.id);
          const IconComponent = section.icon;
          const isActive = activeSection === section.id;
          
          return (
            <div key={section.id} className="relative">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => handleSectionClick(section.id)}
                    className={`
                      h-10 w-10 rounded-md inline-flex items-center justify-center
                      transition-colors focus-visible:outline-none focus-visible:ring-2 
                      focus-visible:ring-ring focus-visible:ring-offset-2
                      ${isActive 
                        ? "bg-primary text-primary-foreground" 
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground"
                      }
                    `}
                    aria-label={section.label}
                  >
                    <IconComponent className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{section.label}</p>
                </TooltipContent>
              </Tooltip>
              {badgeCount !== null && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs animate-pulse pointer-events-none"
                >
                  {badgeCount > 9 ? "9+" : badgeCount}
                </Badge>
              )}
            </div>
          );
        })}
      </div>

      {/* Logout Button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 text-sidebar-foreground hover:bg-sidebar-accent hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">
          <p>Cerrar Sesión</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
