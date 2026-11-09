// ============================
// CU01 - Inicio de sesión
// ============================
const formulario = document.getElementById("loginForm");
const correo = document.getElementById("correo");
const password = document.getElementById("password");
const mensajeError = document.getElementById("mensajeError");
const verPassword = document.querySelector(".show");

function mostrarError(texto, campo) {
    mensajeError.textContent = texto;
    mensajeError.classList.remove("oculto");
    if (campo) campo.focus();
}

verPassword.addEventListener("click", () => {
    const visible = password.type === "text";
    password.type = visible ? "password" : "text";
    verPassword.textContent = visible ? "[ver]" : "[ocultar]";
});

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    mensajeError.classList.add("oculto");

    if (correo.value.trim() === "") return mostrarError("Debe ingresar un correo.", correo);
    if (password.value.trim() === "") return mostrarError("Debe ingresar una contraseña.", password);

    try {
        const respuesta = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ correo: correo.value.trim(), password: password.value })
        });
        const datos = await respuesta.json();
        if (!respuesta.ok) return mostrarError(datos.mensaje || "No fue posible iniciar sesión.");

        Sesion.guardar(datos.token, datos.usuario);
        window.location.href = "html2.html";
    } catch (error) {
        mostrarError("No hay conexión con el servidor.");
    }
});
