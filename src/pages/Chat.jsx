
// Objetivo: Chat simple con filtro por área para usuarios y vista global para admin.


import React, { useEffect, useRef, useState } from "react";
// [Proceso] 1) Servicios para chat y sesión.
import { getMensajes, postMensaje } from "../services/MensajeService";
import { getSession } from "../services/AuthService";
import "../styles/Chat.css";

function Chat() {
  // [Proceso] 2) Leer sesión y derivar si es admin. Guardar área del usuario.
  const sesion = getSession();
  const esAdmin = sesion?.rol === "admin";
  const areaActualId = sesion?.areaId || "";

  // [Proceso] 3) Estados: lista de mensajes, autor, texto, banderas de carga/envío y ref del textarea.
  const [mensajes, setMensajes] = useState([]);
  const [autor, setAutor] = useState("");
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const textareaRef = useRef(null);

  // [Proceso] 4) Cargar mensajes al montar.
  useEffect(() => { cargar(); }, []);

  // [Proceso] 5) Autocompletar el autor con nombre+apellido o email de la sesión.
  useEffect(() => {
    if (sesion) {
      const nombre = [sesion.nombre, sesion.apellido].filter(Boolean).join(" ").trim();
      setAutor(nombre || sesion.email || "");
    }
  }, []);

  // [Proceso] 6) Obtener mensajes y filtrar por área si no es admin.
  async function cargar() {
    try {
      setCargando(true);
      const lista = await getMensajes();
      const datos = lista || [];
      setMensajes(esAdmin ? datos : datos.filter(m => String(m.areaId) === String(areaActualId)));
    } catch (e) {
      console.error("Error cargando chat:", e);
    } finally {
      setCargando(false);
    }
  }

  // [Proceso] 7) Enviar un mensaje: validar, postear y actualizar lista en memoria.
  async function enviar() {
    const a = autor.trim();
    const t = texto.trim();
    if (a === "" || t === "") { alert("Complete autor y mensaje."); return; }

    setEnviando(true);
    const nuevo = { autor: a, texto: t, fecha: new Date().toISOString(), areaId: areaActualId };
    try {
      const guardado = await postMensaje(nuevo);
      // Admin ve todo; user ve solo su área.
      if (esAdmin || String(guardado.areaId) === String(areaActualId)) {
        setMensajes((prev) => [guardado, ...prev]);
      }
      setTexto("");
      if (textareaRef.current) textareaRef.current.focus();
    } catch (e) {
      console.error("Error enviando mensaje:", e);
      alert("Error al enviar el mensaje");
    } finally {
      setEnviando(false);
    }
  }

  // [Proceso] 8) Enviar con Enter (Shift+Enter hace salto de línea).
  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  }

  // [Proceso] 9) Render: controles de envío + listado de mensajes.
  return (
    <div className="page chat">
      <h1>Chat</h1>

      <div className="panel-envio">
        <button onClick={cargar} disabled={cargando}>
          {cargando ? "Actualizando..." : "Actualizar"}
        </button>

        <div>
          <label>Autor</label><br />
          <input
            value={autor}
            onChange={(e) => setAutor(e.target.value)}
            placeholder="Tu nombre"
          />
        </div>

        <div>
          <label>Mensaje</label><br />
          <textarea
            ref={textareaRef}
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Escribe y presiona Enter para enviar (Shift+Enter para salto de línea)"
          />
        </div>

        <button onClick={enviar} disabled={enviando || autor.trim()==="" || texto.trim()===""}>
          {enviando ? "Enviando..." : "Enviar"}
        </button>
      </div>

      <hr />

      {cargando ? (
        <p>Cargando...</p>
      ) : mensajes.length === 0 ? (
        <p>No hay mensajes.</p>
      ) : (
        <ul className="chat-list">
          {mensajes.map((m) => (
            <li key={m.id} className="chat-item">
              <strong>{m.autor}</strong>{" "}
              <span className="fecha">({new Date(m.fecha).toLocaleString()})</span>
              <br />
              {m.texto}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Chat;













