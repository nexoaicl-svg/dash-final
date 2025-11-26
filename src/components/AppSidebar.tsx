import { LayoutDashboard, Calendar, Users, MessageSquare, GraduationCap, Settings, CreditCard, LogOut, Zap } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBusinessTerms } from "@/hooks/use-business-terms";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const { open } = useSidebar();
  const { terms } = useBusinessTerms();
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const menuItems = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: terms.agenda, url: "/agenda", icon: Calendar },
    { title: terms.clientes, url: "/clientes", icon: Users },
    { title: "Mensajes", url: "/mensajes", icon: MessageSquare },
    { title: "Entrenamiento IA", url: "/entrenamiento", icon: GraduationCap },
    { title: "Suscripción", url: "/suscripcion", icon: CreditCard },
    { title: "Configuración", url: "/configuracion", icon: Settings },
  ];

  const isActive = (path: string) => currentPath === path;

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
    <Sidebar className={`border-r shadow-sm ${open ? "w-56" : "w-16"}`} collapsible="icon">
      <SidebarContent className="bg-background">
        {/* Logo */}
        <div className="px-4 py-6 border-b">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="h-4 w-4 text-primary-foreground" />
            </div>
            {open && (
              <span className="font-semibold text-lg text-foreground">Nexo AI</span>
            )}
          </div>
        </div>
        
        {/* Navigation */}
        <SidebarGroup className="px-3 py-4">
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className="rounded-lg hover:bg-muted transition-all duration-150"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="h-4 w-4 stroke-[2]" strokeWidth={2} />
                      {open && <span className="ml-3 text-sm">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Logout button at bottom */}
        <div className="mt-auto p-3 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start hover:bg-muted rounded-lg"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 stroke-[2]" strokeWidth={2} />
            {open && <span className="ml-3 text-sm">Cerrar Sesión</span>}
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
