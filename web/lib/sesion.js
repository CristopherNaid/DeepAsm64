"use client";

// Cuenta del usuario (Supabase Auth con correo y contraseña, o Google si está activado)
// e historial personal. Sin cuenta, el historial se guarda solo en este dispositivo.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const CLAVE_LOCAL = "deepasm64-historial";

export function useSesion() {
  const [usuario, setUsuario] = useState(null);
  const [listo, setListo] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setUsuario(data.session?.user ?? null); setListo(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUsuario(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  return { usuario, listo, disponible: Boolean(supabase) };
}

function leerLocal() {
  try { return JSON.parse(localStorage.getItem(CLAVE_LOCAL) || "[]"); } catch { return []; }
}
function escribirLocal(lista) {
  try { localStorage.setItem(CLAVE_LOCAL, JSON.stringify(lista.slice(0, 30))); } catch {}
}

// Guarda una consulta: en Supabase si hay sesión; si no, en el navegador.
export async function guardarConsulta({ pregunta, respuesta_ia, articulos, ciclos }) {
  const fila = { pregunta, respuesta_ia: respuesta_ia || null, articulos, ciclos: ciclos ?? null };
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const { error } = await supabase.from("historial_consultas").insert(fila);
      if (!error) return "nube";
    }
  }
  escribirLocal([{ ...fila, creado_en: new Date().toISOString(), tipo: "consulta" }, ...leerLocal()]);
  return "local";
}

export async function guardarEntrenamiento(fila) {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) await supabase.from("historial_entrenamientos").insert(fila);
}

export async function leerHistorial() {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      const [c, e] = await Promise.all([
        supabase.from("historial_consultas").select("*").order("creado_en", { ascending: false }).limit(30),
        supabase.from("historial_entrenamientos").select("*").order("creado_en", { ascending: false }).limit(20),
      ]);
      return { origen: "nube", consultas: c.data || [], entrenamientos: e.data || [], error: c.error || e.error };
    }
  }
  return { origen: "local", consultas: leerLocal(), entrenamientos: [] };
}

export async function borrarHistorialLocal() { escribirLocal([]); }
