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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      apartados_togas: {
        Row: {
          cantidad: number
          creado_en: string
          fecha: string
          grupo_id: string
          id: string
          toga_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          creado_en?: string
          fecha: string
          grupo_id: string
          id?: string
          toga_id: string
        }
        Update: {
          cantidad?: number
          creado_en?: string
          fecha?: string
          grupo_id?: string
          id?: string
          toga_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "apartados_togas_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apartados_togas_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "vista_pagos_pendientes"
            referencedColumns: ["grupo_id"]
          },
          {
            foreignKeyName: "apartados_togas_toga_id_fkey"
            columns: ["toga_id"]
            isOneToOne: false
            referencedRelation: "togas"
            referencedColumns: ["id"]
          },
        ]
      }
      cotizaciones: {
        Row: {
          creada_en: string
          estado: string
          grupo_id: string
          id: string
          total: number
        }
        ComputedFields: never
        Insert: {
          creada_en?: string
          estado?: string
          grupo_id: string
          id?: string
          total?: number
        }
        Update: {
          creada_en?: string
          estado?: string
          grupo_id?: string
          id?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "cotizaciones_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotizaciones_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "vista_pagos_pendientes"
            referencedColumns: ["grupo_id"]
          },
        ]
      }
      escuelas: {
        Row: {
          contacto: string | null
          creado_en: string
          id: string
          nombre: string
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          contacto?: string | null
          creado_en?: string
          id?: string
          nombre: string
          telefono?: string | null
        }
        Update: {
          contacto?: string | null
          creado_en?: string
          id?: string
          nombre?: string
          telefono?: string | null
        }
        Relationships: []
      }
      fotografos: {
        Row: {
          activo: boolean
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          id?: string
          nombre: string
        }
        Update: {
          activo?: boolean
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      grupos: {
        Row: {
          creado_en: string
          escuela_id: string
          estado: string
          fecha_evento: string | null
          id: string
          nombre: string
          num_alumnos: number
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          escuela_id: string
          estado?: string
          fecha_evento?: string | null
          id?: string
          nombre: string
          num_alumnos: number
        }
        Update: {
          creado_en?: string
          escuela_id?: string
          estado?: string
          fecha_evento?: string | null
          id?: string
          nombre?: string
          num_alumnos?: number
        }
        Relationships: [
          {
            foreignKeyName: "grupos_escuela_id_fkey"
            columns: ["escuela_id"]
            isOneToOne: false
            referencedRelation: "escuelas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos: {
        Row: {
          creado_en: string
          fecha: string
          grupo_id: string
          id: string
          monto: number
          nota: string | null
          perfil_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          fecha?: string
          grupo_id: string
          id?: string
          monto: number
          nota?: string | null
          perfil_id?: string | null
          tipo?: string
        }
        Update: {
          creado_en?: string
          fecha?: string
          grupo_id?: string
          id?: string
          monto?: number
          nota?: string | null
          perfil_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pagos_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagos_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "vista_pagos_pendientes"
            referencedColumns: ["grupo_id"]
          },
          {
            foreignKeyName: "pagos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          creado_en: string
          id: string
          nombre: string
          rol: Database["public"]["Enums"]["rol_usuario"]
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          id: string
          nombre: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Update: {
          creado_en?: string
          id?: string
          nombre?: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
        }
        Relationships: []
      }
      servicios: {
        Row: {
          activo: boolean
          id: string
          nombre: string
          opcional: boolean
          por_alumno: boolean
          precio: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          id?: string
          nombre: string
          opcional?: boolean
          por_alumno?: boolean
          precio: number
        }
        Update: {
          activo?: boolean
          id?: string
          nombre?: string
          opcional?: boolean
          por_alumno?: boolean
          precio?: number
        }
        Relationships: []
      }
      servicios_cotizados: {
        Row: {
          cantidad: number
          cotizacion_id: string
          id: string
          precio_unitario: number
          servicio_id: string
          subtotal: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad: number
          cotizacion_id: string
          id?: string
          precio_unitario: number
          servicio_id: string
          subtotal?: never
        }
        Update: {
          cantidad?: number
          cotizacion_id?: string
          id?: string
          precio_unitario?: number
          servicio_id?: string
          subtotal?: never
        }
        Relationships: [
          {
            foreignKeyName: "servicios_cotizados_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicios_cotizados_servicio_id_fkey"
            columns: ["servicio_id"]
            isOneToOne: false
            referencedRelation: "servicios"
            referencedColumns: ["id"]
          },
        ]
      }
      sesiones: {
        Row: {
          creada_en: string
          estado: string
          fecha: string
          fotografo_id: string
          grupo_id: string
          hora: string
          id: string
          perfil_id: string | null
        }
        ComputedFields: never
        Insert: {
          creada_en?: string
          estado?: string
          fecha: string
          fotografo_id: string
          grupo_id: string
          hora: string
          id?: string
          perfil_id?: string | null
        }
        Update: {
          creada_en?: string
          estado?: string
          fecha?: string
          fotografo_id?: string
          grupo_id?: string
          hora?: string
          id?: string
          perfil_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sesiones_fotografo_id_fkey"
            columns: ["fotografo_id"]
            isOneToOne: false
            referencedRelation: "fotografos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sesiones_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sesiones_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "vista_pagos_pendientes"
            referencedColumns: ["grupo_id"]
          },
          {
            foreignKeyName: "sesiones_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      togas: {
        Row: {
          cantidad_total: number
          color: string
          id: string
          talla: string
        }
        ComputedFields: never
        Insert: {
          cantidad_total: number
          color: string
          id?: string
          talla: string
        }
        Update: {
          cantidad_total?: number
          color?: string
          id?: string
          talla?: string
        }
        Relationships: []
      }
    }
    Views: {
      vista_pagos_pendientes: {
        Row: {
          contacto: string | null
          grupo: string | null
          grupo_id: string | null
          saldo: number | null
          telefono: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      vista_sesiones_proximas: {
        Row: {
          contacto: string | null
          fecha: string | null
          fotografo: string | null
          grupo: string | null
          hora: string | null
          sesion_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      es_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      saldo_grupo: { Args: { p_grupo_id: string }; Returns: number }
    }
    Enums: {
      rol_usuario: "administrador" | "vendedor"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      rol_usuario: ["administrador", "vendedor"],
    },
  },
} as const
