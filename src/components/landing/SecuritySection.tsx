import { Shield, Lock, Award, CheckCircle2 } from "lucide-react";

const SecuritySection = () => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="text-center text-3xl font-bold mb-4">
          Tus datos seguros en infraestructura de clase mundial
        </h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Utilizamos los más altos estándares de seguridad para proteger tu información
        </p>
        
        <div className="flex flex-wrap items-center justify-center gap-8 max-w-6xl mx-auto">
          <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors group">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <div className="text-left max-w-xs">
              <p className="text-sm font-semibold text-foreground">Conexión Cifrada</p>
              <p className="text-sm">Toda la comunicación viaja encriptada (SSL 256-bit)</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors group">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <div className="text-left max-w-xs">
              <p className="text-sm font-semibold text-foreground">Privacidad de Datos</p>
              <p className="text-sm">Tus datos son 100% tuyos. No vendemos información a terceros</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors group">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Award className="h-8 w-8 text-primary" />
            </div>
            <div className="text-left max-w-xs">
              <p className="text-sm font-semibold text-foreground">Infraestructura Certificada</p>
              <p className="text-sm">Alojado en servidores que cumplen con normas ISO 27001 y HIPAA</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-muted-foreground hover:text-foreground transition-colors group">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <div className="text-left max-w-xs">
              <p className="text-sm font-semibold text-foreground">Base de Datos Blindada</p>
              <p className="text-sm">Seguridad a nivel de fila (RLS) y backups automáticos diarios</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SecuritySection;
