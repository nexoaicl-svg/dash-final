import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MessageSquare, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PreguntaEntrenamiento {
  id: string;
  mensaje_usuario: string;
  respuesta_ideal: string | null;
  estado: string;
  creado_en: string;
}

interface EntrenamientoPreguntasProps {
  organizacionId: string;
}

export const EntrenamientoPreguntas = ({ organizacionId }: EntrenamientoPreguntasProps) => {
  const [preguntas, setPreguntas] = useState<PreguntaEntrenamiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [respuestas, setRespuestas] = useState<{ [key: string]: string }>({});
  const [saving, setSaving] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    loadPreguntas();
  }, [organizacionId]);

  const loadPreguntas = async () => {
    try {
      const { data, error } = await supabase
        .from('entrenamiento_ia')
        .select('*')
        .eq('organizacion_id', organizacionId)
        .eq('estado', 'pendiente')
        .order('creado_en', { ascending: false });

      if (error) throw error;
      setPreguntas(data as PreguntaEntrenamiento[] || []);
    } catch (error) {
      console.error('Error loading preguntas:', error);
      toast.error('Error al cargar preguntas de entrenamiento');
    } finally {
      setLoading(false);
    }
  };

  const handleEnsenar = async (pregunta: PreguntaEntrenamiento) => {
    const respuesta = respuestas[pregunta.id];
    
    if (!respuesta?.trim()) {
      toast.error('Escribe una respuesta antes de guardar');
      return;
    }

    setSaving({ ...saving, [pregunta.id]: true });
    try {
      // Guardar en base_conocimiento
      const { error: insertError } = await supabase
        .from('base_conocimiento')
        .insert({
          organizacion_id: organizacionId,
          pregunta: pregunta.mensaje_usuario,
          respuesta: respuesta.trim(),
          metadata: {
            tipo: 'entrenamiento',
            fecha_entrenamiento: new Date().toISOString(),
            pregunta_original_id: pregunta.id
          }
        });

      if (insertError) throw insertError;

      // Actualizar estado a 'revisado'
      const { error: updateError } = await supabase
        .from('entrenamiento_ia')
        .update({ 
          estado: 'revisado',
          respuesta_ideal: respuesta.trim()
        })
        .eq('id', pregunta.id);

      if (updateError) throw updateError;

      toast.success('Respuesta guardada y pregunta marcada como revisada');
      
      // Limpiar respuesta del estado
      const newRespuestas = { ...respuestas };
      delete newRespuestas[pregunta.id];
      setRespuestas(newRespuestas);
      
      loadPreguntas();
    } catch (error) {
      console.error('Error saving respuesta:', error);
      toast.error('Error al guardar respuesta');
    } finally {
      setSaving({ ...saving, [pregunta.id]: false });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Preguntas Difíciles</h2>
        <p className="text-muted-foreground">
          Enseña a tu IA cómo responder a preguntas que no pudo contestar correctamente
        </p>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-sm text-muted-foreground">
              Cargando preguntas...
            </div>
          </CardContent>
        </Card>
      ) : preguntas.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <div className="text-center space-y-2">
              <Check className="h-12 w-12 text-green-500 mx-auto" />
              <p className="text-sm font-medium">¡Todo al día!</p>
              <p className="text-sm text-muted-foreground">
                No hay preguntas pendientes de revisar
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {preguntas.map((pregunta) => (
            <Card key={pregunta.id} className="border-l-4 border-l-primary">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-base">
                      {pregunta.mensaje_usuario}
                    </CardTitle>
                    <CardDescription>
                      Recibida el {formatDate(pregunta.creado_en)}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`respuesta-${pregunta.id}`}>
                    Enséñale la respuesta correcta
                  </Label>
                  <Textarea
                    id={`respuesta-${pregunta.id}`}
                    value={respuestas[pregunta.id] || ''}
                    onChange={(e) =>
                      setRespuestas({ ...respuestas, [pregunta.id]: e.target.value })
                    }
                    placeholder="Escribe aquí cómo debería responder tu IA a esta pregunta..."
                    rows={4}
                  />
                </div>
                <Button
                  onClick={() => handleEnsenar(pregunta)}
                  disabled={saving[pregunta.id]}
                  className="w-full"
                >
                  {saving[pregunta.id] ? 'Guardando...' : 'Enseñar Respuesta'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
