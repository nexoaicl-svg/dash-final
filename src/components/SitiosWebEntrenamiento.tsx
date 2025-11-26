import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Globe, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SitioWeb {
  id: string;
  pregunta: string;
  respuesta: string;
  metadata: {
    tipo: string;
    url: string;
    fecha_escaneo: string;
  };
}

interface SitiosWebEntrenamientoProps {
  organizacionId: string;
}

export const SitiosWebEntrenamiento = ({ organizacionId }: SitiosWebEntrenamientoProps) => {
  const [url, setUrl] = useState("");
  const [sitios, setSitios] = useState<SitioWeb[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    loadSitios();
  }, [organizacionId]);

  const loadSitios = async () => {
    try {
      const { data, error } = await supabase
        .from('base_conocimiento')
        .select('*')
        .eq('organizacion_id', organizacionId)
        .contains('metadata', { tipo: 'sitio_web' })
        .order('pregunta', { ascending: true });

      if (error) throw error;
      setSitios((data as unknown as SitioWeb[]) || []);
    } catch (error) {
      console.error('Error loading sitios:', error);
      toast.error('Error al cargar sitios web');
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async () => {
    if (!url.trim()) {
      toast.error('Ingresa una URL válida');
      return;
    }

    // Validate URL format
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch {
      toast.error('URL no válida. Ej: www.clinicadental.com');
      return;
    }

    setScanning(true);
    try {
      const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
      
      // Check if already exists
      const exists = sitios.some(s => s.metadata.url === normalizedUrl);
      if (exists) {
        toast.error('Este sitio web ya fue agregado');
        setScanning(false);
        return;
      }

      const { error } = await supabase
        .from('base_conocimiento')
        .insert({
          organizacion_id: organizacionId,
          pregunta: `Sitio web: ${normalizedUrl}`,
          respuesta: 'Contenido del sitio web pendiente de procesar',
          metadata: {
            tipo: 'sitio_web',
            url: normalizedUrl,
            fecha_escaneo: new Date().toISOString()
          }
        });

      if (error) throw error;

      toast.success('Sitio web agregado. El contenido se procesará automáticamente.');
      setUrl('');
      loadSitios();
    } catch (error) {
      console.error('Error scanning website:', error);
      toast.error('Error al agregar sitio web');
    } finally {
      setScanning(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('base_conocimiento')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Sitio web eliminado');
      loadSitios();
    } catch (error) {
      console.error('Error deleting sitio:', error);
      toast.error('Error al eliminar sitio web');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sitios Web</CardTitle>
        <CardDescription>
          La IA aprenderá del contenido de estos sitios web
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* URL Input */}
        <div className="flex gap-2">
          <Input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="www.clinicadental.com"
            onKeyDown={(e) => e.key === 'Enter' && handleScan()}
            disabled={scanning}
          />
          <Button onClick={handleScan} disabled={scanning}>
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Escaneando...
              </>
            ) : (
              'Escanear y Aprender'
            )}
          </Button>
        </div>

        {/* Sitios List */}
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Cargando sitios web...
          </div>
        ) : sitios.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No hay sitios web agregados aún
          </div>
        ) : (
          <div className="space-y-2">
            {sitios.map((sitio) => (
              <div
                key={sitio.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Globe className="h-5 w-5 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {sitio.metadata.url}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Agregado el {formatDate(sitio.metadata.fecha_escaneo)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                    Aprendido
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(sitio.id)}
                    className="h-8 w-8"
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
