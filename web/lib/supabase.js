import { createClient } from "@supabase/supabase-js";

// Proyecto Supabase «deepasm64». La clave publicable es pública por diseño
// (Supabase la marca "safe to use in a browser"): los datos los protege RLS,
// cada usuario solo puede leer y escribir sus propias filas (supabase/esquema.sql).
// Las variables de entorno de Vercel, si existen, tienen prioridad.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fyrysqezsbvgsksythva.supabase.co";
const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_lFqkGU19hrDjkCL5DIqp5g_jHNTgfJK";

export const supabase = url && clave
  ? createClient(url, clave, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "deepasm64-sesion" } })
  : null;
