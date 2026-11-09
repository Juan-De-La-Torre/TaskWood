// ============================
// CU03 - Gestión de inventario
// ============================
if (!Sesion.token()) window.location.href = "inicio de sesion.html";

const btnNuevoProducto = document.getElementById("btnNuevoProducto");
const modal = document.getElementById("modalProducto");
const tituloModal = document.getElementById("tituloModal");
const btnCancelar = document.getElementById("btnCancelar");
const nombreProducto = document.getElementById("nombreProducto");
const categoriaProducto = document.getElementById("categoriaProducto");
const stockProducto = document.getElementById("stockProducto");
const stockMinimoProducto = document.getElementById("stockMinimoProducto");
const btnGuardarProducto = document.getElementById("btnGuardarProducto");
const listaProductos = document.getElementById("listaProductos");
const buscarProducto = document.getElementById("buscarProducto");
const filtroCategoria = document.getElementById("filtroCategoria");
const alertaStock = document.getElementById("alertaStock");
const usuarioActual = document.getElementById("usuarioActual");

let productos = [];
let idEditar = null;

const usuario = Sesion.usuario();
const puedeModificar = usuario && ["administrador", "inventario"].includes(usuario.rol);

usuarioActual.textContent = usuario ? usuario.nombre.slice(0, 2).toUpperCase() : "";
usuarioActual.title = "Cerrar sesión";
usuarioActual.addEventListener("click", Sesion.cerrar);
if (!puedeModificar) btnNuevoProducto.classList.add("oculto");

btnNuevoProducto.addEventListener("click", () => abrirModal());
btnCancelar.addEventListener("click", cerrarModal);
btnGuardarProducto.addEventListener("click", guardarProducto);
buscarProducto.addEventListener("input", renderizar);
filtroCategoria.addEventListener("change", renderizar);

// Delegación de eventos: no se inyecta JS en el HTML
listaProductos.addEventListener("click", (e) => {
    const boton = e.target.closest("button[data-accion]");
    if (!boton) return;
    const id = boton.dataset.id;
    if (boton.dataset.accion === "editar") editarProducto(id);
    if (boton.dataset.accion === "eliminar") eliminarProducto(id);
});

function abrirModal(producto = null) {
    idEditar = producto ? producto._id : null;
    tituloModal.textContent = producto ? "Editar Producto" : "Nuevo Producto";
    nombreProducto.value = producto ? producto.nombre : "";
    categoriaProducto.value = producto ? producto.categoria : categoriaProducto.options[0].value;
    stockProducto.value = producto ? producto.stock : "";
    stockMinimoProducto.value = producto ? producto.minimo : "";
    modal.classList.remove("oculto");
}

function cerrarModal() {
    modal.classList.add("oculto");
    idEditar = null;
}

async function cargarProductos() {
    const respuesta = await apiFetch("/productos");
    if (!respuesta.ok) return alert("No fue posible cargar los productos.");
    productos = await respuesta.json();
    renderizar();
}

async function guardarProducto() {
    if (nombreProducto.value.trim() === "") { alert("Debe ingresar el nombre del producto."); return nombreProducto.focus(); }
    if (stockProducto.value === "") { alert("Debe ingresar el stock."); return stockProducto.focus(); }
    if (stockMinimoProducto.value === "") { alert("Debe ingresar el stock mínimo."); return stockMinimoProducto.focus(); }

    const producto = {
        nombre: nombreProducto.value.trim(),
        categoria: categoriaProducto.value,
        stock: Number(stockProducto.value),
        minimo: Number(stockMinimoProducto.value)
    };

    const respuesta = await apiFetch(idEditar ? `/productos/${idEditar}` : "/productos", {
        method: idEditar ? "PUT" : "POST",
        body: JSON.stringify(producto)
    });

    if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        return alert((datos.errores || [datos.mensaje || "No fue posible guardar el producto."]).join("\n"));
    }
    cerrarModal();
    await cargarProductos();
}

function renderizar() {
    const texto = buscarProducto.value.toLowerCase();
    const categoria = filtroCategoria.value;
    listaProductos.innerHTML = "";

    for (const p of productos) {
        if (!p.nombre.toLowerCase().includes(texto)) continue;
        if (categoria !== "Todas" && p.categoria !== categoria) continue;

        const bajo = p.stock <= p.minimo;
        const acciones = puedeModificar
            ? `<button data-accion="editar" data-id="${escaparHTML(p._id)}">Editar</button>
               <button data-accion="eliminar" data-id="${escaparHTML(p._id)}">Eliminar</button>`
            : "";
        listaProductos.innerHTML += `
            <tr>
                <td>${escaparHTML(p.nombre)}</td>
                <td>${escaparHTML(p.categoria)}</td>
                <td>${p.stock}</td>
                <td>${p.minimo}</td>
                <td class="${bajo ? "estado-bajo" : "estado-disponible"}">${bajo ? "Stock Bajo" : "Disponible"}</td>
                <td>${acciones}</td>
            </tr>`;
    }

    const cantidadBajos = productos.filter((p) => p.stock <= p.minimo).length;
    alertaStock.textContent = cantidadBajos
        ? `⚠ Alerta: ${cantidadBajos} producto(s) por debajo del stock mínimo`
        : "Todos los productos están sobre el stock mínimo";
}

function editarProducto(id) {
    const producto = productos.find((p) => p._id === id);
    if (producto) abrirModal(producto);
}

async function eliminarProducto(id) {
    if (!confirm("¿Está seguro de eliminar este producto?")) return;
    const respuesta = await apiFetch(`/productos/${id}`, { method: "DELETE" });
    if (!respuesta.ok) return alert("No fue posible eliminar el producto.");
    await cargarProductos();
}

cargarProductos();
