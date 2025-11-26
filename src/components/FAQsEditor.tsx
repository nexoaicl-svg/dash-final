import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { HelpCircle, Trash2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface FAQ {
  id: string;
  pregunta: string;
  respuesta: string;
  metadata: {
    tipo: string;
    fecha_creacion: string;
  };
}

interface FAQsEditorProps {
  organizacionId: string;
}

export const FAQsEditor = ({ organizacionId }: FAQsEditorProps) => {
  const [pregunta, setPregunta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadFAQs();
  }, [organizacionId]);

  const loadFAQs = async () => {
    try {
      const { data, error } = await supabase
        .from('base_conocimiento')
        .select('*')
        .eq('organizacion_id', organizacionId)
        .contains('metadata', { tipo: 'faq' })
        .order('pregunta', { ascending: true });

      if (error) throw error;
      setFaqs((data as unknown as FAQ[]) || []);
    } catch (error) {
      console.error('Error loading FAQs:', error);
      toast.error('Error al cargar FAQs');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!pregunta.trim() || !respuesta.trim()) {
      toast.error('Completa la pregunta y respuesta');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('base_conocimiento')
        .insert({
          organizacion_id: organizacionId,
          pregunta: pregunta.trim(),
          respuesta: respuesta.trim(),
          metadata: {
            tipo: 'faq',
            fecha_creacion: new Date().toISOString()
          }
        });

      if (error) throw error;

      toast.success('FAQ agregada al conocimiento');
      setPregunta('');
      setRespuesta('');
      loadFAQs();
    } catch (error) {
      console.error('Error saving FAQ:', error);
      toast.error('Error al guardar FAQ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('base_conocimiento')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('FAQ eliminada');
      loadFAQs();
    } catch (error) {
      console.error('Error deleting FAQ:', error);
      toast.error('Error al eliminar FAQ');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preguntas Frecuentes (FAQ)</CardTitle>
        <CardDescription>
          Agrega preguntas y respuestas para que tu IA las conozca
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Editor */}
        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
          <div className="space-y-2">
            <Label htmlFor="pregunta">Pregunta</Label>
            <Input
              id="pregunta"
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              placeholder="¿Cuál es el horario de atención?"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="respuesta">Respuesta</Label>
            <Textarea
              id="respuesta"
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
              placeholder="Atendemos de lunes a viernes de 9:00 a 18:00 horas..."
              rows={4}
            />
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            {saving ? 'Guardando...' : 'Agregar al Conocimiento'}
          </Button>
        </div>

        {/* FAQs List */}
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Cargando FAQs...
          </div>
        ) : faqs.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No hay FAQs agregadas aún
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">FAQs Guardadas</h4>
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-2">
                      <HelpCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm font-medium">{faq.pregunta}</p>
                    </div>
                    <p className="text-sm text-muted-foreground pl-6">
                      {faq.respuesta}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(faq.id)}
                    className="h-8 w-8 flex-shrink-0"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
