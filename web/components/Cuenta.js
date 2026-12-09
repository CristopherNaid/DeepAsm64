"use client";

// Inicio de sesión para guardar el historial en la nube (Supabase Auth).
import { useState } from "react";
import { LogIn, LogOut, UserPlus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useSesion } from "@/lib/sesion";

const GOOGLE = process.env.NEXT_PUBLIC_LOGIN_GOOGLE === "1";

export default function Cuenta() {
  const { usuario, listo, disponible } = useSesion();
  const [modo, setModo] = useState("entrar");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);

  if (!disponible) {
    return <p className="cuenta__nota">Las cuentas no están activas en este servidor. Tu historial se guarda en este dispositivo.</p>;
  }
  if (!listo) return null;

  if (usuario) {
    return (
      <div className="cuenta cuenta--dentro">
        <p>Sesión iniciada como <strong>{usuario.email}</strong>. Tus consultas y entrenamientos se guardan en tu cuenta.</p>
        <button type="button" className="boton-secundario" onClick={() => supabase.auth.signOut()}>
          <LogOut size={16} aria-hidden="true" /> Cerrar sesión
        </button>
      </div>
    );
  }

  async function enviar(e) {
    e.preventDefault();
    setOcupado(true); setMensaje("");
    const datos = { email: correo.trim(), password: clave };
    const { data, error } = modo === "entrar"
      ? await supabase.auth.signInWithPassword(datos)
      : await supabase.auth.signUp({ ...datos, options: { emailRedirectTo: window.location.origin } });
    setOcupado(false);
    if (error) {
      setMensaje(error.message.includes("Invalid login") ? "Correo o contraseña incorrectos." : error.message.includes("already") ? "Ese correo ya tiene cuenta. Usa «Entrar»." : `No se pudo: ${error.message}`);
      return;
    }
    if (modo === "crear" && !data.session) setMensaje("Cuenta creada. Revisa tu correo para confirmarla y luego entra.");
    setClave("");
  }

  async function conGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin } });
    if (error) setMensaje("El acceso con Google no está disponible ahora. Usa correo y contraseña.");
  }

  return (
    <form className="cuenta" onSubmit={enviar}>
      <p className="cuenta__titulo">{modo === "entrar" ? "Entra para guardar tu historial en la nube" : "Crea tu cuenta"}</p>
      <div className="cuenta__campos">
        <label>Correo<input type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} /></label>
        <label>Contraseña<input type="password" autoComplete={modo === "entrar" ? "current-password" : "new-password"} minLength={6} required value={clave} onChange={(e) => setClave(e.target.value)} /></label>
      </div>
      <div className="cuenta__acciones">
        <button type="submit" className="boton-principal" disabled={ocupado}>
          {modo === "entrar" ? <><LogIn size={16} aria-hidden="true" /> Entrar</> : <><UserPlus size={16} aria-hidden="true" /> Crear cuenta</>}
        </button>
        {GOOGLE && <button type="button" className="boton-secundario" onClick={conGoogle}>Entrar con Google</button>}
        <button type="button" className="enlace" onClick={() => { setModo(modo === "entrar" ? "crear" : "entrar"); setMensaje(""); }}>
          {modo === "entrar" ? "¿No tienes cuenta? Créala" : "Ya tengo cuenta"}
        </button>
      </div>
      {mensaje && <p className="cuenta__mensaje" role="status">{mensaje}</p>}
    </form>
  );
}
