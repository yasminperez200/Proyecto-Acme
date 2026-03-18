/* ---------- INICIALIZACIÓN ---------- */

document.addEventListener("DOMContentLoaded", function(){

    mostrarCotizaciones();
    cargarClientesSelect();

    const btnGenerar = document.getElementById("btn-generar-cotizacion");
    const btnBuscar = document.getElementById("btn-buscar-cotizacion");

    if(btnGenerar){
        btnGenerar.addEventListener("click", generarCotizacion);
    }

    if(btnBuscar){
        btnBuscar.addEventListener("click", buscarCotizacion);
    }

    if (document.getElementById('total-productos-count')) {
        inicializarDashboard();
    }

    inicializarCatalogos();

});

// --- LLAVES ÚNICAS PARA TODO EL PROYECTO ---
const KEYS = {
    PRODUCTOS: 'inventarioACME',
    ORDENES: 'ordenesACME',
    COTIZACIONES: 'cotizacionesACME',
    CLIENTES: 'clientesACME',
    PROVEEDORES: 'proveedoresACME',
    CATEGORIAS: 'categoriasACME'
};

// ==========================================
// FUNCIONES DE ALMACENAMIENTO PARA CATÁLOGOS
// ==========================================

function obtenerCategorias(){
    return JSON.parse(localStorage.getItem(KEYS.CATEGORIAS)) || [];
}

function guardarCategorias(lista){
    localStorage.setItem(KEYS.CATEGORIAS, JSON.stringify(lista));
}

function obtenerClientes(){
    return JSON.parse(localStorage.getItem(KEYS.CLIENTES)) || [];
}

function guardarClientes(lista){
    localStorage.setItem(KEYS.CLIENTES, JSON.stringify(lista));
}

function obtenerProveedores(){
    return JSON.parse(localStorage.getItem(KEYS.PROVEEDORES)) || [];
}

function guardarProveedores(lista){
    localStorage.setItem(KEYS.PROVEEDORES, JSON.stringify(lista));
}

// ==========================================
// RENDERIZADO DE TABLAS DE CATÁLOGOS - AGREGADO
// ==========================================

function renderizarTablaCategorias(){
    const tabla = document.getElementById("tabla-categorias");
    if(!tabla) return;
    
    const categorias = obtenerCategorias();
    tabla.innerHTML = "";
    
    categorias.forEach(cat => {
        const fila = document.createElement("tr");
        fila.dataset.id = cat.id;
        fila.innerHTML = `
            <td>${cat.nombre}</td>
            <td>
                <button class="btn btn-small btn-edit" onclick="editarFila(this)">Editar</button>
                <button class="btn btn-small btn-delete" onclick="eliminarFilaCatalogo(this, 'categoria')">Eliminar</button>
            </td>
        `;
        tabla.appendChild(fila);
    });
}

function renderizarTablaClientes(){
    const tabla = document.getElementById("tabla-clientes");
    if(!tabla) return;
    
    const clientes = obtenerClientes();
    tabla.innerHTML = "";
    
    clientes.forEach(cli => {
        const fila = document.createElement("tr");
        fila.dataset.id = cli.id;
        fila.innerHTML = `
            <td>${cli.nombre} ${cli.apellido || ''}</td>
            <td>${cli.email}</td>
            <td>
                <button class="btn btn-small btn-edit" onclick="editarFila(this)">Editar</button>
                <button class="btn btn-small btn-delete" onclick="eliminarFilaCatalogo(this, 'cliente')">Eliminar</button>
            </td>
        `;
        tabla.appendChild(fila);
    });
}

function renderizarTablaProveedores(){
    const tabla = document.getElementById("tabla-proveedores");
    if(!tabla) return;
    
    const proveedores = obtenerProveedores();
    tabla.innerHTML = "";
    
    proveedores.forEach(prov => {
        const fila = document.createElement("tr");
        fila.dataset.id = prov.id;
        fila.innerHTML = `
            <td>${prov.nombre} ${prov.apellido || ''}</td>
            <td>${prov.email}</td>
            <td>
                <button class="btn btn-small btn-edit" onclick="editarFila(this)">Editar</button>
                <button class="btn btn-small btn-delete" onclick="eliminarFilaCatalogo(this, 'proveedor')">Eliminar</button>
            </td>
        `;
        tabla.appendChild(fila);
    });
}

// ==========================================
// FUNCIÓN MAESTRA PARA INICIALIZAR CATÁLOGOS - AGREGADO
// ==========================================

function inicializarCatalogos(){
    renderizarTablaCategorias();
    renderizarTablaClientes();
    renderizarTablaProveedores();
    
    // Inicializar event listeners de catálogos
    inicializarEventListenersCatalogos();
}

// ==========================================
// ELIMINAR CON PERSISTENCIA - AGREGADO
// ==========================================

