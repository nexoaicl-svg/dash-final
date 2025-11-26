import { PublicNavbar } from "@/components/PublicNavbar";
import Footer from "@/components/landing/Footer";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { Shield, Lock, Eye, Database, UserCheck, FileText } from "lucide-react";
import { useLocation } from "react-router-dom";

const Privacidad = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col animate-fade-in">
      <PublicNavbar currentPath={location.pathname} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4">
            <Breadcrumb className="mb-6">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Inicio</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Política de Privacidad</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="max-w-4xl">
              <Shield className="h-16 w-16 text-primary mb-4" />
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Política de Privacidad
              </h1>
              <p className="text-xl text-muted-foreground">
                Última actualización: Noviembre 2024
              </p>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Introduction */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Introducción</h2>
                <p className="text-muted-foreground leading-relaxed">
                  En Nexo AI, nos tomamos muy en serio la privacidad de nuestros usuarios. Esta Política de Privacidad 
                  describe cómo recopilamos, usamos, compartimos y protegemos tu información personal cuando utilizas 
                  nuestra plataforma de automatización con inteligencia artificial.
                </p>
              </Card>

              {/* Información que recopilamos */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <Database className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Información que Recopilamos</h2>
                    <div className="space-y-4 text-muted-foreground">
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">1. Información de la Cuenta</h3>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Nombre completo y datos de contacto</li>
                          <li>Dirección de correo electrónico</li>
                          <li>Información de facturación y pago</li>
                          <li>Datos de la empresa u organización</li>
                        </ul>
                      </div>
                      
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">2. Información de Uso</h3>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Registros de actividad en la plataforma</li>
                          <li>Interacciones con el sistema de IA</li>
                          <li>Configuraciones y preferencias</li>
                          <li>Datos de conversaciones y mensajes (encriptados)</li>
                        </ul>
                      </div>

                      <div>
                        <h3 className="font-semibold text-foreground mb-2">3. Información Técnica</h3>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Dirección IP y datos de ubicación</li>
                          <li>Tipo de navegador y dispositivo</li>
                          <li>Cookies y tecnologías similares</li>
                          <li>Datos de rendimiento y diagnóstico</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Cómo usamos tu información */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <Eye className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Cómo Usamos tu Información</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Utilizamos la información recopilada para:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Proporcionar y mejorar nuestros servicios de automatización con IA</li>
                        <li>Personalizar tu experiencia en la plataforma</li>
                        <li>Procesar pagos y gestionar tu suscripción</li>
                        <li>Enviar notificaciones importantes sobre tu cuenta</li>
                        <li>Responder a tus consultas y ofrecer soporte técnico</li>
                        <li>Analizar el uso de la plataforma y mejorar nuestros algoritmos</li>
                        <li>Cumplir con obligaciones legales y regulatorias</li>
                        <li>Prevenir fraude y garantizar la seguridad de la plataforma</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Compartir información */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <UserCheck className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Compartir tu Información</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>No vendemos ni alquilamos tu información personal a terceros. Podemos compartir tu información únicamente en los siguientes casos:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li><strong className="text-foreground">Proveedores de servicios:</strong> Empresas que nos ayudan a operar la plataforma (hosting, procesamiento de pagos, análisis)</li>
                        <li><strong className="text-foreground">Requisitos legales:</strong> Cuando sea necesario para cumplir con la ley o proteger nuestros derechos</li>
                        <li><strong className="text-foreground">Transferencias empresariales:</strong> En caso de fusión, adquisición o venta de activos</li>
                        <li><strong className="text-foreground">Con tu consentimiento:</strong> En cualquier otro caso, solicitaremos tu permiso explícito</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Seguridad */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <Lock className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Seguridad de tus Datos</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Implementamos medidas de seguridad de nivel empresarial para proteger tu información:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Encriptación SSL/TLS de 256 bits para todas las comunicaciones</li>
                        <li>Encriptación de datos en reposo en nuestras bases de datos</li>
                        <li>Autenticación multifactor disponible</li>
                        <li>Auditorías de seguridad regulares</li>
                        <li>Backups automáticos diarios</li>
                        <li>Cumplimiento con estándares ISO 27001 y GDPR</li>
                        <li>Seguridad a nivel de fila (RLS) en bases de datos</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Tus derechos */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <FileText className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Tus Derechos</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Tienes derecho a:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li><strong className="text-foreground">Acceder</strong> a tu información personal que tenemos</li>
                        <li><strong className="text-foreground">Rectificar</strong> datos incorrectos o incompletos</li>
                        <li><strong className="text-foreground">Eliminar</strong> tu cuenta y datos personales</li>
                        <li><strong className="text-foreground">Exportar</strong> tus datos en formato portátil</li>
                        <li><strong className="text-foreground">Oponerte</strong> al procesamiento de tus datos</li>
                        <li><strong className="text-foreground">Limitar</strong> el procesamiento de tus datos</li>
                        <li><strong className="text-foreground">Retirar</strong> tu consentimiento en cualquier momento</li>
                      </ul>
                      <p className="mt-4">
                        Para ejercer cualquiera de estos derechos, contáctanos en: <a href="mailto:privacidad@nexoai.com" className="text-primary hover:underline">privacidad@nexoai.com</a>
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Cookies */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Uso de Cookies</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p>Utilizamos cookies y tecnologías similares para:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Mantener tu sesión activa</li>
                    <li>Recordar tus preferencias</li>
                    <li>Analizar el uso de la plataforma</li>
                    <li>Mejorar la experiencia del usuario</li>
                  </ul>
                  <p className="mt-4">
                    Puedes configurar tu navegador para rechazar cookies, pero esto puede afectar la funcionalidad de la plataforma.
                  </p>
                </div>
              </Card>

              {/* Retención de datos */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Retención de Datos</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Conservamos tu información personal mientras tu cuenta esté activa o según sea necesario para proporcionarte 
                  nuestros servicios. Si decides eliminar tu cuenta, eliminaremos tus datos personales dentro de los 30 días, 
                  excepto cuando debamos conservarlos por obligaciones legales o fiscales.
                </p>
              </Card>

              {/* Cambios a esta política */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Cambios a esta Política</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Podemos actualizar esta Política de Privacidad ocasionalmente. Te notificaremos sobre cambios significativos 
                  publicando la nueva política en esta página y actualizando la fecha de "última actualización". Te recomendamos 
                  revisar esta política periódicamente.
                </p>
              </Card>

              {/* Contacto */}
              <Card className="p-8 bg-primary/5 border-primary/20">
                <h2 className="text-2xl font-bold mb-4">Contacto</h2>
                <p className="text-muted-foreground mb-4">
                  Si tienes preguntas sobre esta Política de Privacidad o sobre cómo manejamos tu información, contáctanos:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Email:</strong> <a href="mailto:privacidad@nexoai.com" className="text-primary hover:underline">privacidad@nexoai.com</a></li>
                  <li><strong className="text-foreground">Soporte:</strong> <a href="mailto:soporte@nexoai.com" className="text-primary hover:underline">soporte@nexoai.com</a></li>
                </ul>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Privacidad;
