

// Objetivo: Barra de navegación superior con enlaces condicionales
//           según sesión (user/admin) y botón "Salir".


import React from "react";
import { Link, useNavigate } from "react-router-dom";
// [Proceso] 1) Importamos utilidades de sesión para saber si hay usuario logueado.
import { getSession, clearSession } from "../services/AuthService";
import "../styles/Navbar.css";

function Navbar() {
  // [Proceso] 2) useNavigate para cambiar de ruta por código.
  const navigate = useNavigate();

  // [Proceso] 3) Leer sesión actual y obtener el rol (user/admin).
  const sesion = getSession();
  const rol = sesion?.rol;

  // [Proceso] 4) Cerrar sesión: limpiar storage y redirigir a Home.
  function salir() {
    clearSession();
    navigate("/Home");
  }

  // [Proceso] 5) Render: enlaces públicos y privados según haya sesión y rol.
  return (
    <nav className="navbar">
      <strong className="nav-brand">Plataforma de Evaluación de Bienestar Laboral</strong>

      <div className="nav-links">
        <Link to="/Home">Home</Link>{" | "}
        <Link to="/Acerca">Acerca</Link>{" | "}
        <Link to="/Contacto">Contacto</Link>{" | "}

        {/* [Proceso] Si hay sesión mostramos enlaces funcionales. */}
        {sesion ? (
          <>
            <Link to="/Encuesta">Encuesta</Link>{" | "}
            <Link to="/Recomendaciones">Recomendaciones</Link>{" | "}
            <Link to="/Chat">Chat</Link>{" | "}

            {/* [Proceso] Para "admin" añadimos rutas de administración. */}
            {rol === "admin" && (
              <>
                <Link to="/Reportes">Reportes</Link>{" | "}
                <Link to="/CompararAreas">Comparar Áreas</Link>{" | "}
                <Link to="/AdminAreas">Admin Áreas</Link>{" | "}
                <Link to="/AdminPreguntas">Admin Preguntas</Link>{" | "}
                <Link to="/AdminUsuarios">Admin Usuarios</Link>{" | "}
              </>
            )}
          </>
        ) : (
          // [Proceso] Si NO hay sesión, mostramos Login y Registro.
          <>
            <Link to="/Login">Login</Link>{" | "}
            <Link to="/Register">Registro</Link>{" | "}
          </>
        )}
      </div>

      {/* [Proceso] Mostrar en la esquina el email actual y botón "Salir" si hay sesión */}
      {sesion && (
        <div className="nav-session">
          <span className="nav-user">({sesion.email})</span>
          <button onClick={salir}>Salir</button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;










