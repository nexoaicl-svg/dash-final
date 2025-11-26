import WhatsAppCostsCalculator from "@/components/WhatsAppCostsCalculator";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PublicNavbar } from "@/components/PublicNavbar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const WhatsAppCalculator = () => {
  const navigate = useNavigate();
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    return localStorage.getItem("preferredCurrency") || "USD";
  });
  
  return (
    <div className="min-h-screen bg-background pt-16 animate-fade-in">
      {/* Navbar */}
      <PublicNavbar 
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        currentPath="/recursos/whatsapp-calculator"
      />

      <div className="container mx-auto max-w-5xl px-4 py-12 space-y-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink onClick={() => navigate("/")} className="cursor-pointer hover:text-primary">
                Inicio
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Recursos</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Calculadora de WhatsApp</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-foreground">
            Calculadora de Precios de WhatsApp
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Calcula tus costes de mensajería de WhatsApp Business
          </p>
        </div>
        
        <WhatsAppCostsCalculator />
      </div>
    </div>
  );
};

export default WhatsAppCalculator;
