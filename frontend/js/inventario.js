// ============================
// ELEMENTOS
// ============================

const btnNuevoProducto = document.getElementById("btnNuevoProducto");
const modal = document.getElementById("modalProducto");
const btnCancelar = document.getElementById("btnCancelar");

const nombreProducto = document.getElementById("nombreProducto");
const categoriaProducto = document.getElementById("categoriaProducto");
const stockProducto = document.getElementById("stockProducto");
const stockMinimoProducto = document.getElementById("stockMinimoProducto");

const btnGuardarProducto = document.getElementById("btnGuardarProducto");

const listaProductos = document.getElementById("listaProductos");

const buscarProducto = document.getElementById("buscarProducto");

// ============================
// DATOS
// ============================

// Más adelante este índice desaparecerá
// cuando trabajemos con MongoDB (_id)

let indiceEditar = null;

// ============================
// EVENTOS
// ============================

btnNuevoProducto.addEventListener("click", abrirModal);
btnCancelar.addEventListener("click", cerrarModal);
btnGuardarProducto.addEventListener("click", guardarProducto);
buscarProducto.addEventListener("input", mostrarProductos);

// ============================
// FUNCIONES
// ============================

function abrirModal() {

    modal.classList.remove("oculto");

}

function cerrarModal() {

    modal.classList.add("oculto");

}

async function guardarProducto() {

    if (nombreProducto.value.trim() === "") {

        alert("Debe ingresar el nombre del producto.");
        nombreProducto.focus();
        return;

    }

    if (stockProducto.value === "") {

        alert("Debe ingresar el stock.");
        stockProducto.focus();
        return;

    }

    if (stockMinimoProducto.value === "") {

        alert("Debe ingresar el stock mínimo.");
        stockMinimoProducto.focus();
        return;

    }

    const producto = {

        nombre: nombreProducto.value.trim(),

        categoria: categoriaProducto.value,

        stock: Number(stockProducto.value),

        minimo: Number(stockMinimoProducto.value)

    };

    const respuesta = await fetch("http://localhost:3000/productos", {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify(producto)

    });

    if (!respuesta.ok) {

        alert("No fue posible guardar el producto.");
        return;

    }

    await mostrarProductos();

    limpiarFormulario();

    cerrarModal();

}

async function mostrarProductos() {

    const respuesta = await fetch("http://localhost:3000/productos");

    const productosServidor = await respuesta.json();

    listaProductos.innerHTML = "";

    const textoBusqueda = buscarProducto.value.toLowerCase();

    for (const [indice, producto] of productosServidor.entries()) {

        if (!producto.nombre.toLowerCase().includes(textoBusqueda)) {

            continue;

        }

        const estado = producto.stock <= producto.minimo

            ? "Stock Bajo"

            : "Disponible";

        listaProductos.innerHTML += `

            <tr>

                <td>${producto.nombre}</td>

                <td>${producto.categoria}</td>

                <td>${producto.stock}</td>

                <td>${producto.minimo}</td>

                <td class="${

                    producto.stock <= producto.minimo

                        ? "estado-bajo"

                        : "estado-disponible"

                }">

                    ${estado}

                </td>

                <td>

                    <button onclick="editarProducto(${indice})">

                        Editar

                    </button>

                    <button onclick="eliminarProducto(${indice})">

                        Eliminar

                    </button>

                </td>

            </tr>

        `;

    }

}

function eliminarProducto(indice) {

    alert("Esta función se implementará cuando conectemos MongoDB y la ruta DELETE.");

}

function editarProducto(indice) {

    alert("Esta función se implementará cuando conectemos MongoDB y la ruta PUT.");

}

function limpiarFormulario() {

    nombreProducto.value = "";

    categoriaProducto.selectedIndex = 0;

    stockProducto.value = "";

    stockMinimoProducto.value = "";

}

// Cargar productos al abrir la página

mostrarProductos();