function eliminarFilaCatalogo(btn, tipo){
    if(!confirm('¿Está seguro de que desea eliminar este elemento?')) return;
    
    const fila = btn.closest('tr');
    const id = parseInt(fila.dataset.id);
    
    // Animación de eliminación
    fila.style.transition = 'opacity 0.3s, transform 0.3s';
    fila.style.opacity = '0';
    fila.style.transform = 'translateX(-20px)';
    
    setTimeout(function() {
        // Eliminar del localStorage según tipo
        if(tipo === 'categoria'){
            const lista = obtenerCategorias().filter(c => c.id !== id);
            guardarCategorias(lista);
            renderizarTablaCategorias();
        } else if(tipo === 'cliente'){
            const lista = obtenerClientes().filter(c => c.id !== id);
            guardarClientes(lista);
            renderizarTablaClientes();
            // Actualizar dashboard si existe
            const txtCli = document.getElementById('total-clientes-count');
            if(txtCli) txtCli.textContent = lista.length;
        } else if(tipo === 'proveedor'){
            const lista = obtenerProveedores().filter(p => p.id !== id);
            guardarProveedores(lista);
            renderizarTablaProveedores();
            // Actualizar dashboard si existe
            const txtProv = document.getElementById('total-proveedores-count');
            if(txtProv) txtProv.textContent = lista.length;
        }
    }, 300);
}

// ==========================================
// EVENT LISTENERS DE CATÁLOGOS - AGREGADO/MODIFICADO
// ==========================================

function inicializarEventListenersCatalogos(){
    
    /* AGREGAR CATEGORÍA */
    const btnCategoria = document.getElementById("btn-add-categoria");
    if(btnCategoria){
        // Remover listener anterior si existe (para evitar duplicados)
        const nuevoBtn = btnCategoria.cloneNode(true);
        btnCategoria.parentNode.replaceChild(nuevoBtn, btnCategoria);
        
        nuevoBtn.addEventListener("click", function(){
            const nombre = document.getElementById("cat-nombre").value.trim();
            
            if(nombre === ""){
                alert("Ingrese el nombre de la categoría");
                return;
            }

            let categorias = obtenerCategorias();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-categorias"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                categorias = categorias.map(c => c.id === idEditar ? {...c, nombre} : c);
                filaEditando = null;
                this.textContent = "+ Agregar Categoría";
            } else {
                // MODO CREACIÓN
                const nuevaCat = {
                    id: Date.now(),
                    nombre: nombre
                };
                categorias.push(nuevaCat);
            }
            
            guardarCategorias(categorias);
            renderizarTablaCategorias();
            document.getElementById("cat-nombre").value = "";
        });
    }

    /* AGREGAR CLIENTE */
    const btnCliente = document.getElementById("btn-add-cliente");
    if(btnCliente){
        // Remover listener anterior si existe
        const nuevoBtn = btnCliente.cloneNode(true);
        btnCliente.parentNode.replaceChild(nuevoBtn, btnCliente);
        
        nuevoBtn.addEventListener("click", function(){
            const nombre = document.getElementById("cliente-nombre").value.trim();
            const apellido = document.getElementById("cliente-apellido").value.trim();
            const direccion = document.getElementById("cliente-direccion").value.trim();
            const email = document.getElementById("cliente-email").value.trim();
            const telefono = document.getElementById("cliente-telefono").value.trim();
            
            if(nombre === "" || email === ""){
                alert("Complete los datos obligatorios del cliente (Nombre y Email)");
                return;
            }

            let clientes = obtenerClientes();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-clientes"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                clientes = clientes.map(c => c.id === idEditar ? {
                    ...c, nombre, apellido, direccion, email, telefono
                } : c);
                filaEditando = null;
                this.textContent = "+ Agregar Cliente";
            } else {
                // MODO CREACIÓN
                const nuevoCli = {
                    id: Date.now(),
                    nombre: nombre,
                    apellido: apellido,
                    direccion: direccion,
                    email: email,
                    telefono: telefono
                };
                clientes.push(nuevoCli);
            }
            
            guardarClientes(clientes);
            renderizarTablaClientes();
            
            // Limpiar formulario
            document.getElementById("cliente-nombre").value = "";
            document.getElementById("cliente-apellido").value = "";
            document.getElementById("cliente-direccion").value = "";
            document.getElementById("cliente-email").value = "";
            document.getElementById("cliente-telefono").value = "";
            
            // Actualizar dashboard si existe
            const txtCli = document.getElementById('total-clientes-count');
            if(txtCli) txtCli.textContent = clientes.length;
            
            alert("Cliente guardado con éxito");
        });
    }

    /* AGREGAR PROVEEDOR */
    const btnProveedor = document.getElementById("btn-add-proveedor");
    if(btnProveedor){
        // Remover listener anterior si existe
        const nuevoBtn = btnProveedor.cloneNode(true);
        btnProveedor.parentNode.replaceChild(nuevoBtn, btnProveedor);
        
        nuevoBtn.addEventListener("click", function(){
            const nombre = document.getElementById("prov-nombre").value.trim();
            const apellido = document.getElementById("prov-apellido").value.trim();
            const direccion = document.getElementById("prov-direccion").value.trim();
            const email = document.getElementById("prov-email").value.trim();
            const telefono = document.getElementById("prov-telefono").value.trim();
            
            if(nombre === "" || email === ""){
                alert("Complete los datos obligatorios del proveedor (Nombre y Email)");
                return;
            }

            let proveedores = obtenerProveedores();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-proveedores"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                proveedores = proveedores.map(p => p.id === idEditar ? {
                    ...p, nombre, apellido, direccion, email, telefono
                } : p);
                filaEditando = null;
                this.textContent = "+ Agregar Proveedor";
            } else {
                // MODO CREACIÓN
                const nuevoProv = {
                    id: Date.now(),
                    nombre: nombre,
                    apellido: apellido,
                    direccion: direccion,
                    email: email,
                    telefono: telefono
                };
                proveedores.push(nuevoProv);
            }
            
            guardarProveedores(proveedores);
            renderizarTablaProveedores();
            
            // Limpiar formulario
            document.getElementById("prov-nombre").value = "";
            document.getElementById("prov-apellido").value = "";
            document.getElementById("prov-direccion").value = "";
            document.getElementById("prov-email").value = "";
            document.getElementById("prov-telefono").value = "";
            
            // Actualizar dashboard si existe
            const txtProv = document.getElementById('total-proveedores-count');
            if(txtProv) txtProv.textContent = proveedores.length;
            
            alert("Proveedor guardado con éxito");
        });
    }
}

