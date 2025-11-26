export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      archivos_conocimiento: {
        Row: {
          creado_en: string | null
          estado: string | null
          id: string
          nombre_archivo: string
          organizacion_id: string | null
          ruta_archivo: string
          tipo_archivo: string | null
        }
        Insert: {
          creado_en?: string | null
          estado?: string | null
          id?: string
          nombre_archivo: string
          organizacion_id?: string | null
          ruta_archivo: string
          tipo_archivo?: string | null
        }
        Update: {
          creado_en?: string | null
          estado?: string | null
          id?: string
          nombre_archivo?: string
          organizacion_id?: string | null
          ruta_archivo?: string
          tipo_archivo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "archivos_conocimiento_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "archivos_conocimiento_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      base_conocimiento: {
        Row: {
          embedding: string | null
          id: string
          metadata: Json | null
          organizacion_id: string | null
          pregunta: string | null
          respuesta: string | null
        }
        Insert: {
          embedding?: string | null
          id?: string
          metadata?: Json | null
          organizacion_id?: string | null
          pregunta?: string | null
          respuesta?: string | null
        }
        Update: {
          embedding?: string | null
          id?: string
          metadata?: Json | null
          organizacion_id?: string | null
          pregunta?: string | null
          respuesta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "base_conocimiento_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "base_conocimiento_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      bloqueos_agenda: {
        Row: {
          creado_en: string | null
          fecha_fin: string
          fecha_inicio: string
          id: string
          motivo: string | null
          organizacion_id: string | null
          profesional_id: string | null
        }
        Insert: {
          creado_en?: string | null
          fecha_fin: string
          fecha_inicio: string
          id?: string
          motivo?: string | null
          organizacion_id?: string | null
          profesional_id?: string | null
        }
        Update: {
          creado_en?: string | null
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          motivo?: string | null
          organizacion_id?: string | null
          profesional_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bloqueos_agenda_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "bloqueos_agenda_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloqueos_agenda_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "dashboard_agenda_detalle"
            referencedColumns: ["recurso_id"]
          },
          {
            foreignKeyName: "bloqueos_agenda_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "profesionales"
            referencedColumns: ["id"]
          },
        ]
      }
      campanas_marketing: {
        Row: {
          cantidad_enviada: number | null
          creado_en: string | null
          estado: string | null
          id: string
          nombre_campana: string
          nombre_plantilla: string
          organizacion_id: string | null
          segmento_objetivo: string | null
        }
        Insert: {
          cantidad_enviada?: number | null
          creado_en?: string | null
          estado?: string | null
          id?: string
          nombre_campana: string
          nombre_plantilla: string
          organizacion_id?: string | null
          segmento_objetivo?: string | null
        }
        Update: {
          cantidad_enviada?: number | null
          creado_en?: string | null
          estado?: string | null
          id?: string
          nombre_campana?: string
          nombre_plantilla?: string
          organizacion_id?: string | null
          segmento_objetivo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campanas_marketing_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "campanas_marketing_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          calificacion: string | null
          canal_origen: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_contact_id: number | null
          creado_en: string
          email: string | null
          etiquetas: string[] | null
          id: string
          motivo_ultima_consulta: string | null
          nombre: string | null
          notas_crm: string | null
          notas_ia: string | null
          organizacion_id: string | null
          telefono: string | null
          ultima_interaccion: string | null
        }
        Insert: {
          calificacion?: string | null
          canal_origen?: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_contact_id?: number | null
          creado_en?: string
          email?: string | null
          etiquetas?: string[] | null
          id?: string
          motivo_ultima_consulta?: string | null
          nombre?: string | null
          notas_crm?: string | null
          notas_ia?: string | null
          organizacion_id?: string | null
          telefono?: string | null
          ultima_interaccion?: string | null
        }
        Update: {
          calificacion?: string | null
          canal_origen?: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_contact_id?: number | null
          creado_en?: string
          email?: string | null
          etiquetas?: string[] | null
          id?: string
          motivo_ultima_consulta?: string | null
          nombre?: string | null
          notas_crm?: string | null
          notas_ia?: string | null
          organizacion_id?: string | null
          telefono?: string | null
          ultima_interaccion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "clientes_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      config_agente: {
        Row: {
          actualizado_en: string | null
          datos_requeridos: Json | null
          instagram_connected_at: string | null
          instagram_page_id: string | null
          instagram_page_name: string | null
          instagram_token: string | null
          instagram_username: string | null
          instrucciones_modelo: string | null
          messenger_page_id: string | null
          messenger_token: string | null
          meta_phone_id: string | null
          meta_token: string | null
          meta_verify_token: string | null
          meta_waba_id: string | null
          modulo_agenda_activo: boolean | null
          modulo_atencion_activo: boolean | null
          modulo_seguimiento_activo: boolean | null
          modulo_ventas_activo: boolean | null
          nombre_bot: string | null
          organizacion_id: string
          politica_cancelacion: string | null
          telegram_bot_token: string | null
          tono_voz: string | null
          ventana_reserva_min_horas: number | null
        }
        Insert: {
          actualizado_en?: string | null
          datos_requeridos?: Json | null
          instagram_connected_at?: string | null
          instagram_page_id?: string | null
          instagram_page_name?: string | null
          instagram_token?: string | null
          instagram_username?: string | null
          instrucciones_modelo?: string | null
          messenger_page_id?: string | null
          messenger_token?: string | null
          meta_phone_id?: string | null
          meta_token?: string | null
          meta_verify_token?: string | null
          meta_waba_id?: string | null
          modulo_agenda_activo?: boolean | null
          modulo_atencion_activo?: boolean | null
          modulo_seguimiento_activo?: boolean | null
          modulo_ventas_activo?: boolean | null
          nombre_bot?: string | null
          organizacion_id: string
          politica_cancelacion?: string | null
          telegram_bot_token?: string | null
          tono_voz?: string | null
          ventana_reserva_min_horas?: number | null
        }
        Update: {
          actualizado_en?: string | null
          datos_requeridos?: Json | null
          instagram_connected_at?: string | null
          instagram_page_id?: string | null
          instagram_page_name?: string | null
          instagram_token?: string | null
          instagram_username?: string | null
          instrucciones_modelo?: string | null
          messenger_page_id?: string | null
          messenger_token?: string | null
          meta_phone_id?: string | null
          meta_token?: string | null
          meta_verify_token?: string | null
          meta_waba_id?: string | null
          modulo_agenda_activo?: boolean | null
          modulo_atencion_activo?: boolean | null
          modulo_seguimiento_activo?: boolean | null
          modulo_ventas_activo?: boolean | null
          nombre_bot?: string | null
          organizacion_id?: string
          politica_cancelacion?: string | null
          telegram_bot_token?: string | null
          tono_voz?: string | null
          ventana_reserva_min_horas?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "config_agente_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: true
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "config_agente_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: true
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      conversaciones: {
        Row: {
          canal: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_conversation_id: number | null
          cliente_id: string | null
          creado_en: string | null
          estado: string | null
          etiquetas: string[] | null
          fecha_actualizacion: string | null
          ia_activa: boolean | null
          id: string
          organizacion_id: string | null
          resumen_ia: string | null
          thread_id_externo: string | null
          ultimo_mensaje: string | null
        }
        Insert: {
          canal?: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_conversation_id?: number | null
          cliente_id?: string | null
          creado_en?: string | null
          estado?: string | null
          etiquetas?: string[] | null
          fecha_actualizacion?: string | null
          ia_activa?: boolean | null
          id?: string
          organizacion_id?: string | null
          resumen_ia?: string | null
          thread_id_externo?: string | null
          ultimo_mensaje?: string | null
        }
        Update: {
          canal?: Database["public"]["Enums"]["canal_origen"] | null
          chatwoot_conversation_id?: number | null
          cliente_id?: string | null
          creado_en?: string | null
          estado?: string | null
          etiquetas?: string[] | null
          fecha_actualizacion?: string | null
          ia_activa?: boolean | null
          id?: string
          organizacion_id?: string | null
          resumen_ia?: string | null
          thread_id_externo?: string | null
          ultimo_mensaje?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversaciones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "conversaciones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_assignments: {
        Row: {
          assigned_at: string | null
          conversation_id: string
          id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string | null
          conversation_id: string
          id?: string
          user_id: string
        }
        Update: {
          assigned_at?: string | null
          conversation_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_assignments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_labels: {
        Row: {
          conversation_id: string
          created_at: string | null
          label_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string | null
          label_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string | null
          label_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_labels_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_labels_label_id_fkey"
            columns: ["label_id"]
            isOneToOne: false
            referencedRelation: "labels"
            referencedColumns: ["id"]
          },
        ]
      }
      entrenamiento_ia: {
        Row: {
          creado_en: string | null
          estado: string | null
          id: string
          mensaje_usuario: string
          organizacion_id: string | null
          respuesta_ideal: string | null
        }
        Insert: {
          creado_en?: string | null
          estado?: string | null
          id?: string
          mensaje_usuario: string
          organizacion_id?: string | null
          respuesta_ideal?: string | null
        }
        Update: {
          creado_en?: string | null
          estado?: string | null
          id?: string
          mensaje_usuario?: string
          organizacion_id?: string | null
          respuesta_ideal?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entrenamiento_ia_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "entrenamiento_ia_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      historial_pagos: {
        Row: {
          creado_en: string | null
          estado: string
          fecha_pago: string
          id: string
          metodo_pago: string | null
          moneda: string
          monto: number
          notas: string | null
          organizacion_id: string
          plan_name: string
          stripe_payment_id: string | null
        }
        Insert: {
          creado_en?: string | null
          estado?: string
          fecha_pago?: string
          id?: string
          metodo_pago?: string | null
          moneda?: string
          monto: number
          notas?: string | null
          organizacion_id: string
          plan_name: string
          stripe_payment_id?: string | null
        }
        Update: {
          creado_en?: string | null
          estado?: string
          fecha_pago?: string
          id?: string
          metodo_pago?: string | null
          moneda?: string
          monto?: number
          notas?: string | null
          organizacion_id?: string
          plan_name?: string
          stripe_payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historial_pagos_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "historial_pagos_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      horarios: {
        Row: {
          apertura: string
          cierre: string
          dia_semana: number
          es_dia_libre: boolean | null
          id: string
          organizacion_id: string | null
        }
        Insert: {
          apertura: string
          cierre: string
          dia_semana: number
          es_dia_libre?: boolean | null
          id?: string
          organizacion_id?: string | null
        }
        Update: {
          apertura?: string
          cierre?: string
          dia_semana?: number
          es_dia_libre?: boolean | null
          id?: string
          organizacion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "horarios_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "horarios_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      invitaciones_equipo: {
        Row: {
          creado_en: string | null
          email: string
          estado: string | null
          id: string
          organizacion_id: string | null
          rol: string | null
        }
        Insert: {
          creado_en?: string | null
          email: string
          estado?: string | null
          id?: string
          organizacion_id?: string | null
          rol?: string | null
        }
        Update: {
          creado_en?: string | null
          email?: string
          estado?: string | null
          id?: string
          organizacion_id?: string | null
          rol?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitaciones_equipo_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "invitaciones_equipo_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      labels: {
        Row: {
          color: string
          created_at: string | null
          id: string
          name: string
          organizacion_id: string
        }
        Insert: {
          color?: string
          created_at?: string | null
          id?: string
          name: string
          organizacion_id: string
        }
        Update: {
          color?: string
          created_at?: string | null
          id?: string
          name?: string
          organizacion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "labels_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "labels_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          contenido: string | null
          conversacion_id: string | null
          creado_en: string | null
          id: string
          rol: string | null
          tokens_usados: number | null
        }
        Insert: {
          contenido?: string | null
          conversacion_id?: string | null
          creado_en?: string | null
          id?: string
          rol?: string | null
          tokens_usados?: number | null
        }
        Update: {
          contenido?: string | null
          conversacion_id?: string | null
          creado_en?: string | null
          id?: string
          rol?: string | null
          tokens_usados?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "conversaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      organizaciones: {
        Row: {
          creado_en: string | null
          id: string
          nombre: string
          periodo_fin: string | null
          plan_id: string | null
          plan_name: string | null
          rubro: string | null
          slug: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_id: string | null
          subscription_status: string | null
          timezone: string | null
          tipo_negocio: string | null
        }
        Insert: {
          creado_en?: string | null
          id?: string
          nombre: string
          periodo_fin?: string | null
          plan_id?: string | null
          plan_name?: string | null
          rubro?: string | null
          slug?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          timezone?: string | null
          tipo_negocio?: string | null
        }
        Update: {
          creado_en?: string | null
          id?: string
          nombre?: string
          periodo_fin?: string | null
          plan_id?: string | null
          plan_name?: string | null
          rubro?: string | null
          slug?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_id?: string | null
          subscription_status?: string | null
          timezone?: string | null
          tipo_negocio?: string | null
        }
        Relationships: []
      }
      perfiles: {
        Row: {
          email: string | null
          id: string
          nombre_completo: string | null
          organizacion_id: string | null
          rol: string | null
        }
        Insert: {
          email?: string | null
          id: string
          nombre_completo?: string | null
          organizacion_id?: string | null
          rol?: string | null
        }
        Update: {
          email?: string | null
          id?: string
          nombre_completo?: string | null
          organizacion_id?: string | null
          rol?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "perfiles_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      permission_audit_log: {
        Row: {
          accion: string
          creado_en: string
          id: string
          organizacion_id: string
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
          usuario_email: string | null
          usuario_id: string
        }
        Insert: {
          accion: string
          creado_en?: string
          id?: string
          organizacion_id: string
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
          usuario_email?: string | null
          usuario_id: string
        }
        Update: {
          accion?: string
          creado_en?: string
          id?: string
          organizacion_id?: string
          permission?: Database["public"]["Enums"]["permission_type"]
          role?: Database["public"]["Enums"]["app_role"]
          usuario_email?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permission_audit_log_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "permission_audit_log_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      profesionales: {
        Row: {
          activo: boolean | null
          creado_en: string | null
          especialidad: string | null
          id: string
          nombre: string
          organizacion_id: string | null
        }
        Insert: {
          activo?: boolean | null
          creado_en?: string | null
          especialidad?: string | null
          id?: string
          nombre: string
          organizacion_id?: string | null
        }
        Update: {
          activo?: boolean | null
          creado_en?: string | null
          especialidad?: string | null
          id?: string
          nombre?: string
          organizacion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profesionales_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "profesionales_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      promociones: {
        Row: {
          activo: boolean | null
          creado_en: string | null
          descripcion: string | null
          fecha_fin: string | null
          fecha_inicio: string | null
          id: string
          nombre: string
          organizacion_id: string | null
        }
        Insert: {
          activo?: boolean | null
          creado_en?: string | null
          descripcion?: string | null
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre: string
          organizacion_id?: string | null
        }
        Update: {
          activo?: boolean | null
          creado_en?: string | null
          descripcion?: string | null
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre?: string
          organizacion_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promociones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "promociones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      reservas: {
        Row: {
          agendado_por_ia: boolean | null
          canal_origen: Database["public"]["Enums"]["canal_origen"] | null
          cliente_id: string | null
          creado_en: string | null
          creado_por: Database["public"]["Enums"]["creador_recurso"]
          estado: Database["public"]["Enums"]["estado_cita"] | null
          fecha_fin: string
          fecha_inicio: string
          id: string
          notas: string | null
          organizacion_id: string | null
          profesional_id: string | null
          servicio_id: string | null
        }
        Insert: {
          agendado_por_ia?: boolean | null
          canal_origen?: Database["public"]["Enums"]["canal_origen"] | null
          cliente_id?: string | null
          creado_en?: string | null
          creado_por?: Database["public"]["Enums"]["creador_recurso"]
          estado?: Database["public"]["Enums"]["estado_cita"] | null
          fecha_fin: string
          fecha_inicio: string
          id?: string
          notas?: string | null
          organizacion_id?: string | null
          profesional_id?: string | null
          servicio_id?: string | null
        }
        Update: {
          agendado_por_ia?: boolean | null
          canal_origen?: Database["public"]["Enums"]["canal_origen"] | null
          cliente_id?: string | null
          creado_en?: string | null
          creado_por?: Database["public"]["Enums"]["creador_recurso"]
          estado?: Database["public"]["Enums"]["estado_cita"] | null
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          notas?: string | null
          organizacion_id?: string | null
          profesional_id?: string | null
          servicio_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "dashboard_agenda_detalle"
            referencedColumns: ["recurso_id"]
          },
          {
            foreignKeyName: "reservas_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "profesionales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservas_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          creado_en: string | null
          id: string
          organizacion_id: string
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          creado_en?: string | null
          id?: string
          organizacion_id: string
          permission: Database["public"]["Enums"]["permission_type"]
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          creado_en?: string | null
          id?: string
          organizacion_id?: string
          permission?: Database["public"]["Enums"]["permission_type"]
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "role_permissions_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      servicios: {
        Row: {
          activo: boolean | null
          color: string | null
          descripcion: string | null
          duracion_minutos: number | null
          id: string
          nombre: string
          organizacion_id: string | null
          precio: number | null
          requiere_seña: boolean | null
        }
        Insert: {
          activo?: boolean | null
          color?: string | null
          descripcion?: string | null
          duracion_minutos?: number | null
          id?: string
          nombre: string
          organizacion_id?: string | null
          precio?: number | null
          requiere_seña?: boolean | null
        }
        Update: {
          activo?: boolean | null
          color?: string | null
          descripcion?: string | null
          duracion_minutos?: number | null
          id?: string
          nombre?: string
          organizacion_id?: string | null
          precio?: number | null
          requiere_seña?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "servicios_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "servicios_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          creado_en: string | null
          id: string
          organizacion_id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          creado_en?: string | null
          id?: string
          organizacion_id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          creado_en?: string | null
          id?: string
          organizacion_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "user_roles_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      waiting_list: {
        Row: {
          cliente_id: string
          creado_en: string
          estado: string
          expira_en: string | null
          fecha_deseada: string
          fecha_hora_exacta: string | null
          id: string
          notificado_en: string | null
          organizacion_id: string
          profesional_id: string | null
          reserva_id_cancelada: string | null
          servicio_id: string | null
        }
        Insert: {
          cliente_id: string
          creado_en?: string
          estado?: string
          expira_en?: string | null
          fecha_deseada: string
          fecha_hora_exacta?: string | null
          id?: string
          notificado_en?: string | null
          organizacion_id: string
          profesional_id?: string | null
          reserva_id_cancelada?: string | null
          servicio_id?: string | null
        }
        Update: {
          cliente_id?: string
          creado_en?: string
          estado?: string
          expira_en?: string | null
          fecha_deseada?: string
          fecha_hora_exacta?: string | null
          id?: string
          notificado_en?: string | null
          organizacion_id?: string
          profesional_id?: string | null
          reserva_id_cancelada?: string | null
          servicio_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waiting_list_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiting_list_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "waiting_list_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiting_list_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "dashboard_agenda_detalle"
            referencedColumns: ["recurso_id"]
          },
          {
            foreignKeyName: "waiting_list_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "profesionales"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiting_list_reserva_id_cancelada_fkey"
            columns: ["reserva_id_cancelada"]
            isOneToOne: false
            referencedRelation: "dashboard_agenda_detalle"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiting_list_reserva_id_cancelada_fkey"
            columns: ["reserva_id_cancelada"]
            isOneToOne: false
            referencedRelation: "reservas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waiting_list_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      analytics_ai_performance: {
        Row: {
          citas_por_ia: number | null
          organizacion_id: string | null
          resolucion_ia: number | null
          total_chats: number | null
          total_mensajes: number | null
        }
        Relationships: [
          {
            foreignKeyName: "conversaciones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "conversaciones_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_funnel: {
        Row: {
          organizacion_id: string | null
          paso_1_contactos: number | null
          paso_2_calificados: number | null
          paso_3_agendados: number | null
          paso_4_clientes_reales: number | null
        }
        Relationships: [
          {
            foreignKeyName: "clientes_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "clientes_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_revenue: {
        Row: {
          ingresos_estimados: number | null
          mes: string | null
          organizacion_id: string | null
          origen_ia: number | null
          origen_manual: number | null
          total_citas: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_agenda_detalle: {
        Row: {
          agendado_por_ia: boolean | null
          cliente_nombre: string | null
          cliente_telefono: string | null
          estado: Database["public"]["Enums"]["estado_cita"] | null
          fecha_fin: string | null
          fecha_inicio: string | null
          id: string | null
          organizacion_id: string | null
          recurso_id: string | null
          recurso_nombre: string | null
          servicio_color: string | null
          servicio_nombre: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "dashboard_billing_info"
            referencedColumns: ["organizacion_id"]
          },
          {
            foreignKeyName: "reservas_organizacion_id_fkey"
            columns: ["organizacion_id"]
            isOneToOne: false
            referencedRelation: "organizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_billing_info: {
        Row: {
          nombre: string | null
          organizacion_id: string | null
          periodo_fin: string | null
          plan_name: string | null
          subscription_status: string | null
        }
        Insert: {
          nombre?: string | null
          organizacion_id?: string | null
          periodo_fin?: string | null
          plan_name?: string | null
          subscription_status?: string | null
        }
        Update: {
          nombre?: string | null
          organizacion_id?: string | null
          periodo_fin?: string | null
          plan_name?: string | null
          subscription_status?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_permission: {
        Args: {
          _org_id: string
          _permission: Database["public"]["Enums"]["permission_type"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _org_id: string
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      match_documents: {
        Args: {
          filter_organizacion_id: string
          match_count: number
          match_threshold: number
          query_embedding: string
        }
        Returns: {
          content: string
          id: string
          similarity: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "agente"
      canal_origen: "whatsapp" | "instagram" | "web" | "telefono"
      creador_recurso: "ia" | "humano_staff" | "cliente_web"
      estado_cita:
        | "pendiente"
        | "confirmada"
        | "reprogramada"
        | "cancelada"
        | "no_show"
        | "completada"
      permission_type:
        | "clientes_view"
        | "clientes_edit"
        | "clientes_delete"
        | "conversaciones_view"
        | "conversaciones_edit"
        | "conversaciones_delete"
        | "agenda_view"
        | "agenda_edit"
        | "agenda_delete"
        | "servicios_view"
        | "servicios_edit"
        | "servicios_delete"
        | "profesionales_view"
        | "profesionales_edit"
        | "profesionales_delete"
        | "entrenamiento_view"
        | "entrenamiento_edit"
        | "ia_config_view"
        | "ia_config_edit"
        | "canales_view"
        | "canales_edit"
        | "analitica_view"
        | "equipo_view"
        | "equipo_invite"
        | "equipo_manage"
        | "organizacion_view"
        | "organizacion_edit"
        | "organizacion_delete"
      tipo_rol_agente: "atencion" | "ventas" | "agenda" | "seguimiento"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "agente"],
      canal_origen: ["whatsapp", "instagram", "web", "telefono"],
      creador_recurso: ["ia", "humano_staff", "cliente_web"],
      estado_cita: [
        "pendiente",
        "confirmada",
        "reprogramada",
        "cancelada",
        "no_show",
        "completada",
      ],
      permission_type: [
        "clientes_view",
        "clientes_edit",
        "clientes_delete",
        "conversaciones_view",
        "conversaciones_edit",
        "conversaciones_delete",
        "agenda_view",
        "agenda_edit",
        "agenda_delete",
        "servicios_view",
        "servicios_edit",
        "servicios_delete",
        "profesionales_view",
        "profesionales_edit",
        "profesionales_delete",
        "entrenamiento_view",
        "entrenamiento_edit",
        "ia_config_view",
        "ia_config_edit",
        "canales_view",
        "canales_edit",
        "analitica_view",
        "equipo_view",
        "equipo_invite",
        "equipo_manage",
        "organizacion_view",
        "organizacion_edit",
        "organizacion_delete",
      ],
      tipo_rol_agente: ["atencion", "ventas", "agenda", "seguimiento"],
    },
  },
} as const
