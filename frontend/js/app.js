// ==========================
// ELEMENTOS DEL DOM
// ==========================
const formulario = document.getElementById("loginForm");
const correo = document.getElementById("correo");
const password = document.getElementById("password");
const mensajeError = document.getElementById("mensajeError");

// ==========================
// EVENTO DEL FORMULARIO
// ==========================
if (formulario) {

    formulario.addEventListener("submit", function (evento) {

        evento.preventDefault();

        // Oculta el mensaje anterior
        mensajeError.classList.add("oculto");

        // Obtener datos
        const correoIngresado = correo.value.trim();
        const passwordIngresada = password.value.trim();

        // Validaciones
        if (correoIngresado === "") {

            mensajeError.textContent = "Debe ingresar un correo.";
            mensajeError.classList.remove("oculto");
            correo.focus();
            return;
        }

        if (passwordIngresada === "") {

            mensajeError.textContent = "Debe ingresar una contraseña.";
            mensajeError.classList.remove("oculto");
            password.focus();
            return;
        }

        const usuario = "admin@taskwood.com";
        const clave = "123456";

        if (correoIngresado === usuario && passwordIngresada === clave) {

            alert("Bienvenido a Taskwood");
            window.location.href = "html2.html";

        } else {

            mensajeError.textContent = "Correo o contraseña incorrectos.";
            mensajeError.classList.remove("oculto");

        }

    });

}