/**
 * Función para seleccionar rol y navegar al dashboard correspondiente
 * @param {string} rol
 */
function seleccionarRol(rol) {
    if (!rol) {
        alert('Por favor seleccione un rol');
        return;
    }
    
    sessionStorage.setItem('rolSeleccionado', rol);
    window.location.href = 'login.html';
}


/**
 * Función para eliminar una fila de la tabla (genérica - se mantiene para compatibilidad)
 * @param {HTMLElement} btn
 */
function eliminarFila(btn) {
    if (!confirm('¿Está seguro de que desea eliminar este elemento?')) {
        return;
    }
    var fila = btn.closest('tr');
    
    if (fila) {
        // Eliminar la fila con animación
        fila.style.transition = 'opacity 0.3s, transform 0.3s';
        fila.style.opacity = '0';
        fila.style.transform = 'translateX(-20px)';
        
        setTimeout(function() {
            fila.remove();
        }, 300);
    }
}

// Inicialización cuando el DOM está listo
var forms = document.querySelectorAll('form');
    forms.forEach(function(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Requerimiento 2: Validación de campos (ejemplo con nombre y cantidad)
            const nombre = form.querySelector('[name="nombre"]')?.value;
            const cantidad = form.querySelector('[name="cantidad"]')?.value;

            if (!nombre || !cantidad) {
                alert('Todos los campos son obligatorios'); // Validación 
                return;
            }

            // Requerimiento 3: CRUD - Create
            const nuevoProducto = { id: Date.now(), nombre: nombre, cantidad: cantidad };
            const inventario = obtenerInventario();
            inventario.push(nuevoProducto);
            guardarInventario(inventario);

            alert('Producto guardado con éxito en ACME');
            form.reset();
            location.reload(); // Recargar para ver los cambios en la tabla
        });
    });

// --- FUNCIONES DE ALMACENAMIENTO (JSON + LocalStorage) ---
function obtenerInventario() {
    const datos = localStorage.getItem('inventarioACME');
    return datos ? JSON.parse(datos) : [];
}

function guardarInventario(lista) {
    localStorage.setItem('inventarioACME', JSON.stringify(lista));
}

// --- GESTIÓN DE INTERFAZ ---
function actualizarInterfaz() {
    const inventario = obtenerInventario();
    const cuerpoTabla = document.getElementById('tabla-cuerpo-productos');
    const selectVerificar = document.getElementById('verificar-select');

    if (cuerpoTabla) {
        cuerpoTabla.innerHTML = "";
        inventario.forEach(producto => {
            const fila = `
                <tr>
                    <td>${producto.codigo}</td>
                    <td>${producto.nombre}</td>
                    <td>${producto.categoria}</td>
                    <td>${producto.cantidad}</td>
                    <td>
                        <button class="btn-icon" title="Editar" onclick="prepararEdicion(${producto.id})">✏️</button>
                        <button class="btn-icon" title="Eliminar" onclick="eliminarProducto(${producto.id})">🗑️</button>
                    </td>
                </tr>`;
            cuerpoTabla.insertAdjacentHTML('beforeend', fila);
        });
    }

    if (selectVerificar) {
        selectVerificar.innerHTML = '<option value="">Seleccionar producto</option>';
        inventario.forEach(producto => {
            const opcion = document.createElement('option');
            opcion.value = producto.nombre;
            opcion.textContent = producto.nombre;
            selectVerificar.appendChild(opcion);
        });
    }
}
// --- FUNCIONES PARA EL DASHBOARD DINÁMICO ---

// 1. Obtener y mostrar el total de productos y categorías
function mostrarResumenProductos() {
    const productos = obtenerInventario();
    const categorias = obtenerCategorias(); // MODIFICADO: usar función correcta
    
    const txtProd = document.getElementById('total-productos-count');
    const txtCat = document.getElementById('total-categorias-count');
    
    if (txtProd) txtProd.textContent = productos.length;
    if (txtCat) txtCat.textContent = categorias.length;
}

// 2. Obtener y mostrar el total de clientes
function mostrarResumenClientes() {
    const clientes = obtenerClientes(); // MODIFICADO: usar función correcta
    const txtCli = document.getElementById('total-clientes-count');
    if (txtCli) txtCli.textContent = clientes.length;
}

// 3. Obtener y mostrar el total de proveedores
function mostrarResumenProveedores() {
    const proveedores = obtenerProveedores(); // MODIFICADO: usar función correcta
    const txtProv = document.getElementById('total-proveedores-count');
    if (txtProv) txtProv.textContent = proveedores.length;
}

