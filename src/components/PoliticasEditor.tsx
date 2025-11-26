import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Shield, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PoliticasEditorProps {
  organizacionId: string;
}

export const PoliticasEditor = ({ organizacionId }: PoliticasEditorProps) => {
  const [politicaCancelacion, setPoliticaCancelacion] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPoliticas();
  }, [organizacionId]);

  const loadPoliticas = async () => {
    try {
      const { data, error } = await supabase
        .from('config_agente')
        .select('politica_cancelacion')
        .eq('organizacion_id', organizacionId)
        .single();

      if (error) throw error;
      
      if (data?.politica_cancelacion) {
        setPoliticaCancelacion(data.politica_cancelacion);
      }
    } catch (error) {
      console.error('Error loading politicas:', error);
      toast.error('Error al cargar políticas');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('config_agente')
        .update({
          politica_cancelacion: politicaCancelacion.trim() || null
        })
        .eq('organizacion_id', organizacionId);

      if (error) throw error;

      toast.success('Políticas guardadas');
    } catch (error) {
      console.error('Error saving politicas:', error);
      toast.error('Error al guardar políticas');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <CardTitle>Políticas y Reglas</CardTitle>
        </div>
        <CardDescription>
          Define las políticas que tu IA debe comunicar a los clientes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Cargando políticas...
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="politica-cancelacion">Política de Cancelación</Label>
              <Textarea
                id="politica-cancelacion"
                value={politicaCancelacion}
                onChange={(e) => setPoliticaCancelacion(e.target.value)}
                placeholder="Ej: Las cancelaciones deben realizarse con 24 horas de anticipación. Cancelaciones tardías tendrán un cargo del 50%..."
                rows={6}
              />
              <p className="text-xs text-muted-foreground">
                Tu IA usará esta información cuando un cliente pregunte sobre cancelaciones o reprogramaciones
              </p>
            </div>

            <div className="space-y-2">
              <Label>Otras Políticas</Label>
              <div className="p-4 border rounded-lg bg-muted/30">
                <p className="text-sm text-muted-foreground">
                  💡 Puedes agregar más políticas específicas usando el editor de FAQs. Por ejemplo:
                </p>
                <ul className="text-sm text-muted-foreground mt-2 space-y-1 ml-4">
                  <li>• "¿Cuál es la política de reembolso?"</li>
                  <li>• "¿Qué sucede si llego tarde?"</li>
                  <li>• "¿Permiten mascotas en las instalaciones?"</li>
                </ul>
              </div>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full">
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Guardando...' : 'Guardar Políticas'}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};
