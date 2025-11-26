import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

interface Invitacion {
  id: string;
  email: string;
  rol: string;
  organizacion_id: string;
  estado: string;
  organizacion?: {
    nombre: string;
  };
}

const InvitacionEquipo = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [invitacion, setInvitacion] = useState<Invitacion | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  // Datos para registro
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const invitacionId = searchParams.get("id");
  const email = searchParams.get("email");

  useEffect(() => {
    loadInvitacion();
  }, [invitacionId, email]);

  const loadInvitacion = async () => {
    if (!invitacionId || !email) {
      toast({
        title: "Error",
        description: "Enlace de invitación inválido",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("invitaciones_equipo")
        .select(`
          *,
          organizacion:organizaciones(nombre)
        `)
        .eq("id", invitacionId)
        .eq("email", email.toLowerCase())
        .eq("estado", "pendiente")
        .single();

      if (error) throw error;

      if (!data) {
        toast({
          title: "Invitación no encontrada",
          description: "Esta invitación no existe, ya fue procesada o ha expirado",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      setInvitacion(data);
    } catch (error: any) {
      console.error("Error loading invitation:", error);
      toast({
        title: "Error",
        description: "No se pudo cargar la invitación",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAceptar = async () => {
    if (!invitacion) return;

    if (!nombreCompleto.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingresa tu nombre completo",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Error",
        description: "La contraseña debe tener al menos 6 caracteres",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);

    try {
      // Crear cuenta
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: invitacion.email,
        password: password,
        options: {
          data: {
            nombre_completo: nombreCompleto,
          },
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      });

      if (signUpError) throw signUpError;

      if (!authData.user) {
        throw new Error("No se pudo crear el usuario");
      }

      // Actualizar estado de invitación
      const { error: updateError } = await supabase
        .from("invitaciones_equipo")
        .update({ estado: "aceptada" })
        .eq("id", invitacion.id);

      if (updateError) throw updateError;

      toast({
        title: "¡Bienvenido!",
        description: "Tu cuenta ha sido creada exitosamente. Revisa tu email para confirmar tu cuenta.",
      });

      setTimeout(() => {
        navigate("/auth");
      }, 2000);
    } catch (error: any) {
      console.error("Error accepting invitation:", error);
      toast({
        title: "Error",
        description: error.message || "No se pudo aceptar la invitación",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleRechazar = async () => {
    if (!invitacion) return;

    setProcessing(true);

    try {
      const { error } = await supabase
        .from("invitaciones_equipo")
        .update({ estado: "cancelada" })
        .eq("id", invitacion.id);

      if (error) throw error;

      toast({
        title: "Invitación rechazada",
        description: "Has rechazado la invitación",
      });

      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error: any) {
      console.error("Error rejecting invitation:", error);
      toast({
        title: "Error",
        description: "No se pudo rechazar la invitación",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Cargando invitación...</p>
        </div>
      </div>
    );
  }

  if (!invitacion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Invitación no válida</CardTitle>
            <CardDescription>
              Esta invitación no existe o ya ha sido procesada.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/")} className="w-full">
              Volver al inicio
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Invitación al equipo</CardTitle>
          <CardDescription>
            Has sido invitado a unirte a <strong>{invitacion.organizacion?.nombre}</strong> como{" "}
            <strong>{invitacion.rol}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={invitacion.email}
              disabled
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre completo</Label>
            <Input
              id="nombre"
              type="text"
              placeholder="Tu nombre completo"
              value={nombreCompleto}
              onChange={(e) => setNombreCompleto(e.target.value)}
              disabled={processing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={processing}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar contraseña</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={processing}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              onClick={handleAceptar}
              disabled={processing}
              className="flex-1"
            >
              {processing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                "Aceptar y crear cuenta"
              )}
            </Button>
            <Button
              onClick={handleRechazar}
              disabled={processing}
              variant="outline"
              className="flex-1"
            >
              Rechazar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InvitacionEquipo;