// 4. Filtrar y mostrar productos con stock bajo (Menos de 10 unidades por ejemplo)
function mostrarProductosBajoStock() {
    const productos = obtenerInventario();
    const tabla = document.getElementById('tabla-bajo-stock-body');
    if (!tabla) return;

    // Filtramos productos que tengan menos de 10 unidades
    const productosBajos = productos.filter(p => parseInt(p.cantidad) < 10);
    
    tabla.innerHTML = ""; // Limpiar datos por defecto
    
    if (productosBajos.length === 0) {
        tabla.innerHTML = "<tr><td colspan='4'>✅ Stock óptimo en todos los productos</td></tr>";
        return;
    }

    productosBajos.forEach(p => {
        tabla.innerHTML += `
            <tr style="background-color: #fff4f4;">
                <td>${p.codigo}</td>
                <td>${p.nombre}</td>
                <td style="color: red; font-weight: bold;">${p.cantidad}</td>
                <td>10</td>
            </tr>`;
    });
}

// 5. FUNCIÓN MAESTRA: Carga todo el Dashboard
function inicializarDashboard() {
    mostrarResumenProductos();
    mostrarResumenClientes();
    mostrarResumenProveedores();
    mostrarProductosBajoStock();
}






// --- ACCIONES DEL CRUD ---
function eliminarProducto(id) {
    if (!confirm('¿Está seguro de que desea eliminar este producto de ACME?')) return;
    let inventario = obtenerInventario().filter(p => p.id !== id);
    guardarInventario(inventario);
    actualizarInterfaz();
}

function prepararEdicion(id) {
    const producto = obtenerInventario().find(p => p.id === id);
    if (producto) {
        document.getElementById('prod-codigo').value = producto.codigo;
        document.getElementById('prod-nombre').value = producto.nombre;
        document.getElementById('prod-categoria').value = producto.categoria;
        document.getElementById('prod-cantidad').value = producto.cantidad;
        sessionStorage.setItem('idEditando', id);
        alert("Modifique los datos y presione 'Guardar Producto' para actualizar.");
    }
}

function verificarDisponibilidad() {
    const nombreBuscado = document.getElementById('verificar-select').value;
    const producto = obtenerInventario().find(p => p.nombre === nombreBuscado);
    const infoContenedor = document.getElementById('resultado-disponibilidad');

    if (producto) {
        infoContenedor.innerHTML = `
            <p><strong>Estado para: ${producto.nombre}</strong></p>
            <p>Cantidad: ${producto.cantidad} unidades</p>
            <p style="color: ${producto.cantidad > 0 ? 'green' : 'red'}">
                ${producto.cantidad > 0 ? 'Disponible' : 'Agotado'}
            </p>`;
    } else {
        alert("Selecciona un producto de la lista.");
    }
}

// --- INICIALIZACIÓN Y EVENTOS ---
document.addEventListener('DOMContentLoaded', function() {
    actualizarInterfaz();

    const btnGuardar = document.getElementById('btn-guardar-acme');
    if (btnGuardar) {
        btnGuardar.addEventListener('click', function() {
            const codigo = document.getElementById('prod-codigo').value;
            const nombre = document.getElementById('prod-nombre').value;
            const categoria = document.getElementById('prod-categoria').value;
            const cantidad = document.getElementById('prod-cantidad').value;

            if (!codigo || !nombre || !cantidad) {
                alert("Por favor, llene Código, Nombre y Cantidad.");
                return;
            }

            let inventario = obtenerInventario();
            const idEditando = sessionStorage.getItem('idEditando');

            if (idEditando) {
                // UPDATE
                inventario = inventario.map(p => p.id == idEditando ? 
                    {...p, codigo, nombre, categoria, cantidad} : p);
                sessionStorage.removeItem('idEditando');
            } else {
                // CREATE
                inventario.push({ id: Date.now(), codigo, nombre, categoria, cantidad });
            }

            guardarInventario(inventario);
            actualizarInterfaz();
            alert("Operación exitosa en el inventario.");
            // Limpiar campos
            document.querySelectorAll('.form-control').forEach(i => i.value = "");
        });
    }

    const btnVerificar = document.getElementById('btn-verificar');
    if (btnVerificar) btnVerificar.addEventListener('click', verificarDisponibilidad);
});

// --- FUNCIONES DE ALMACENAMIENTO PARA ÓRDENES ---
function obtenerOrdenes() {
    const datos = localStorage.getItem('ordenesACME');
    return datos ? JSON.parse(datos) : []; // Uso de JSON estándar [cite: 17]
}

function guardarOrdenes(lista) {
    localStorage.setItem('ordenesACME', JSON.stringify(lista)); // Persistencia local [cite: 11, 14]
}

// --- RENDERIZADO DE LA TABLA DE ÓRDENES ---
function actualizarInterfazOrdenes() {
    const ordenes = obtenerOrdenes();
    const cuerpoTabla = document.getElementById('tabla-cuerpo-ordenes');
    if (!cuerpoTabla) return;

    cuerpoTabla.innerHTML = "";
    
    // Actualizar Estadísticas
    document.getElementById('stat-total').textContent = ordenes.length;
    const pendientes = ordenes.filter(o => o.estado === 'Pendiente').length;
    document.getElementById('stat-pendientes').textContent = pendientes;

    ordenes.forEach(orden => {
        const fila = `
            <tr>
                <td>${orden.idOrden}</td>
                <td>${orden.cliente}</td>
                <td>${orden.responsable}</td>
                <td>${orden.metodoPago}</td>
                <td><span class="badge ${orden.estado === 'Pendiente' ? 'badge-pending' : 'badge-completed'}">${orden.estado}</span></td>
                <td>
                    <button class="btn-icon" onclick="prepararEdicionOrden(${orden.id})">✏️</button>
                    <button class="btn-icon" onclick="eliminarOrden(${orden.id})">🗑️</button>
                </td>
            </tr>`;
        cuerpoTabla.insertAdjacentHTML('beforeend', fila);
    });
}

