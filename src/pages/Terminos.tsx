import { PublicNavbar } from "@/components/PublicNavbar";
import Footer from "@/components/landing/Footer";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { FileText, Scale, AlertCircle, CheckCircle, XCircle, Shield } from "lucide-react";
import { useLocation } from "react-router-dom";

const Terminos = () => {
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
                  <BreadcrumbPage>Términos de Uso</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="max-w-4xl">
              <Scale className="h-16 w-16 text-primary mb-4" />
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Términos de Uso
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
                  Bienvenido a Nexo AI. Estos Términos de Uso ("Términos") rigen tu acceso y uso de nuestra plataforma de 
                  automatización empresarial con inteligencia artificial. Al acceder o utilizar Nexo AI, aceptas estar sujeto 
                  a estos Términos. Si no estás de acuerdo con alguna parte de estos términos, no debes utilizar nuestros servicios.
                </p>
              </Card>

              {/* Aceptación */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <CheckCircle className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Aceptación de los Términos</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Al crear una cuenta o utilizar cualquier parte de nuestros servicios, confirmas que:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Tienes al menos 18 años de edad o la mayoría de edad en tu jurisdicción</li>
                        <li>Tienes la capacidad legal para celebrar un contrato vinculante</li>
                        <li>Si actúas en nombre de una empresa, tienes autoridad para vincularla a estos Términos</li>
                        <li>Toda la información que proporcionas es verdadera, precisa y completa</li>
                        <li>Has leído y aceptado nuestra Política de Privacidad</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Servicios */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <FileText className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Descripción de los Servicios</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Nexo AI proporciona una plataforma SaaS que incluye:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Sistema de automatización con inteligencia artificial</li>
                        <li>Gestión de agenda y reservas</li>
                        <li>CRM y gestión de clientes</li>
                        <li>Sistema de mensajería inteligente (WhatsApp, Instagram, Web)</li>
                        <li>Analíticas y reportes avanzados</li>
                        <li>Base de conocimiento y entrenamiento de IA</li>
                        <li>Integraciones con servicios de terceros</li>
                      </ul>
                      <p className="mt-4">
                        Nos reservamos el derecho de modificar, suspender o discontinuar cualquier aspecto de nuestros servicios 
                        en cualquier momento, con o sin previo aviso.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Cuenta de usuario */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Tu Cuenta</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p><strong className="text-foreground">Responsabilidad de la cuenta:</strong> Eres responsable de:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Mantener la confidencialidad de tu contraseña</li>
                    <li>Todas las actividades que ocurran bajo tu cuenta</li>
                    <li>Notificarnos inmediatamente sobre cualquier uso no autorizado</li>
                    <li>Mantener actualizada tu información de contacto y facturación</li>
                  </ul>
                  <p className="mt-4">
                    <strong className="text-foreground">Prohibición de cuentas múltiples:</strong> No puedes crear múltiples 
                    cuentas para evadir restricciones o abusar de nuestros servicios.
                  </p>
                </div>
              </Card>

              {/* Planes y pagos */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Planes y Pagos</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p><strong className="text-foreground">Suscripciones:</strong></p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Ofrecemos planes Starter, Professional y Enterprise con facturación mensual o anual</li>
                    <li>Los cargos se realizan automáticamente al inicio de cada período de facturación</li>
                    <li>Los precios están sujetos a cambios con notificación previa de 30 días</li>
                    <li>Todos los pagos son no reembolsables excepto cuando lo requiera la ley</li>
                  </ul>
                  <p className="mt-4"><strong className="text-foreground">Cancelación:</strong></p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Puedes cancelar tu suscripción en cualquier momento desde tu panel de control</li>
                    <li>La cancelación será efectiva al final del período de facturación actual</li>
                    <li>No se realizarán reembolsos proporcionales por cancelaciones anticipadas</li>
                    <li>Conservarás acceso a los servicios hasta el final del período pagado</li>
                  </ul>
                </div>
              </Card>

              {/* Uso aceptable */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <XCircle className="h-6 w-6 text-destructive mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Política de Uso Aceptable</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p>Al usar Nexo AI, te comprometes a NO:</p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Violar leyes, regulaciones o derechos de terceros</li>
                        <li>Enviar spam, contenido malicioso o realizar phishing</li>
                        <li>Intentar acceder sin autorización a sistemas o datos</li>
                        <li>Interferir con la operación normal de la plataforma</li>
                        <li>Realizar ingeniería inversa de nuestro software</li>
                        <li>Usar la plataforma para competir directamente con nosotros</li>
                        <li>Compartir credenciales de acceso con terceros no autorizados</li>
                        <li>Almacenar contenido ilegal, ofensivo o que viole derechos de autor</li>
                        <li>Realizar scraping o extracción automatizada de datos</li>
                        <li>Sobrecargar intencionalmente nuestros sistemas</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Propiedad intelectual */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Propiedad Intelectual</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p><strong className="text-foreground">Nuestra propiedad:</strong></p>
                  <p>
                    Todos los derechos de propiedad intelectual en Nexo AI, incluyendo software, diseño, contenido, marcas 
                    registradas y logos, son propiedad exclusiva de Nexo AI o nuestros licenciantes.
                  </p>
                  <p className="mt-4"><strong className="text-foreground">Tus datos:</strong></p>
                  <p>
                    Conservas todos los derechos sobre los datos y contenido que subas a la plataforma. Nos otorgas una 
                    licencia limitada para procesar tus datos únicamente con el fin de proporcionar nuestros servicios.
                  </p>
                </div>
              </Card>

              {/* Garantías */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <AlertCircle className="h-6 w-6 text-warning mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Garantías y Limitaciones</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p><strong className="text-foreground">Garantía de servicio:</strong></p>
                      <p>
                        Nos esforzamos por mantener un uptime del 99.9%, pero no garantizamos que el servicio será 
                        ininterrumpido o libre de errores. Realizamos mantenimientos programados con notificación previa.
                      </p>
                      <p className="mt-4"><strong className="text-foreground">Descargo de responsabilidad:</strong></p>
                      <ul className="list-disc list-inside space-y-2 ml-4">
                        <li>Los servicios se proporcionan "tal cual" y "según disponibilidad"</li>
                        <li>No garantizamos resultados específicos de negocio al usar nuestra IA</li>
                        <li>No somos responsables de decisiones tomadas basándose en nuestra IA</li>
                        <li>Debes revisar y validar todas las respuestas generadas por IA</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Limitación de responsabilidad */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Limitación de Responsabilidad</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p>
                    En la máxima medida permitida por la ley, Nexo AI no será responsable por daños indirectos, incidentales, 
                    especiales, consecuentes o punitivos, incluyendo pérdida de beneficios, datos, uso, goodwill u otras 
                    pérdidas intangibles.
                  </p>
                  <p>
                    Nuestra responsabilidad total por cualquier reclamación relacionada con los servicios estará limitada 
                    a la cantidad que nos hayas pagado en los 12 meses anteriores al evento que dio lugar a la reclamación.
                  </p>
                </div>
              </Card>

              {/* Indemnización */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Indemnización</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Aceptas indemnizar, defender y mantener indemne a Nexo AI, sus afiliados, directores, empleados y agentes 
                  de cualquier reclamación, daño, pérdida, responsabilidad y gasto (incluyendo honorarios razonables de 
                  abogados) que surjan de tu uso de los servicios o tu violación de estos Términos.
                </p>
              </Card>

              {/* Resolución de disputas */}
              <Card className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <Shield className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h2 className="text-2xl font-bold mb-4">Resolución de Disputas</h2>
                    <div className="space-y-3 text-muted-foreground">
                      <p><strong className="text-foreground">Ley aplicable:</strong></p>
                      <p>
                        Estos Términos se regirán e interpretarán de acuerdo con las leyes de [País/Estado], sin dar efecto 
                        a sus disposiciones sobre conflictos de leyes.
                      </p>
                      <p className="mt-4"><strong className="text-foreground">Arbitraje:</strong></p>
                      <p>
                        Cualquier disputa que surja de estos Términos se resolverá mediante arbitraje vinculante, excepto 
                        que puedes presentar reclamaciones individuales en tribunales de reclamos menores.
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Cambios a los términos */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Modificaciones a los Términos</h2>
                <p className="text-muted-foreground leading-relaxed">
                  Podemos actualizar estos Términos ocasionalmente. Te notificaremos sobre cambios materiales por correo 
                  electrónico o mediante un aviso en la plataforma. Tu uso continuado de los servicios después de los cambios 
                  constituirá tu aceptación de los nuevos términos.
                </p>
              </Card>

              {/* Terminación */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Terminación</h2>
                <div className="space-y-3 text-muted-foreground">
                  <p>Podemos suspender o terminar tu acceso a los servicios:</p>
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li>Si violas estos Términos o nuestra Política de Uso Aceptable</li>
                    <li>Si tu cuenta permanece inactiva por más de 12 meses</li>
                    <li>Si no pagas las tarifas correspondientes</li>
                    <li>Si determinamos que tu uso representa un riesgo de seguridad</li>
                    <li>Para cumplir con requerimientos legales</li>
                  </ul>
                  <p className="mt-4">
                    Tras la terminación, perderás acceso a tu cuenta y todos los datos asociados pueden ser eliminados 
                    después de 30 días.
                  </p>
                </div>
              </Card>

              {/* Disposiciones generales */}
              <Card className="p-8">
                <h2 className="text-2xl font-bold mb-4">Disposiciones Generales</h2>
                <div className="space-y-3 text-muted-foreground">
                  <ul className="list-disc list-inside space-y-2 ml-4">
                    <li><strong className="text-foreground">Acuerdo completo:</strong> Estos Términos constituyen el acuerdo completo entre tú y Nexo AI</li>
                    <li><strong className="text-foreground">Divisibilidad:</strong> Si alguna disposición es inválida, el resto permanecerá en vigor</li>
                    <li><strong className="text-foreground">Renuncia:</strong> Ninguna renuncia será efectiva a menos que se haga por escrito</li>
                    <li><strong className="text-foreground">Asignación:</strong> No puedes transferir estos Términos sin nuestro consentimiento</li>
                    <li><strong className="text-foreground">Relación:</strong> Estos Términos no crean una relación de agencia, sociedad o empresa conjunta</li>
                  </ul>
                </div>
              </Card>

              {/* Contacto */}
              <Card className="p-8 bg-primary/5 border-primary/20">
                <h2 className="text-2xl font-bold mb-4">Contacto</h2>
                <p className="text-muted-foreground mb-4">
                  Si tienes preguntas sobre estos Términos de Uso, contáctanos:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li><strong className="text-foreground">Email:</strong> <a href="mailto:legal@nexoai.com" className="text-primary hover:underline">legal@nexoai.com</a></li>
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

export default Terminos;
