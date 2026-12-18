// Inventarios Telefonía PWA — lógica de la aplicación (datos en localStorage).
const CLAVE_PRODUCTOS = 'inventarios-telefonia-productos';
const CLAVE_MOVIMIENTOS = 'inventarios-telefonia-movimientos';
const STOCK_BAJO = 5;

const SEMILLA = [
  { id: 1, nombre: 'Motorola Moto G06 128 GB', categoria: 'Equipos', precio: 3499, stock: 12 },
  { id: 2, nombre: 'Samsung Galaxy A07 128 GB', categoria: 'Equipos', precio: 3999, stock: 9 },
  { id: 3, nombre: 'Xiaomi Redmi A7 Pro', categoria: 'Equipos', precio: 2999, stock: 4 },
  { id: 4, nombre: 'Chip Movistar prepago', categoria: 'Líneas y recargas', precio: 50, stock: 80 },
  { id: 5, nombre: 'Recarga Movistar $100', categoria: 'Líneas y recargas', precio: 100, stock: 60 },
  { id: 6, nombre: 'Audífonos Bluetooth', categoria: 'Accesorios', precio: 349, stock: 25 },
  { id: 7, nombre: 'Cargador rápido USB-C 25 W', categoria: 'Accesorios', precio: 249, stock: 30 },
  { id: 8, nombre: 'Funda protectora universal', categoria: 'Accesorios', precio: 149, stock: 3 },
  { id: 9, nombre: 'Mica de cristal templado', categoria: 'Accesorios', precio: 99, stock: 45 }
];

function cargar(clave, inicial) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(datos) ? datos : inicial;
  } catch { return inicial; }
}
let productos = cargar(CLAVE_PRODUCTOS, SEMILLA);
let movimientos = cargar(CLAVE_MOVIMIENTOS, []);
const guardar = () => {
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(productos));
  localStorage.setItem(CLAVE_MOVIMIENTOS, JSON.stringify(movimientos));
};
const dinero = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2 });
const $ = (id) => document.getElementById(id);

// Navegación entre vistas
document.querySelectorAll('nav button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('nav button').forEach((b) => b.classList.remove('activo'));
    document.querySelectorAll('.vista').forEach((v) => v.classList.remove('activa'));
    btn.classList.add('activo');
    $('vista-' + btn.dataset.vista).classList.add('activa');
  });
});

function renderPanel() {
  $('stat-productos').textContent = productos.length;
  $('stat-unidades').textContent = productos.reduce((s, p) => s + p.stock, 0);
  $('stat-valor').textContent = dinero(productos.reduce((s, p) => s + p.precio * p.stock, 0));
  const bajos = productos.filter((p) => p.stock <= STOCK_BAJO);
  $('stat-bajo').textContent = bajos.length;
  $('lista-bajo').innerHTML = bajos.length
    ? bajos.map((p) => `<li>⚠️ <strong>${p.nombre}</strong> — quedan ${p.stock}</li>`).join('')
    : '<li>Sin productos en stock bajo. ✅</li>';
}

function renderInventario() {
  const texto = $('buscar').value.trim().toLowerCase();
  const visibles = productos.filter((p) => p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto));
  $('tabla-productos').innerHTML = visibles.map((p) => `
    <tr>
      <td>${p.nombre}</td><td>${p.categoria}</td><td>${dinero(p.precio)}</td>
      <td class="${p.stock <= STOCK_BAJO ? 'bajo' : ''}">${p.stock}</td>
      <td><button data-eliminar="${p.id}">Eliminar</button></td>
    </tr>`).join('') || '<tr><td colspan="5">Sin productos.</td></tr>';
  document.querySelectorAll('[data-eliminar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      productos = productos.filter((p) => p.id !== Number(btn.dataset.eliminar));
      guardar(); renderTodo();
    });
  });
  $('m-producto').innerHTML = productos.map((p) => `<option value="${p.id}">${p.nombre} (stock ${p.stock})</option>`).join('');
}

function renderMovimientos() {
  $('lista-movimientos').innerHTML = movimientos.length
    ? [...movimientos].reverse().map((m) => `<li>${m.tipo === 'entrada' ? '⬆️ Entrada' : '⬇️ Salida'} · <strong>${m.producto}</strong> · ${m.cantidad} u. · ${m.fecha}</li>`).join('')
    : '<li>Aún no hay movimientos registrados.</li>';
}

function renderTodo() { renderPanel(); renderInventario(); renderMovimientos(); }

$('form-producto').addEventListener('submit', (e) => {
  e.preventDefault();
  productos.push({
    id: Date.now(),
    nombre: $('p-nombre').value.trim(),
    categoria: $('p-categoria').value.trim(),
    precio: Number($('p-precio').value),
    stock: Number($('p-stock').value)
  });
  e.target.reset(); guardar(); renderTodo();
});
$('buscar').addEventListener('input', renderInventario);

$('form-movimiento').addEventListener('submit', (e) => {
  e.preventDefault();
  const producto = productos.find((p) => p.id === Number($('m-producto').value));
  const tipo = $('m-tipo').value;
  const cantidad = Number($('m-cantidad').value);
  $('m-error').textContent = '';
  if (!producto || cantidad < 1) return;
  if (tipo === 'salida' && cantidad > producto.stock) {
    $('m-error').textContent = `No hay stock suficiente: quedan ${producto.stock} de ${producto.nombre}.`;
    return;
  }
  producto.stock += tipo === 'entrada' ? cantidad : -cantidad;
  movimientos.push({ producto: producto.nombre, tipo, cantidad, fecha: new Date().toLocaleString('es-MX') });
  e.target.reset(); guardar(); renderTodo();
  if (producto.stock <= STOCK_BAJO) notificarStockBajo(producto);
});

// Notificaciones locales de stock bajo
function notificarStockBajo(producto) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Stock bajo en Inventarios PWA', {
      body: `${producto.nombre}: quedan ${producto.stock} unidades.`,
      icon: 'icons/icon-192.png'
    });
  }
}
$('btn-notificar').addEventListener('click', async () => {
  if (!('Notification' in window)) return alert('Este navegador no soporta notificaciones.');
  const permiso = await Notification.requestPermission();
  if (permiso === 'granted') {
    productos.filter((p) => p.stock <= STOCK_BAJO).forEach(notificarStockBajo);
    alert('Notificaciones activadas.');
  }
});

// Estado de conexión
function actualizarConexion() {
  const badge = $('estado-conexion');
  badge.textContent = navigator.onLine ? 'En línea' : 'Sin conexión (offline)';
  badge.classList.toggle('offline', !navigator.onLine);
}
window.addEventListener('online', actualizarConexion);
window.addEventListener('offline', actualizarConexion);

// Instalación de la PWA
let eventoInstalacion = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  eventoInstalacion = e;
  $('btn-instalar').hidden = false;
});
$('btn-instalar').addEventListener('click', async () => {
  if (!eventoInstalacion) return;
  eventoInstalacion.prompt();
  await eventoInstalacion.userChoice;
  eventoInstalacion = null;
  $('btn-instalar').hidden = true;
});

// Registro del Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

guardar();
actualizarConexion();
renderTodo();