// --- ACCIONES DEL CRUD ---
function eliminarOrden(id) {
    if (!confirm('¿Desea eliminar esta orden de ACME?')) return;
    let ordenes = obtenerOrdenes().filter(o => o.id !== id);
    guardarOrdenes(ordenes);
    actualizarInterfazOrdenes();
}




// ==========================================
// 3. GESTIÓN DE ÓRDENES (CRUD + FILTROS)
// ==========================================

function actualizarInterfazOrdenes() {
    const ordenes = obtenerOrdenes();
    renderizarTablaOrdenes(ordenes);
    
    // Actualizar estadísticas si existen los elementos
    const totalElem = document.getElementById('stat-total');
    const pendientesElem = document.getElementById('stat-pendientes');
    if (totalElem) totalElem.textContent = ordenes.length;
    if (pendientesElem) pendientesElem.textContent = ordenes.filter(o => o.estado === 'Pendiente').length;
}

function renderizarTablaOrdenes(lista) {
    const cuerpo = document.getElementById('tabla-cuerpo-ordenes');
    if (!cuerpo) return;
    
    cuerpo.innerHTML = "";
    lista.forEach(o => {
        cuerpo.innerHTML += `
            <tr>
                <td>${o.idOrden}</td>
                <td>${o.cliente}</td>
                <td>${o.responsable}</td>
                <td>${o.metodoPago}</td>
                <td><span class="badge ${o.estado === 'Pendiente' ? 'badge-pending' : 'badge-completed'}">${o.estado}</span></td>
                <td>
                    <button class="btn-icon" title="Editar" onclick="prepararEdicionOrden(${o.id})">✏️</button>
                    <button class="btn-icon" title="Eliminar" onclick="eliminarOrden(${o.id})">🗑️</button>
                </td>
            </tr>`;
    });
}

// Lógica para Filtrar en tiempo real
function aplicarFiltros() {
    const busqueda = document.getElementById('filtro-cliente').value.toLowerCase();
    const todas = obtenerOrdenes();
    const filtradas = todas.filter(o => 
        o.cliente.toLowerCase().includes(busqueda) || 
        o.idOrden.toLowerCase().includes(busqueda)
    );
    renderizarTablaOrdenes(filtradas);
}

// Guardar o Actualizar Orden
document.getElementById('btn-guardar-orden')?.addEventListener('click', function() {
    const idVis = document.getElementById('ord-id-visual').value;
    const cli = document.getElementById('ord-cliente').value;
    const res = document.getElementById('ord-responsable').value;
    const pag = document.getElementById('ord-pago').value;
    const est = document.getElementById('ord-estado').value;

    if (!cli || !res) {
        alert("Por favor, llena el nombre del cliente y el responsable.");
        return;
    }

    let ordenes = obtenerOrdenes();
    const idEditando = sessionStorage.getItem('idOrdenEditando');

    if (idEditando) {
        // Modo Edición
        ordenes = ordenes.map(o => o.id == idEditando ? 
            { ...o, idOrden: idVis, cliente: cli, responsable: res, metodoPago: pag, estado: est } : o
        );
        sessionStorage.removeItem('idOrdenEditando');
        document.getElementById('btn-guardar-orden').textContent = "Guardar Orden";
    } else {
        // Modo Creación
        ordenes.push({
            id: Date.now(),
            idOrden: idVis || "ORD-" + Math.floor(Math.random() * 999),
            cliente: cli,
            responsable: res,
            metodoPago: pag,
            estado: est
        });
    }

    guardarOrdenes(ordenes);
    actualizarInterfazOrdenes();
    
    // Limpiar formulario
    document.getElementById('ord-id-visual').value = "";
    document.getElementById('ord-cliente').value = "";
    document.getElementById('ord-responsable').value = "";
    alert("Proceso completado con éxito en ACME.");
});

