import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PrimarySidebar } from "@/components/PrimarySidebar";
import { SecondarySidebar } from "@/components/SecondarySidebar";
import { AuthGuard } from "@/components/AuthGuard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BusinessTermsProvider } from "@/hooks/use-business-terms";

interface DoubleSidebarLayoutProps {
  children: React.ReactNode;
}

// Map routes to sections
const routeToSection: Record<string, string> = {
  "/dashboard": "dashboard",
  "/onboarding": "onboarding",
  "/mensajes": "conversaciones",
  "/agenda": "agenda",
  "/agenda/servicios": "agenda",
  "/agenda/recursos": "agenda",
  "/clientes": "clientes",
  "/clientes/analitica": "clientes",
  "/ia-agentes": "ia-agentes",
  "/ia-agentes/conocimiento": "ia-agentes",
  "/informes": "informes",
  "/suscripcion": "suscripcion",
  "/suscripcion/planes": "suscripcion",
  "/suscripcion/gestion": "suscripcion",
  "/suscripcion/roi": "suscripcion",
  "/suscripcion/ayuda": "suscripcion",
  "/configuracion": "configuracion",
  "/configuracion/canales": "configuracion",
  "/configuracion/equipo": "configuracion",
};

export const DoubleSidebarLayout = ({ children }: DoubleSidebarLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("onboarding");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Update active section based on current route
  useEffect(() => {
    const section = routeToSection[location.pathname] || "onboarding";
    setActiveSection(section);
  }, [location.pathname]);

  // Handle section change with navigation
  const handleSectionChange = (newSection: string) => {
    console.log("DoubleSidebarLayout: Changing section to:", newSection);
    
    // Map sections to their default routes
    const sectionRoutes: Record<string, string> = {
      "dashboard": "/dashboard",
      "onboarding": "/onboarding",
      "conversaciones": "/mensajes",
      "agenda": "/agenda",
      "clientes": "/clientes",
      "ia-agentes": "/ia-agentes",
      "informes": "/informes",
      "suscripcion": "/suscripcion",
      "configuracion": "/configuracion",
    };

    const route = sectionRoutes[newSection];
    console.log("DoubleSidebarLayout: Navigating to route:", route);
    
    if (route) {
      navigate(route);
    } else {
      console.warn("DoubleSidebarLayout: No route found for section:", newSection);
    }
  };

  // Check if we're on the conversaciones route
  const isConversacionesRoute = location.pathname === "/mensajes";

  // Calculate margin based on sidebar state
  const getMainMargin = () => {
    if (isConversacionesRoute || activeSection === 'onboarding') return 'ml-16';
    if (isSidebarCollapsed) return 'ml-[112px]'; // 64px (primary) + 48px (collapsed secondary w-12)
    return 'ml-[288px]'; // 64px (primary w-16) + 224px (expanded secondary w-56)
  };

  return (
    <BusinessTermsProvider>
      <div className="min-h-screen w-full bg-background">
        {/* Primary Sidebar (Icons) - Fixed */}
        <PrimarySidebar activeSection={activeSection} onSectionChange={handleSectionChange} />

        {/* Secondary Sidebar (Navigation) - Fixed, Hidden for conversaciones */}
        {!isConversacionesRoute && activeSection !== "onboarding" && (
          <div className="fixed left-16 top-0 h-screen animate-fade-in z-30">
            <SecondarySidebar
              activeSection={activeSection}
              isCollapsed={isSidebarCollapsed}
              onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            />
          </div>
        )}

        {/* Main Content Area - Scrollable */}
        <div className={`min-h-screen flex flex-col transition-all duration-300 ${getMainMargin()}`}>
          <header className="h-16 border-b flex items-center justify-between px-6 bg-card sticky top-0 z-30">
            <h1 className="text-xl font-semibold text-foreground">Nexo AI</h1>
            <ThemeToggle />
          </header>
          <main className={`flex-1 ${isConversacionesRoute ? "" : "p-6"} animate-fade-in`}>
            {children}
          </main>
        </div>
      </div>
    </BusinessTermsProvider>
  );
};
