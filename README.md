# 📦 Inventarios PWA

Aplicación web progresiva para el control de inventario de un negocio: productos,
existencias, valor del inventario, alertas de stock bajo y registro de movimientos
(entradas y salidas). Es **instalable**, funciona **sin conexión** y guarda los datos
en el dispositivo.

**Aplicación publicada:** https://luissmga.github.io/inventarios-pwa/

Proyecto de la materia Aplicaciones Web Progresivas (10° IDGS, UT de Oriental).
Alumno: Luis Rodolfo Sánchez Munguía. Docente: Oliver Peregrina Luna.

## Vistas

1. **Panel** — indicadores: productos, unidades, valor del inventario y stock bajo.
2. **Inventario** — alta, búsqueda y baja de productos.
3. **Movimientos** — entradas y salidas con validación de existencias e historial.

## Características PWA

- Instalable (`manifest.json` + iconos 192/512, botón "Instalar app").
- Funcionamiento offline con Service Worker (`sw.js`, caché `inventarios-pwa-v1`).
- Responsive (móvil y escritorio), servida por HTTPS en GitHub Pages.
- Notificaciones locales de stock bajo (Notification API).
- Datos persistentes en `localStorage`.

## Instalación y uso local

```bash
git clone https://github.com/luissmga/inventarios-pwa.git
cd inventarios-pwa
npx serve .        # o cualquier servidor estático
```

Abre la URL que indique el servidor. Para instalarla, usa el botón "Instalar app"
o la opción "Instalar aplicación" del navegador.

## Estructura

```
index.html          Vistas de la aplicación
css/styles.css      Estilos responsive
js/app.js           Lógica: productos, movimientos, notificaciones, instalación
manifest.json       Manifiesto de la PWA
sw.js               Service Worker (caché offline)
icons/              Iconos 192 y 512
```
