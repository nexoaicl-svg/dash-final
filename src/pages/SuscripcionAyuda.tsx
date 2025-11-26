import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SuscripcionAyuda = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Centro de Ayuda</h1>
        <p className="text-muted-foreground">Preguntas frecuentes y soporte</p>
      </div>

      {/* FAQ Section */}
      <Card>
        <CardHeader>
          <CardTitle>Preguntas Frecuentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold text-sm mb-2">¿Cuánto cuesta la conexión de WhatsApp?</h3>
            <p className="text-sm text-muted-foreground">
              La conexión a WhatsApp Business API requiere una cuenta oficial con Meta. 
              El costo varía según el volumen de conversaciones y el país. 
              En promedio, son ~$0.005 - $0.01 USD por mensaje. Te ayudamos con la configuración inicial.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-2">¿Puedo cambiar de plan en cualquier momento?</h3>
            <p className="text-sm text-muted-foreground">
              Sí, puedes actualizar o degradar tu plan cuando lo necesites. 
              Los cambios se aplican de forma prorrateada en tu siguiente ciclo de facturación.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-sm mb-2">¿Ofrecen período de prueba?</h3>
            <p className="text-sm text-muted-foreground">
              Todos los planes pagados incluyen 14 días de prueba gratis. 
              No se requiere tarjeta de crédito para comenzar.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Additional Info */}
      <Card>
        <CardHeader>
          <CardTitle>¿Necesitas ayuda?</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Si tienes preguntas sobre los planes o necesitas una solución personalizada para tu negocio,
            nuestro equipo está listo para ayudarte.
          </p>
          <Button variant="outline">
            Contactar Soporte
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SuscripcionAyuda;
