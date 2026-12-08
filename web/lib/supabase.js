import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Cliente de solo lectura (clave anon). Las escrituras las hace el puente en AWS.
export const supabase = url && clave ? createClient(url, clave) : null;
