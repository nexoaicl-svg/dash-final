import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { EmptyStateConversaciones } from "@/components/EmptyStateConversaciones";
import { ConversationFilters } from "@/components/conversaciones/ConversationFilters";
import { ConversationListItem } from "@/components/conversaciones/ConversationListItem";
import { ChatWindow } from "@/components/conversaciones/ChatWindow";
import { ContactPanel } from "@/components/conversaciones/ContactPanel";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Cliente {
  id: string;
  nombre: string | null;
  telefono: string | null;
  email: string | null;
}

interface Perfil {
  id: string;
  nombre_completo: string | null;
  email: string | null;
}

interface Label {
  id: string;
  name: string;
  color: string;
}

interface ConversationLabel {
  label_id: string;
  labels: Label;
}

interface ConversationAssignment {
  user_id: string;
  perfiles: Perfil | null;
}

interface Conversacion {
  id: string;
  cliente_id: string;
  canal: string | null;
  estado: string | null;
  fecha_actualizacion: string | null;
  ultimo_mensaje: string | null;
  ia_activa: boolean | null;
  etiquetas: string[] | null;
  thread_id_externo: string | null;
  clientes: Cliente | null;
  conversation_labels?: ConversationLabel[];
  conversation_assignments?: ConversationAssignment[];
  unread_count?: number;
}

interface Mensaje {
  id: string;
  contenido: string | null;
  rol: string | null;
  creado_en: string | null;
  conversacion_id: string | null;
}