function prepararEdicionOrden(id) {
    const orden = obtenerOrdenes().find(o => o.id === id);
    if (orden) {
        document.getElementById('ord-id-visual').value = orden.idOrden;
        document.getElementById('ord-cliente').value = orden.cliente;
        document.getElementById('ord-responsable').value = orden.responsable;
        document.getElementById('ord-pago').value = orden.metodoPago;
        document.getElementById('ord-estado').value = orden.estado;
        
        sessionStorage.setItem('idOrdenEditando', id);
        document.getElementById('btn-guardar-orden').textContent = "Actualizar Orden";
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function eliminarOrden(id) {
    if (!confirm('¿Seguro que desea eliminar esta orden?')) return;
    const nuevas = obtenerOrdenes().filter(o => o.id !== id);
    guardarOrdenes(nuevas);
    actualizarInterfazOrdenes();
}





/* ======================================
   COTIZACIONES - ACME INVENTORY
====================================== */
/* ---------- LOCALSTORAGE ---------- */
function obtenerCotizaciones(){
    return JSON.parse(localStorage.getItem("cotizacionesACME")) || [];
}

function guardarCotizaciones(lista){
    localStorage.setItem("cotizacionesACME", JSON.stringify(lista));
}

/* ---------- GENERAR COTIZACIÓN ---------- */
function generarCotizacion(){

    const cliente = document.getElementById("cot-cliente").value;
    const fecha = document.getElementById("cot-fecha").value;
    const total = document.getElementById("cot-total").value;

    if(cliente === "" || fecha === "" || total === ""){
        alert("Complete todos los campos");
        return;
    }

    const cotizacion = {
        id: Date.now(),
        cliente: cliente,
        fecha: fecha,
        total: parseFloat(total).toFixed(2),
        estado: "Pendiente"
    };

    const lista = obtenerCotizaciones();
    lista.push(cotizacion);

    guardarCotizaciones(lista);

    alert("Cotización generada correctamente");

    limpiarFormulario();
    mostrarCotizaciones();
    cargarClientesSelect();
}


/* ---------- MOSTRAR COTIZACIONES EN TABLA ---------- */
function mostrarCotizaciones(){

    const tabla = document.getElementById("tabla-cuerpo-cotizaciones");
    if(!tabla) return;

    tabla.innerHTML = "";

    const lista = obtenerCotizaciones();

    lista.forEach(c => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
        <td>${c.id}</td>
        <td>${c.cliente}</td>
        <td>${c.fecha}</td>
        <td>$${c.total}</td>
        <td>${c.estado}</td>
        <td>
        <button class="btn btn-small btn-delete" onclick="eliminarCotizacion(${c.id})">
        Eliminar🗑️</button>
        </td>
        `;

        tabla.appendChild(fila);
    });
}


/* ---------- BUSCAR COTIZACIÓN ---------- */

function buscarCotizacion(){

    const idBuscar = document.getElementById("buscar-id").value.trim();
    const clienteBuscar = document.getElementById("buscar-cliente").value;

    const cotizaciones = obtenerCotizaciones();

    const resultados = cotizaciones.filter(c => {

        const coincideID = idBuscar === "" || c.id.toString().includes(idBuscar);
        const coincideCliente = clienteBuscar === "" || c.cliente === clienteBuscar;

        return coincideID && coincideCliente;

    });

    if(resultados.length > 0){

        mostrarModalCotizacion(resultados[0]);
        mostrarResultados(resultados);

    }else{

        alert("No se encontró la cotización");

    }

}


/* ---------- MOSTRAR RESULTADOS EN TABLA ---------- */

function mostrarResultados(lista){

    const tabla = document.getElementById("tabla-cuerpo-cotizaciones");

    tabla.innerHTML = "";

    lista.forEach(c => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
        <td>${c.id}</td>
        <td>${c.cliente}</td>
        <td>${c.fecha}</td>
        <td>$${c.total}</td>
        <td>${c.estado}</td>
        <td>
        <button class="btn btn-small btn-delete" onclick="eliminarCotizacion(${c.id})">
        Eliminar🗑️</button>
        </td>
        `;

        tabla.appendChild(fila);

    });

}

/* ---------- ELIMINAR COTIZACIÓN ---------- */

function eliminarCotizacion(id){

    if(!confirm("¿Eliminar esta cotización?")) return;

    const lista = obtenerCotizaciones().filter(c => c.id !== id);

    guardarCotizaciones(lista);

    mostrarCotizaciones();
    cargarClientesSelect();
}


/* ---------- MODAL ---------- */

function mostrarModalCotizacion(cotizacion){

    const modal = document.getElementById("modal-cotizacion");
    const resultado = document.getElementById("resultado-cotizacion");

    resultado.innerHTML = `
    <div><b>ID:</b> ${cotizacion.id}</div>
    <div><b>Cliente:</b> ${cotizacion.cliente}</div>
    <div><b>Fecha:</b> ${cotizacion.fecha}</div>
    <div><b>Total:</b> $${cotizacion.total}</div>
    <div><b>Estado:</b> ${cotizacion.estado}</div>
    `;

    modal.style.display = "flex";
}


function cerrarModal(){
    document.getElementById("modal-cotizacion").style.display = "none";
}


/* ---------- CARGAR CLIENTES EN SELECT ---------- */

function cargarClientesSelect(){

    const select = document.getElementById("buscar-cliente");

    if(!select) return;

    select.innerHTML = `<option value="">Seleccionar Cliente</option>`;

    const cotizaciones = obtenerCotizaciones();

    const clientes = [...new Set(cotizaciones.map(c => c.cliente))];

    clientes.forEach(cliente => {

        const option = document.createElement("option");

        option.value = cliente;
        option.textContent = cliente;

        select.appendChild(option);

    });
}


/* ---------- LIMPIAR FORMULARIO ---------- */

function limpiarFormulario(){

    document.getElementById("cot-cliente").value="";
    document.getElementById("cot-fecha").value="";
    document.getElementById("cot-total").value="";

}


/* ======================================
REPORTES - ACME INVENTORY
====================================== */

document.addEventListener("DOMContentLoaded", function(){

    const btnRepProducto = document.getElementById("btn-rep-producto-detalle");
    const btnRepOrdenes = document.getElementById("btn-rep-ordenes");
    const btnRepCotizaciones = document.getElementById("btn-rep-cotizaciones");

    if(btnRepProducto){
        cargarProductosReporte();
        btnRepProducto.addEventListener("click", generarReporteProducto);
    }

    if(btnRepOrdenes){
        btnRepOrdenes.addEventListener("click", generarReporteOrdenes);
    }

    if(btnRepCotizaciones){
        btnRepCotizaciones.addEventListener("click", generarReporteCotizaciones);
    }

});


/* ===============================
REPORTE PRODUCTOS
================================ */

function cargarProductosReporte(){

    const select = document.getElementById("rep-producto-select");
    if(!select) return;

    const inventario = obtenerInventario();

    select.innerHTML = `<option value="">Seleccionar producto</option>`;

    inventario.forEach(p => {

        const option = document.createElement("option");
        option.value = p.nombre;
        option.textContent = p.nombre;

        select.appendChild(option);

    });
}


function generarReporteProducto(){

    const productoNombre = document.getElementById("rep-producto-select").value;

    const inventario = obtenerInventario();

    const producto = inventario.find(p => p.nombre === productoNombre);

    if(!producto){
        alert("Seleccione un producto");
        return;
    }

    document.getElementById("titulo-reporte").textContent = "Reporte de Inventario";

    document.getElementById("cabecera-reporte").innerHTML = `
    <tr>
        <th>Código</th>
        <th>Nombre</th>
        <th>Categoría</th>
        <th>Cantidad</th>
    </tr>
    `;

    document.getElementById("cuerpo-reporte").innerHTML = `
    <tr>
        <td>${producto.codigo}</td>
        <td>${producto.nombre}</td>
        <td>${producto.categoria}</td>
        <td>${producto.cantidad}</td>
    </tr>
    `;

    document.getElementById("seccion-resultados-reporte").style.display = "block";
}


/* ===============================
REPORTE ORDENES
================================ */

function generarReporteOrdenes(){

    const estado = document.getElementById("rep-ordenes-estado").value;

    let ordenes = obtenerOrdenes();

    if(estado !== "todos"){
        ordenes = ordenes.filter(o => o.estado === estado);
    }

    document.getElementById("titulo-reporte").textContent = "Reporte de Órdenes";

    document.getElementById("cabecera-reporte").innerHTML = `
    <tr>
        <th>ID</th>
        <th>Cliente</th>
        <th>Responsable</th>
        <th>Pago</th>
        <th>Estado</th>
    </tr>
    `;

    const cuerpo = document.getElementById("cuerpo-reporte");
    cuerpo.innerHTML = "";

    ordenes.forEach(o => {

        cuerpo.innerHTML += `
        <tr>
            <td>${o.idOrden}</td>
            <td>${o.cliente}</td>
            <td>${o.responsable}</td>
            <td>${o.metodoPago}</td>
            <td>${o.estado}</td>
        </tr>
        `;

    });

    document.getElementById("seccion-resultados-reporte").style.display = "block";
}


/* ===============================
REPORTE COTIZACIONES
================================ */

function generarReporteCotizaciones(){

    const cliente = document.getElementById("rep-cot-cliente").value.toLowerCase();

    let cotizaciones = obtenerCotizaciones();

    if(cliente !== ""){
        cotizaciones = cotizaciones.filter(c =>
            c.cliente.toLowerCase().includes(cliente)
        );
    }

    document.getElementById("titulo-reporte").textContent = "Reporte de Cotizaciones";

    document.getElementById("cabecera-reporte").innerHTML = `
    <tr>
        <th>ID</th>
        <th>Cliente</th>
        <th>Fecha</th>
        <th>Total</th>
        <th>Estado</th>
    </tr>
    `;

    const cuerpo = document.getElementById("cuerpo-reporte");
    cuerpo.innerHTML = "";

    cotizaciones.forEach(c => {

        cuerpo.innerHTML += `
        <tr>
            <td>${c.id}</td>
            <td>${c.cliente}</td>
            <td>${c.fecha}</td>
            <td>$${c.total}</td>
            <td>${c.estado}</td>
        </tr>
        `;

    });

    document.getElementById("seccion-resultados-reporte").style.display = "block";
}




/* EDITAR FILA DE LA TABLA CATALOGO*/
let filaEditando = null;

/* EDITAR FILA - MODIFICADO PARA USAR DATA-ID */
function editarFila(btn){

    const fila = btn.closest("tr");
    const celdas = fila.querySelectorAll("td");

    filaEditando = fila;

    const tabla = fila.closest("tbody").id;
    const id = parseInt(fila.dataset.id);

    if(tabla === "tabla-clientes"){
        const cliente = obtenerClientes().find(c => c.id === id);
        if(cliente){
            document.getElementById("cliente-nombre").value = cliente.nombre;
            document.getElementById("cliente-apellido").value = cliente.apellido || "";
            document.getElementById("cliente-direccion").value = cliente.direccion || "";
            document.getElementById("cliente-email").value = cliente.email;
            document.getElementById("cliente-telefono").value = cliente.telefono || "";
            document.getElementById("btn-add-cliente").textContent = "Guardar Cliente";
        }
    }

    if(tabla === "tabla-proveedores"){
        const proveedor = obtenerProveedores().find(p => p.id === id);
        if(proveedor){
            document.getElementById("prov-nombre").value = proveedor.nombre;
            document.getElementById("prov-apellido").value = proveedor.apellido || "";
            document.getElementById("prov-direccion").value = proveedor.direccion || "";
            document.getElementById("prov-email").value = proveedor.email;
            document.getElementById("prov-telefono").value = proveedor.telefono || "";
            document.getElementById("btn-add-proveedor").textContent = "Guardar Proveedor";
        }
    }

    if(tabla === "tabla-categorias"){
        const categoria = obtenerCategorias().find(c => c.id === id);
        if(categoria){
            document.getElementById("cat-nombre").value = categoria.nombre;
            document.getElementById("btn-add-categoria").textContent = "Guardar Categoría";
        }
    }
}


// ==========================================
// EVENT LISTENERS DE CATÁLOGOS - REEMPLAZA EL ANTERIOR
// ==========================================

document.addEventListener("DOMContentLoaded", function(){

    /* AGREGAR CATEGORÍA */
    const btnCategoria = document.getElementById("btn-add-categoria");
    if(btnCategoria){
        btnCategoria.addEventListener("click", function(){
            const nombre = document.getElementById("cat-nombre").value.trim();

            if(nombre === ""){
                alert("Ingrese el nombre de la categoría");
                return;
            }

            let categorias = obtenerCategorias();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-categorias"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                categorias = categorias.map(c => c.id === idEditar ? {...c, nombre} : c);
                filaEditando = null;
                this.textContent = "+ Agregar Categoría";
            } else {
                // MODO CREACIÓN
                categorias.push({
                    id: Date.now(),
                    nombre: nombre
                });
            }
            
            guardarCategorias(categorias);
            renderizarTablaCategorias();
            document.getElementById("cat-nombre").value = "";
        });
    }

    /* AGREGAR CLIENTE */
    const btnCliente = document.getElementById("btn-add-cliente");
    if(btnCliente){
        btnCliente.addEventListener("click", function(){
            const nombre = document.getElementById("cliente-nombre").value.trim();
            const apellido = document.getElementById("cliente-apellido").value.trim();
            const direccion = document.getElementById("cliente-direccion").value.trim();
            const email = document.getElementById("cliente-email").value.trim();
            const telefono = document.getElementById("cliente-telefono").value.trim();
            
            if(nombre === "" || email === ""){
                alert("Complete los datos obligatorios del cliente (Nombre y Email)");
                return;
            }

            let clientes = obtenerClientes();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-clientes"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                clientes = clientes.map(c => c.id === idEditar ? {
                    ...c, nombre, apellido, direccion, email, telefono
                } : c);
                filaEditando = null;
                this.textContent = "+ Agregar Cliente";
            } else {
                // MODO CREACIÓN
                clientes.push({
                    id: Date.now(),
                    nombre: nombre,
                    apellido: apellido,
                    direccion: direccion,
                    email: email,
                    telefono: telefono
                });
            }
            
            guardarClientes(clientes);
            renderizarTablaClientes();
            
            // Limpiar formulario
            document.getElementById("cliente-nombre").value = "";
            document.getElementById("cliente-apellido").value = "";
            document.getElementById("cliente-direccion").value = "";
            document.getElementById("cliente-email").value = "";
            document.getElementById("cliente-telefono").value = "";
            
            // Actualizar dashboard si existe
            const txtCli = document.getElementById('total-clientes-count');
            if(txtCli) txtCli.textContent = clientes.length;
            
            alert("Cliente guardado con éxito");
        });
    }

    /* AGREGAR PROVEEDOR */
    const btnProveedor = document.getElementById("btn-add-proveedor");
    if(btnProveedor){
        btnProveedor.addEventListener("click", function(){
            const nombre = document.getElementById("prov-nombre").value.trim();
            const apellido = document.getElementById("prov-apellido").value.trim();
            const direccion = document.getElementById("prov-direccion").value.trim();
            const email = document.getElementById("prov-email").value.trim();
            const telefono = document.getElementById("prov-telefono").value.trim();
            
            if(nombre === "" || email === ""){
                alert("Complete los datos obligatorios del proveedor (Nombre y Email)");
                return;
            }

            let proveedores = obtenerProveedores();
            
            if(filaEditando && filaEditando.closest('tbody').id === "tabla-proveedores"){
                // MODO EDICIÓN
                const idEditar = parseInt(filaEditando.dataset.id);
                proveedores = proveedores.map(p => p.id === idEditar ? {
                    ...p, nombre, apellido, direccion, email, telefono
                } : p);
                filaEditando = null;
                this.textContent = "+ Agregar Proveedor";
            } else {
                // MODO CREACIÓN
                proveedores.push({
                    id: Date.now(),
                    nombre: nombre,
                    apellido: apellido,
                    direccion: direccion,
                    email: email,
                    telefono: telefono
                });
            }
            
            guardarProveedores(proveedores);
            renderizarTablaProveedores();
            
            // Limpiar formulario
            document.getElementById("prov-nombre").value = "";
            document.getElementById("prov-apellido").value = "";
            document.getElementById("prov-direccion").value = "";
            document.getElementById("prov-email").value = "";
            document.getElementById("prov-telefono").value = "";
            
            // Actualizar dashboard si existe
            const txtProv = document.getElementById('total-proveedores-count');
            if(txtProv) txtProv.textContent = proveedores.length;
            
            alert("Proveedor guardado con éxito");
        });
    }

});