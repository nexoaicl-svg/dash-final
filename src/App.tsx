import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { AppProvider } from "@/hooks/use-app-context";
import { DoubleSidebarLayout } from "./components/DoubleSidebarLayout";
import Landing from "./pages/Landing";
import Precios from "./pages/Precios";
import Dashboard from "./pages/Dashboard";
import Onboarding from "./pages/Onboarding";
import Agenda from "./pages/Agenda";
import Clientes from "./pages/Clientes";
import AnaliticaLeads from "./pages/AnaliticaLeads";
import Servicios from "./pages/Servicios";
import Recursos from "./pages/Recursos";
import Mensajes from "./pages/Mensajes";
import Entrenamiento from "./pages/Entrenamiento";
import Configuracion from "./pages/Configuracion";
import ConfiguracionCanales from "./pages/ConfiguracionCanales";
import ConfiguracionEquipo from "./pages/ConfiguracionEquipo";
import Suscripcion from "./pages/Suscripcion";
import SuscripcionPlanes from "./pages/SuscripcionPlanes";
import SuscripcionGestion from "./pages/SuscripcionGestion";
import SuscripcionROI from "./pages/SuscripcionROI";
import SuscripcionAyuda from "./pages/SuscripcionAyuda";
import WhatsAppCalculator from "./pages/WhatsAppCalculator";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import InvitacionEquipo from "./pages/InvitacionEquipo";
import IAConfiguracion from "./pages/IAConfiguracion";
import Informes from "./pages/Informes";
import Privacidad from "./pages/Privacidad";
import Terminos from "./pages/Terminos";
import PaymentSuccess from "./pages/PaymentSuccess";
import OAuthInstagramCallback from "./pages/OAuthInstagramCallback";
import OAuthMessengerCallback from "./pages/OAuthMessengerCallback";
import OAuthWhatsAppCallback from "./pages/OAuthWhatsAppCallback";
import { AuthGuard } from "./components/AuthGuard";

const App = () => {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AppProvider>
            <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/precios" element={<Precios />} />
              <Route path="/recursos/whatsapp-calculator" element={<WhatsAppCalculator />} />
              <Route path="/privacidad" element={<Privacidad />} />
              <Route path="/terminos" element={<Terminos />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              <Route path="/invitacion" element={<InvitacionEquipo />} />
              <Route path="/oauth/instagram/callback" element={<OAuthInstagramCallback />} />
              <Route path="/oauth/messenger/callback" element={<OAuthMessengerCallback />} />
              <Route path="/oauth/whatsapp/callback" element={<OAuthWhatsAppCallback />} />
              <Route
                path="/onboarding"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Onboarding />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Dashboard />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/clientes"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Clientes />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/clientes/analitica"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <AnaliticaLeads />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/agenda"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Agenda />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/agenda/servicios"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Servicios />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/agenda/recursos"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Recursos />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/mensajes"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Mensajes />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/ia-agentes"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <IAConfiguracion />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/configuracion/ia"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <IAConfiguracion />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/informes/*"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Informes />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/entrenamiento"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Entrenamiento />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/configuracion"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Configuracion />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/configuracion/canales"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <ConfiguracionCanales />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/configuracion/equipo"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <ConfiguracionEquipo />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/suscripcion"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <Suscripcion />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/suscripcion/planes"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <SuscripcionPlanes />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/suscripcion/gestion"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <SuscripcionGestion />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/suscripcion/roi"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <SuscripcionROI />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route
                path="/suscripcion/ayuda"
                element={
                  <AuthGuard>
                    <DoubleSidebarLayout>
                      <SuscripcionAyuda />
                    </DoubleSidebarLayout>
                  </AuthGuard>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          </AppProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