const Mensajes = () => {
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [selectedConversacion, setSelectedConversacion] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [organizacionId, setOrganizacionId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  
  // Filtros
  const [searchQuery, setSearchQuery] = useState("");
  const [canalFilter, setCanalFilter] = useState("todos");
  const [asignacionFilter, setAsignacionFilter] = useState("todos");
  const [iaFilter, setIaFilter] = useState("todos");
  const [estadoFilter, setEstadoFilter] = useState("todos");
  const [soloNoLeidos, setSoloNoLeidos] = useState(false);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  
  const [teamMembers, setTeamMembers] = useState<Perfil[]>([]);
  const [availableLabels, setAvailableLabels] = useState<Label[]>([]);
  const { toast } = useToast();

  // Notificación de mensajes nuevos
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === "j" || e.key === "k") {
        e.preventDefault();
        const filteredConvs = getFilteredConversaciones();
        const currentIndex = filteredConvs.findIndex((c) => c.id === selectedConversacion);
        
        if (e.key === "j" && currentIndex < filteredConvs.length - 1) {
          setSelectedConversacion(filteredConvs[currentIndex + 1].id);
        } else if (e.key === "k" && currentIndex > 0) {
          setSelectedConversacion(filteredConvs[currentIndex - 1].id);
        }
      } else if (e.key === "Escape") {
        setSelectedConversacion(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [conversaciones, selectedConversacion]);

  // Get organization and user ID
  useEffect(() => {
    const fetchOrganizacion = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setCurrentUserId(user.id);

      const { data } = await supabase
        .from("perfiles")
        .select("organizacion_id")
        .eq("id", user.id)
        .single();

      if (data) {
        setOrganizacionId(data.organizacion_id);
      }
    };

    fetchOrganizacion();
  }, []);

  // Load team members
  useEffect(() => {
    if (!organizacionId) return;

    const loadTeam = async () => {
      const { data } = await supabase
        .from("perfiles")
        .select("id, nombre_completo, email")
        .eq("organizacion_id", organizacionId);
      
      setTeamMembers(data || []);
    };

    loadTeam();
  }, [organizacionId]);

  // Load available labels
  useEffect(() => {
    if (!organizacionId) return;

    const loadLabels = async () => {
      const { data } = await supabase
        .from("labels")
        .select("*")
        .eq("organizacion_id", organizacionId)
        .order("name");
      
      setAvailableLabels(data || []);
    };

    loadLabels();

    const channel = supabase
      .channel("labels-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "labels",
          filter: `organizacion_id=eq.${organizacionId}`,
        },
        () => {
          loadLabels();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [organizacionId]);

  // Load conversaciones
  useEffect(() => {
    if (!organizacionId) return;

    const loadConversaciones = async () => {
      const { data, error } = await supabase
        .from("conversaciones")
        .select(`
          *,
          clientes (
            id,
            nombre,
            telefono,
            email
          ),
          conversation_labels (
            label_id,
            labels:label_id (
              id,
              name,
              color
            )
          ),
          conversation_assignments (
            user_id
          )
        `)
        .eq("organizacion_id", organizacionId)
        .order("fecha_actualizacion", { ascending: false });

      if (error) {
        console.error("Error loading conversations:", error);
        toast({
          title: "Error",
          description: "No se pudieron cargar las conversaciones",
          variant: "destructive",
        });
        return;
      }

      // Load perfiles for assigned users & calculate unread count
      if (data) {
        const conversacionesConPerfiles = await Promise.all(
          data.map(async (conv) => {
            // Load perfiles for assignments
            let assignments = conv.conversation_assignments;
            if (assignments && assignments.length > 0) {
              const userIds = assignments.map((a: any) => a.user_id);
              const { data: perfiles } = await supabase
                .from("perfiles")
                .select("id, nombre_completo, email")
                .in("id", userIds);

              assignments = assignments.map((assignment: any) => ({
                user_id: assignment.user_id,
                perfiles: perfiles?.find((p) => p.id === assignment.user_id) || null,
              }));
            }

            // Calculate unread count (mensajes from user without agent response after)
            const { data: lastUserMessage } = await supabase
              .from("mensajes")
              .select("id, creado_en")
              .eq("conversacion_id", conv.id)
              .eq("rol", "user")
              .order("creado_en", { ascending: false })
              .limit(1)
              .single();

            let unreadCount = 0;
            if (lastUserMessage) {
              const { data: agentMessages } = await supabase
                .from("mensajes")
                .select("id")
                .eq("conversacion_id", conv.id)
                .in("rol", ["agent", "assistant"])
                .gt("creado_en", lastUserMessage.creado_en)
                .limit(1);

              if (!agentMessages || agentMessages.length === 0) {
                unreadCount = 1;
              }
            }

            return {
              ...conv,
              conversation_assignments: assignments,
              unread_count: unreadCount,
            };
          })
        );

        setConversaciones(conversacionesConPerfiles as any);
      }
    };

    loadConversaciones();

    const channel = supabase
      .channel("conversaciones-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "conversaciones",
          filter: `organizacion_id=eq.${organizacionId}`,
        },
        () => {
          loadConversaciones();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [organizacionId, toast]);

  // Load mensajes for selected conversacion
  useEffect(() => {
    if (!selectedConversacion) return;

    const loadMensajes = async () => {
      const { data, error } = await supabase
        .from("mensajes")
        .select("*")
        .eq("conversacion_id", selectedConversacion)
        .order("creado_en", { ascending: true });

      if (error) {
        toast({
          title: "Error",
          description: "No se pudieron cargar los mensajes",
          variant: "destructive",
        });
        return;
      }

      setMensajes(data || []);
    };

    loadMensajes();

    const channel = supabase
      .channel("mensajes-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensajes",
          filter: `conversacion_id=eq.${selectedConversacion}`,
        },
        (payload) => {
          loadMensajes();
          
          // Show notification if tab is not focused
          if (document.hidden && "Notification" in window && Notification.permission === "granted") {
            const mensaje = payload.new as Mensaje;
            if (mensaje.rol === "user") {
              const conv = conversaciones.find((c) => c.id === selectedConversacion);
              new Notification("Nuevo mensaje", {
                body: `${conv?.clientes?.nombre || "Cliente"}: ${mensaje.contenido?.slice(0, 50)}...`,
                icon: "/favicon.ico",
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedConversacion, toast, conversaciones]);

  const handleEnviarMensaje = async (content: string, type: "reply" | "private_note") => {
    if (!content.trim() || !selectedConversacion) return;

    const rol = type === "private_note" ? "private_note" : "agent";

    const { error: mensajeError } = await supabase.from("mensajes").insert({
      conversacion_id: selectedConversacion,
      contenido: content,
      rol: rol,
    });

    if (mensajeError) {
      toast({
        title: "Error",
        description: "No se pudo enviar el mensaje",
        variant: "destructive",
      });
      return;
    }

    await supabase
      .from("conversaciones")
      .update({ 
        fecha_actualizacion: new Date().toISOString(),
        ultimo_mensaje: type === "reply" ? content : undefined
      })
      .eq("id", selectedConversacion);
  };

  const handleToggleIA = async (checked: boolean) => {
    if (!selectedConversacion) return;

    const { error } = await supabase
      .from("conversaciones")
      .update({ ia_activa: checked })
      .eq("id", selectedConversacion);

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la IA",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: checked ? "IA Activada" : "IA Desactivada",
      description: checked 
        ? "La IA responderá automáticamente" 
        : "Modo solo humano activado",
    });
  };

  const handleEstadoChange = async (nuevoEstado: string) => {
    if (!selectedConversacion) return;

    const { error } = await supabase
      .from("conversaciones")
      .update({ estado: nuevoEstado })
      .eq("id", selectedConversacion);

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Estado actualizado",
      description: `Conversación marcada como ${nuevoEstado}`,
    });
  };

  const handleAsignarUsuario = async (userId: string) => {
    if (!selectedConversacion) return;

    const { error } = await supabase
      .from("conversation_assignments")
      .insert({
        conversation_id: selectedConversacion,
        user_id: userId,
      });

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo asignar el usuario",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Usuario asignado",
      description: "La conversación ha sido asignada correctamente",
    });
  };

  const handleCrearLabel = async (name: string, color: string) => {
    if (!name.trim() || !organizacionId) return;

    const { data, error } = await supabase
      .from("labels")
      .insert({
        organizacion_id: organizacionId,
        name: name.trim(),
        color: color,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo crear la etiqueta",
        variant: "destructive",
      });
      return;
    }

    if (data && selectedConversacion) {
      await handleAgregarLabel(data.id);
    }

    toast({
      title: "Etiqueta creada",
      description: "Nueva etiqueta disponible",
    });
  };

  const handleAgregarLabel = async (labelId: string) => {
    if (!selectedConversacion) return;

    const { error } = await supabase
      .from("conversation_labels")
      .insert({
        conversation_id: selectedConversacion,
        label_id: labelId,
      });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Advertencia",
          description: "Esta etiqueta ya está agregada",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "No se pudo agregar la etiqueta",
          variant: "destructive",
        });
      }
      return;
    }

    toast({
      title: "Etiqueta agregada",
      description: "La etiqueta se ha agregado correctamente",
    });
  };

  const handleEliminarLabel = async (labelId: string) => {
    if (!selectedConversacion) return;

    const { error } = await supabase
      .from("conversation_labels")
      .delete()
      .eq("conversation_id", selectedConversacion)
      .eq("label_id", labelId);

    if (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la etiqueta",
        variant: "destructive",
      });
    }
  };

  const handleLabelToggle = (labelId: string) => {
    setSelectedLabels((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]
    );
  };

  const getFilteredConversaciones = () => {
    return conversaciones.filter((conv) => {
      // Search filter
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        const matchesName = conv.clientes?.nombre?.toLowerCase().includes(searchLower);
        const matchesPhone = conv.clientes?.telefono?.toLowerCase().includes(searchLower);
        const matchesMessage = conv.ultimo_mensaje?.toLowerCase().includes(searchLower);
        
        if (!matchesName && !matchesPhone && !matchesMessage) {
          return false;
        }
      }

      // Canal filter
      if (canalFilter !== "todos" && conv.canal !== canalFilter) {
        return false;
      }

      // IA filter
      if (iaFilter === "activa" && !conv.ia_activa) {
        return false;
      }
      if (iaFilter === "inactiva" && conv.ia_activa) {
        return false;
      }

      // Estado filter
      if (estadoFilter !== "todos" && conv.estado !== estadoFilter) {
        return false;
      }

      // Asignación filter
      if (asignacionFilter === "mios") {
        const hasMyAssignment = conv.conversation_assignments?.some(
          (a) => a.user_id === currentUserId
        );
        if (!hasMyAssignment) return false;
      } else if (asignacionFilter === "sin-asignar") {
        if (conv.conversation_assignments && conv.conversation_assignments.length > 0) {
          return false;
        }
      } else if (asignacionFilter !== "todos") {
        // Specific user filter
        const hasUserAssignment = conv.conversation_assignments?.some(
          (a) => a.user_id === asignacionFilter
        );
        if (!hasUserAssignment) return false;
      }

      // Labels filter
      if (selectedLabels.length > 0) {
        const convLabelIds = conv.conversation_labels?.map((cl) => cl.label_id) || [];
        const hasAllSelectedLabels = selectedLabels.every((labelId) =>
          convLabelIds.includes(labelId)
        );
        if (!hasAllSelectedLabels) return false;
      }

      // Solo no leídos filter
      if (soloNoLeidos && (!conv.unread_count || conv.unread_count === 0)) {
        return false;
      }

      return true;
    });
  };

  const filteredConversaciones = getFilteredConversaciones();
  const selectedConversacionData = conversaciones.find(
    (c) => c.id === selectedConversacion
  );

  // Sort: unread first, then by fecha_actualizacion
  const sortedConversaciones = [...filteredConversaciones].sort((a, b) => {
    const aUnread = a.unread_count || 0;
    const bUnread = b.unread_count || 0;
    
    if (aUnread !== bUnread) {
      return bUnread - aUnread;
    }
    
    return (
      new Date(b.fecha_actualizacion || 0).getTime() -
      new Date(a.fecha_actualizacion || 0).getTime()
    );
  });

  if (conversaciones.length === 0) {
    return <EmptyStateConversaciones />;
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Filtros superiores */}
      <ConversationFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        canalFilter={canalFilter}
        onCanalChange={setCanalFilter}
        asignacionFilter={asignacionFilter}
        onAsignacionChange={setAsignacionFilter}
        iaFilter={iaFilter}
        onIaChange={setIaFilter}
        estadoFilter={estadoFilter}
        onEstadoChange={setEstadoFilter}
        soloNoLeidos={soloNoLeidos}
        onSoloNoLeidosChange={setSoloNoLeidos}
        selectedLabels={selectedLabels}
        onLabelToggle={handleLabelToggle}
        teamMembers={teamMembers}
        availableLabels={availableLabels}
        currentUserId={currentUserId}
      />

      {/* Layout principal */}
      <div className="flex-1 flex overflow-hidden">
        {/* Lista de conversaciones */}
        <div className="w-[380px] border-r flex flex-col bg-background">
          <div className="p-3 border-b">
            <h2 className="font-semibold">
              Conversaciones ({sortedConversaciones.length})
            </h2>
          </div>
          <ScrollArea className="flex-1">
            {sortedConversaciones.map((conv) => (
              <ConversationListItem
                key={conv.id}
                conversacion={conv}
                isSelected={selectedConversacion === conv.id}
                onClick={() => setSelectedConversacion(conv.id)}
              />
            ))}
          </ScrollArea>
        </div>

        {/* Chat window */}
        <div className="flex-1 flex flex-col">
          {selectedConversacion && selectedConversacionData ? (
            <ChatWindow
              conversacion={selectedConversacionData}
              mensajes={mensajes}
              onSendMessage={handleEnviarMensaje}
              onToggleIA={handleToggleIA}
              onEstadoChange={handleEstadoChange}
              onAsignarUsuario={handleAsignarUsuario}
              onAgregarLabel={handleAgregarLabel}
              onEliminarLabel={handleEliminarLabel}
              onCrearLabel={handleCrearLabel}
              teamMembers={teamMembers}
              availableLabels={availableLabels}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center space-y-2">
                <p className="text-lg">Selecciona una conversación</p>
                <p className="text-sm">
                  Usa atajos: <kbd className="px-2 py-1 bg-accent rounded">J</kbd>{" "}
                  <kbd className="px-2 py-1 bg-accent rounded">K</kbd> para navegar,{" "}
                  <kbd className="px-2 py-1 bg-accent rounded">ESC</kbd> para cerrar
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Contact panel */}
        {selectedConversacion && selectedConversacionData && (
          <div className="w-[320px] border-l bg-background">
            <ContactPanel
              clienteId={selectedConversacionData.cliente_id}
              currentConversationId={selectedConversacion}
              onConversationSelect={setSelectedConversacion}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Mensajes;
