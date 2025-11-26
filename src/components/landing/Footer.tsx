import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-background border-t border-border/50 py-16">
      <div className="container mx-auto px-6">
        {/* Main Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-16">
          {/* Logo y descripción */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Zap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold">Nexo AI</span>
            </div>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Automatiza la gestión de tu negocio con inteligencia artificial
            </p>
            <div className="flex gap-3">
              <Button 
                variant="ghost" 
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => window.open('https://twitter.com', '_blank')}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                className="h-9 w-9 rounded-lg"
                onClick={() => window.open('https://linkedin.com', '_blank')}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Producto */}
          <div>
            <h3 className="font-medium mb-4 text-sm">Producto</h3>
            <ul className="space-y-3">
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/')}
                >
                  Características
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/precios')}
                >
                  Precios
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/')}
                >
                  Integraciones
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/whatsapp-calculator')}
                >
                  Calculadora ROI
                </Button>
              </li>
            </ul>
          </div>

          {/* Recursos */}
          <div>
            <h3 className="font-medium mb-4 text-sm">Recursos</h3>
            <ul className="space-y-3">
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/')}
                >
                  Casos de Uso
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.open('https://docs.nexoai.com', '_blank')}
                >
                  Documentación
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.open('https://api.nexoai.com', '_blank')}
                >
                  API
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.location.href = 'mailto:soporte@nexoai.com'}
                >
                  Soporte
                </Button>
              </li>
            </ul>
          </div>

          {/* Empresa */}
          <div>
            <h3 className="font-medium mb-4 text-sm">Empresa</h3>
            <ul className="space-y-3">
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/')}
                >
                  Sobre Nosotros
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.open('https://careers.nexoai.com', '_blank')}
                >
                  Carreras
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => navigate('/auth')}
                >
                  Contacto
                </Button>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-medium mb-4 text-sm">Legal</h3>
            <ul className="space-y-3 mb-6">
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.open('/privacidad', '_blank')}
                >
                  Privacidad
                </Button>
              </li>
              <li>
                <Button 
                  variant="link" 
                  className="p-0 h-auto text-sm text-muted-foreground hover:text-foreground font-normal"
                  onClick={() => window.open('/terminos', '_blank')}
                >
                  Términos
                </Button>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-sm text-muted-foreground pt-8 border-t border-border/50">
          <p>&copy; 2025 Nexo AI. Todos los derechos reservados</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
