import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ROICalculator from "@/components/landing/ROICalculator";
import { useState } from "react";
import HeroSection from "@/components/landing/HeroSection";
import ProblemasSoluciones from "@/components/landing/ProblemasSoluciones";
import CasosDeUso from "@/components/landing/CasosDeUso";
import PruebaSocial from "@/components/landing/PruebaSocial";
import TestimonialsCarousel from "@/components/landing/TestimonialsCarousel";
import PricingSection from "@/components/landing/PricingSection";
import FAQSection from "@/components/landing/FAQSection";
import Footer from "@/components/landing/Footer";
import Integrations from "@/components/landing/Integrations";
import PromotionalBanner from "@/components/landing/PromotionalBanner";
import LiveStats from "@/components/landing/LiveStats";
import FloatingChatbot from "@/components/landing/FloatingChatbot";
import InteractiveTour from "@/components/landing/InteractiveTour";
import ChatbotPreview from "@/components/landing/ChatbotPreview";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { PublicNavbar } from "@/components/PublicNavbar";
import SecuritySection from "@/components/landing/SecuritySection";
import FinalCTA from "@/components/landing/FinalCTA";

const Landing = () => {
  const navigate = useNavigate();
  const [showChatbotPreview, setShowChatbotPreview] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    return localStorage.getItem("preferredCurrency") || "USD";
  });
  const problemasSolucionesReveal = useScrollReveal();
  const casosDeUsoReveal = useScrollReveal();
  const testimoniosReveal = useScrollReveal();
  const pricingReveal = useScrollReveal();
  const faqReveal = useScrollReveal();

  const currencyRates: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    MXN: 17.5,
    COP: 4200,
    ARS: 1000,
    CLP: 950
  };

  const currencySymbols: Record<string, string> = {
    USD: "$",
    EUR: "€",
    MXN: "$",
    COP: "$",
    ARS: "$",
    CLP: "$"
  };

  const convertPrice = (usdPrice: number) => {
    const rate = currencyRates[selectedCurrency];
    const converted = usdPrice * rate;
    const symbol = currencySymbols[selectedCurrency];
    
    // Format based on currency
    if (selectedCurrency === "USD" || selectedCurrency === "EUR") {
      return `${symbol}${converted.toFixed(0)}`;
    }
    // For Latin American currencies, round to nearest thousand
    const rounded = Math.round(converted / 100) * 100;
    return `${symbol}${rounded.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-background animate-fade-in">
      {/* Promotional Banner */}
      <PromotionalBanner />
      
      {/* Navbar */}
      <PublicNavbar 
        selectedCurrency={selectedCurrency}
        onCurrencyChange={setSelectedCurrency}
        onProbarIA={() => setShowChatbotPreview(true)}
        currentPath="/"
      />

      {/* Hero Section */}
      <HeroSection />

      {/* Problema/Solución */}
      <div
        ref={problemasSolucionesReveal.ref}
        className={`transition-all duration-1000 ${
          problemasSolucionesReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <ProblemasSoluciones />
      </div>

      {/* Casos de Uso */}
      <div
        ref={casosDeUsoReveal.ref}
        className={`transition-all duration-1000 ${
          casosDeUsoReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <CasosDeUso />
      </div>

      {/* Prueba Social */}
      <PruebaSocial />

      {/* Live Stats */}
      <LiveStats />

      {/* Integrations */}
      <Integrations />

      {/* Testimonios */}
      <div
        ref={testimoniosReveal.ref}
        className={`transition-all duration-1000 ${
          testimoniosReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <TestimonialsCarousel />
      </div>

      {/* Sección de Precios */}
      <div
        ref={pricingReveal.ref}
        className={`transition-all duration-1000 ${
          pricingReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <PricingSection selectedCurrency={selectedCurrency} convertPrice={convertPrice} />
        
        {/* CTA to detailed comparison */}
        <div className="py-8 bg-background text-center">
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => navigate("/precios")}
            className="group"
          >
            Ver comparativa completa de planes
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>

      {/* Security Section */}
      <SecuritySection />

      {/* FAQ */}
      <div
        ref={faqReveal.ref}
        className={`transition-all duration-1000 ${
          faqReveal.isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {/* ROI Calculator */}
        <ROICalculator currency={selectedCurrency} />
        
        <FAQSection />
      </div>

      {/* Final CTA */}
      <FinalCTA />

      {/* Footer */}
      <Footer />

      {/* Floating Chatbot */}
      <FloatingChatbot />

      {/* Interactive Tour */}
      <InteractiveTour />

      {/* Chatbot Preview */}
      <ChatbotPreview 
        isOpen={showChatbotPreview} 
        onClose={() => setShowChatbotPreview(false)} 
      />
    </div>
  );
};

export default Landing;
