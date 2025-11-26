import { Button } from "@/components/ui/button";
import { Bot, Sparkles, Menu, Calculator, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import CurrencyToggle from "@/components/landing/CurrencyToggle";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface PublicNavbarProps {
  selectedCurrency?: string;
  onCurrencyChange?: (currency: string) => void;
  onProbarIA?: () => void;
  currentPath?: string;
}

export const PublicNavbar = ({ selectedCurrency, onCurrencyChange, onProbarIA, currentPath = "/" }: PublicNavbarProps) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [recursosOpen, setRecursosOpen] = useState(false);

  const isActive = (path: string) => currentPath === path;

  const handleProbarIA = () => {
    if (onProbarIA) {
      onProbarIA();
    } else {
      navigate("/");
    }
  };

  return (
    <nav className="border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 fixed top-0 w-full z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <button 
          onClick={() => navigate("/")}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <Bot className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold">Nexo AI</span>
        </button>
        
        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          {selectedCurrency && onCurrencyChange && (
            <CurrencyToggle 
              selectedCurrency={selectedCurrency}
              onCurrencyChange={onCurrencyChange}
            />
          )}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Bot className="h-6 w-6 text-primary" />
                  <span>Nexo AI</span>
                </SheetTitle>
              </SheetHeader>
              <div className="mt-8 flex flex-col gap-4">
                <Button 
                  variant="ghost" 
                  className="justify-start text-base h-12"
                  onClick={() => {
                    navigate("/precios");
                    setMobileMenuOpen(false);
                  }}
                >
                  Precios
                </Button>
                
                <Button 
                  variant="ghost" 
                  className="justify-start text-base h-12"
                  onClick={() => {
                    handleProbarIA();
                    setMobileMenuOpen(false);
                  }}
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  Probar IA
                </Button>
                
                <Collapsible open={recursosOpen} onOpenChange={setRecursosOpen}>
                  <CollapsibleTrigger asChild>
                    <Button 
                      variant="ghost" 
                      className="justify-between text-base h-12 w-full"
                    >
                      Recursos
                      <ChevronDown className={`h-4 w-4 transition-transform ${recursosOpen ? 'rotate-180' : ''}`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="ml-4 mt-2 space-y-2">
                    <button
                      onClick={() => {
                        navigate("/recursos/whatsapp-calculator");
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-start gap-3 w-full p-3 rounded-lg hover:bg-accent transition-colors text-left"
                    >
                      <Calculator className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="font-medium text-foreground text-sm mb-1">
                          Calculadora de precios de WhatsApp
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Calcula tus costes de mensajería de WhatsApp Business
                        </p>
                      </div>
                    </button>
                  </CollapsibleContent>
                </Collapsible>
                
                <div className="pt-4 border-t">
                  <Button 
                    className="w-full h-12 text-base"
                    onClick={() => {
                      navigate("/auth?mode=login");
                      setMobileMenuOpen(false);
                    }}
                  >
                    Iniciar Sesión
                  </Button>
                  <Button 
                    className="w-full h-12 text-base mt-2"
                    variant="outline"
                    onClick={() => {
                      navigate("/auth?mode=register");
                      setMobileMenuOpen(false);
                    }}
                  >
                    Empezar Gratis
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-3">
          {selectedCurrency && onCurrencyChange && (
            <CurrencyToggle 
              selectedCurrency={selectedCurrency}
              onCurrencyChange={onCurrencyChange}
            />
          )}
          <Button
            variant="ghost" 
            onClick={() => navigate("/precios")}
            className={isActive("/precios") ? "bg-accent" : ""}
          >
            Precios
          </Button>
          <Button 
            variant="ghost" 
            onClick={handleProbarIA}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Probar IA
          </Button>
          
          <NavigationMenu>
            <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger className={`h-10 bg-transparent hover:bg-accent ${currentPath.startsWith("/recursos") ? "bg-accent" : ""}`}>
                    Recursos
                  </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-[400px] p-4">
                    <button
                      onClick={() => navigate("/recursos/whatsapp-calculator")}
                      className="flex items-start gap-3 w-full p-3 rounded-lg hover:bg-accent transition-colors text-left"
                    >
                      <Calculator className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <div className="font-medium text-foreground mb-1">
                          Calculadora de precios de WhatsApp
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Calcula tus costes de mensajería de WhatsApp Business
                        </p>
                      </div>
                    </button>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          
          <Button variant="ghost" onClick={() => navigate("/auth?mode=login")}>
            Iniciar Sesión
          </Button>
          <Button onClick={() => navigate("/auth?mode=signup")} className="shadow-lg">
            Comenzar Gratis
          </Button>
        </div>
      </div>
    </nav>
  );
};
