import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";

/**
 * Punto único de acceso a Supabase desde el navegador.
 *
 * Antes este módulo construía su propio cliente leyendo VITE_SUPABASE_URL y
 * VITE_SUPABASE_PUBLISHABLE_KEY. Vite reemplaza esas variables en el momento de compilar,
 * de modo que la versión publicada quedaba sin ellas y la aplicación fallaba con el
 * mensaje "Falta configurar la conexión con Supabase." aunque la vista previa funcionara.
 *
 * Ahora se reutiliza el cliente que Lovable mantiene generado en integrations/supabase/client.ts,
 * que ya trae la URL del proyecto y la llave publicable. Esa llave está diseñada para viajar
 * al navegador, no otorga acceso por sí sola, lo que protege los datos son las políticas de
 * seguridad por fila de la base de datos. Usar un solo cliente evita además que dos instancias
 * compitan por la misma sesión guardada en el navegador.
 */
export function getSupabase(): SupabaseClient<Database> {
  return supabase;
}
