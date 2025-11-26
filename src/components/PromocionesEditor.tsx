import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tag, Trash2, Plus, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Promocion {
  id: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  fecha_inicio: string | null;
  fecha_fin: string | null;
}

interface PromocionesEditorProps {
  organizacionId: string;
}

export const PromocionesEditor = ({ organizacionId }: PromocionesEditorProps) => {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [promociones, setPromociones] = useState<Promocion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPromociones();
  }, [organizacionId]);

  const loadPromociones = async () => {
    try {
      const { data, error } = await supabase
        .from('promociones')
        .select('*')
        .eq('organizacion_id', organizacionId)
        .eq('activo', true)
        .order('nombre', { ascending: true });

      if (error) throw error;
      setPromociones(data || []);
    } catch (error) {
      console.error('Error loading promociones:', error);
      toast.error('Error al cargar promociones');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!nombre.trim()) {
      toast.error('Ingresa el nombre de la promoción');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('promociones')
        .insert({
          organizacion_id: organizacionId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
          activo: true
        });

      if (error) throw error;

      toast.success('Promoción agregada');
      setNombre('');
      setDescripcion('');
      loadPromociones();
    } catch (error) {
      console.error('Error saving promocion:', error);
      toast.error('Error al guardar promoción');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('promociones')
        .update({ activo: false })
        .eq('id', id);

      if (error) throw error;

      toast.success('Promoción desactivada');
      loadPromociones();
    } catch (error) {
      console.error('Error deleting promocion:', error);
      toast.error('Error al desactivar promoción');
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Promociones Activas</CardTitle>
        <CardDescription>
          Define ofertas y promociones que tu IA puede mencionar
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Editor */}
        <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
          <div className="space-y-2">
            <Label htmlFor="nombre-promo">Nombre de la Promoción</Label>
            <Input
              id="nombre-promo"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: 20% descuento en primera sesión"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="desc-promo">Detalles de la Oferta</Label>
            <Textarea
              id="desc-promo"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe los términos y condiciones de la promoción..."
              rows={3}
            />
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            {saving ? 'Guardando...' : 'Agregar Promoción'}
          </Button>
        </div>

        {/* Promociones List */}
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Cargando promociones...
          </div>
        ) : promociones.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No hay promociones activas
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Promociones Guardadas</h4>
            {promociones.map((promo) => (
              <div
                key={promo.id}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-2">
                      <Tag className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{promo.nombre}</p>
                        {promo.descripcion && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {promo.descripcion}
                          </p>
                        )}
                        {(promo.fecha_inicio || promo.fecha_fin) && (
                          <div className="flex items-center gap-2 mt-2">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <p className="text-xs text-muted-foreground">
                              {promo.fecha_inicio && `Desde ${formatDate(promo.fecha_inicio)}`}
                              {promo.fecha_inicio && promo.fecha_fin && ' - '}
                              {promo.fecha_fin && `Hasta ${formatDate(promo.fecha_fin)}`}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                      Activa
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(promo.id)}
                      className="h-8 w-8 flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
