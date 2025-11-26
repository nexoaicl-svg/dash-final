import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, FileSpreadsheet, File as FileIcon, Trash2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ArchivoConocimiento {
  id: string;
  nombre_archivo: string;
  ruta_archivo: string;
  tipo_archivo: string;
  estado: 'pendiente' | 'procesado' | 'error';
  creado_en: string;
}

interface BibliotecaConocimientoProps {
  organizacionId: string;
}

const ALLOWED_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.csv', '.xls', '.xlsx'];

export const BibliotecaConocimiento = ({ organizacionId }: BibliotecaConocimientoProps) => {
  const [archivos, setArchivos] = useState<ArchivoConocimiento[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadArchivos();
  }, [organizacionId]);

  const loadArchivos = async () => {
    try {
      const { data, error } = await supabase
        .from('archivos_conocimiento')
        .select('*')
        .eq('organizacion_id', organizacionId)
        .order('creado_en', { ascending: false });

      if (error) throw error;
      setArchivos(data as ArchivoConocimiento[] || []);
    } catch (error) {
      console.error('Error loading files:', error);
      toast.error('Error al cargar archivos');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };

  const validateFile = (file: File): string | null => {
    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      return `Tipo de archivo no permitido. Solo se aceptan: ${ALLOWED_EXTENSIONS.join(', ')}`;
    }

    if (!ALLOWED_TYPES.includes(file.type) && file.type !== '') {
      return `Tipo de archivo no permitido: ${file.type}`;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return 'El archivo es demasiado grande. Máximo 10MB';
    }

    return null;
  };

  const handleFiles = async (files: FileList) => {
    const file = files[0];
    
    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploading(true);

    try {
      // Upload file to storage
      const filePath = `${organizacionId}/${Date.now()}_${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('base_conocimiento')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Insert record in database
      const { error: dbError } = await supabase
        .from('archivos_conocimiento')
        .insert({
          organizacion_id: organizacionId,
          nombre_archivo: file.name,
          ruta_archivo: filePath,
          tipo_archivo: file.type || 'application/octet-stream',
          estado: 'pendiente'
        });

      if (dbError) throw dbError;

      toast.success('Archivo subido exitosamente');
      loadArchivos();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Error al subir archivo');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (archivo: ArchivoConocimiento) => {
    try {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('base_conocimiento')
        .remove([archivo.ruta_archivo]);

      if (storageError) throw storageError;

      // Delete from database
      const { error: dbError } = await supabase
        .from('archivos_conocimiento')
        .delete()
        .eq('id', archivo.id);

      if (dbError) throw dbError;

      toast.success('Archivo eliminado');
      loadArchivos();
    } catch (error) {
      console.error('Error deleting file:', error);
      toast.error('Error al eliminar archivo');
    }
  };

  const getFileIcon = (tipoArchivo: string) => {
    if (tipoArchivo.includes('pdf')) return <FileText className="h-5 w-5 text-red-500" />;
    if (tipoArchivo.includes('spreadsheet') || tipoArchivo.includes('excel') || tipoArchivo.includes('csv')) {
      return <FileSpreadsheet className="h-5 w-5 text-green-500" />;
    }
    return <FileIcon className="h-5 w-5 text-blue-500" />;
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Procesando...</Badge>;
      case 'procesado':
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">Aprendido</Badge>;
      case 'error':
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">Error</Badge>;
      default:
        return <Badge variant="outline">{estado}</Badge>;
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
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
    <Card>
      <CardHeader>
        <CardTitle>Biblioteca de Conocimiento</CardTitle>
        <CardDescription>
          Sube PDFs, Excel o Documentos para que tu IA aprenda sobre tu negocio
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragActive ? 'border-primary bg-primary/5' : 'border-border'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_EXTENSIONS.join(',')}
            onChange={handleFileInput}
            className="hidden"
            id="file-upload"
          />
          <div className="flex flex-col items-center gap-3">
            <Upload className="h-10 w-10 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">
                Arrastra tu archivo aquí o{' '}
                <label htmlFor="file-upload" className="text-primary cursor-pointer hover:underline">
                  selecciona uno
                </label>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PDF, DOCX, TXT, CSV (máx. 10MB)
              </p>
            </div>
          </div>
        </div>

        {uploading && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            Subiendo archivo...
          </div>
        )}

        {/* Files List */}
        {loading ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            Cargando archivos...
          </div>
        ) : archivos.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            No hay archivos subidos aún
          </div>
        ) : (
          <div className="space-y-2">
            {archivos.map((archivo) => (
              <div
                key={archivo.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getFileIcon(archivo.tipo_archivo)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {archivo.nombre_archivo}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{formatDate(archivo.creado_en)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getEstadoBadge(archivo.estado)}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(archivo)}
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
