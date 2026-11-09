// ============================
// Utilidades compartidas: API, sesión y seguridad
// ============================
// Si el frontend lo sirve el backend (despliegue) se usa el mismo origen.
// Si se abre como archivo o con Live Server (puertos 5500-5502) se apunta a localhost:3000.
const ENTORNO_LOCAL = window.location.protocol === "file:" || ["5500", "5501", "5502"].includes(window.location.port);
const API_URL = ENTORNO_LOCAL ? "http://localhost:3000" : "";

const Sesion = {
    guardar(token, usuario) {
        sessionStorage.setItem("tw_token", token);
        sessionStorage.setItem("tw_usuario", JSON.stringify(usuario));
    },
    token() { return sessionStorage.getItem("tw_token"); },
    usuario() { return JSON.parse(sessionStorage.getItem("tw_usuario") || "null"); },
    cerrar() {
        sessionStorage.clear();
        window.location.href = "inicio de sesion.html";
    }
};

// fetch que agrega el token y cierra sesión si el servidor responde 401
async function apiFetch(ruta, opciones = {}) {
    const respuesta = await fetch(API_URL + ruta, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...(Sesion.token() ? { Authorization: "Bearer " + Sesion.token() } : {}),
            ...(opciones.headers || {})
        }
    });
    if (respuesta.status === 401 && ruta !== "/auth/login") Sesion.cerrar();
    return respuesta;
}

// Evita XSS al insertar texto del usuario en innerHTML
function escaparHTML(texto) {
    return String(texto)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
