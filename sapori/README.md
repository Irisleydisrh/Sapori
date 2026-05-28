# 🍝 Sapori — Estructura del Proyecto

## 📁 Archivos del proyecto

```
sapori/
├── index.html          ← Tienda del cliente (página pública)
├── admin.html          ← Panel de administración (uso interno)
│
├── css/
│   ├── shared.css      ← Estilos comunes (animaciones, componentes base)
│   ├── store.css       ← Estilos exclusivos de la tienda
│   └── admin.css       ← Estilos exclusivos del panel admin
│
└── js/
    ├── data.js         ← Todos los datos: platos, testimonios, config
    ├── store.js        ← Lógica de la tienda (menú, carrito, reservas)
    └── admin.js        ← Lógica del admin (CRUD productos, analytics)
```

---

## 🔁 Relación entre archivos

```
data.js  ──────────────────────────────────
    │                                      │
    ▼                                      ▼
store.js                              admin.js
(usa DISHES, TESTIMONIALS, etc.)      (usa DEFAULT_CONFIG, etc.)
    │                                      │
    ▼                                      ▼
index.html                           admin.html
(carga shared.css + store.css)       (carga shared.css + admin.css)
```

---

## 📄 ¿Qué hace cada archivo?

### `js/data.js`
Contiene **todos los datos estáticos** del restaurante:
- `DISHES` — catálogo de platos (nombre, precio, categoría, ingredientes…)
- `TESTIMONIALS` — reseñas de clientes para el slider
- `GALLERY_DATA` — imágenes/emojis de la galería
- `TIME_SLOTS` — horarios disponibles para reservas
- `DEFAULT_CONFIG` — configuración por defecto (colores, fuentes, textos)

> ✏️ **Para agregar o editar un plato**, modifica el array `DISHES` en este archivo.

---

### `js/store.js`
Contiene la **lógica de la tienda** visible al cliente:

| Función | Qué hace |
|---|---|
| `renderMenu()` | Dibuja las tarjetas de platos en el grid |
| `openDishModal()` | Abre el popup de detalle de un plato |
| `renderCart()` | Actualiza el carrito de delivery |
| `renderCalendar()` | Dibuja el calendario de reservas |
| `renderTimeSlots()` | Muestra los horarios disponibles |
| `renderTestimonials()` | Dibuja el slider de testimonios |
| `animateCounters()` | Anima los números del hero |
| `initScrollReveal()` | Efecto de aparición al hacer scroll |
| `applyConfig()` | Aplica personalización (colores, textos) |

---

### `js/admin.js`
Contiene la **lógica del panel de administración**:

| Función | Qué hace |
|---|---|
| `renderProducts()` | Muestra la tabla de productos con stats |
| `renderReservations()` | Muestra la tabla de reservas |
| `renderAnalytics()` | Muestra top productos e ingresos por categoría |
| `openProductModal()` | Abre el modal para crear o editar un producto |
| `switchView()` | Cambia entre las vistas del sidebar |
| `initTheme()` | Maneja el modo oscuro / claro |

---

### `css/shared.css`
Estilos **usados en ambas páginas**:
- Animaciones: `fadeInUp`, `float`, `scaleIn`, etc.
- Componente `.glow-btn` (botón con efecto rojo)
- Componente `.dish-card` (tarjeta de plato)
- Componente `.cal-day` (celda del calendario)
- Componente `.modal-backdrop` (fondo de modales)
- Clase `.reveal` (scroll reveal)

### `css/store.css`
Estilos **solo para la tienda** (`index.html`):
- `.nav-glass` — barra de navegación translúcida
- `.hero-mesh` — fondo degradado del hero
- `.floating-footer` — barra flotante inferior
- `.quick-view-btn` — botones de acción rápida

### `css/admin.css`
Estilos **solo para el admin** (`admin.html`):
- `.sidebar-nav` — botones del menú lateral
- `.sidebar-nav.active` — estado activo
- Modo oscuro con clase `dark`

---

## 🚀 Cómo usar

1. Abre `index.html` en tu navegador → verás la **tienda del cliente**
2. Abre `admin.html` en tu navegador → verás el **panel de administración**

> ⚠️ Los SDKs (`/_sdk/element_sdk.js` y `/_sdk/data_sdk.js`) requieren
> estar dentro del entorno del proyecto original para funcionar.
> Sin ellos, la app funciona igual pero sin sincronización de datos en tiempo real.

---

## ✏️ Tareas comunes

### Agregar un nuevo plato al menú
Edita `js/data.js` y añade un objeto al array `DISHES`:
```js
{
  id: 'pesto',
  name: 'Pasta al Pesto',
  cat: 'pasta',         // antipasti | pasta | pizza | dolci | bevande
  price: 185,
  emoji: '🌿',
  cal: 420,
  popular: 4.7,
  desc: 'Albahaca fresca, piñones y parmesano',
  ingredients: ['Fusilli', 'Albahaca', 'Piñones', 'Parmesano', 'Ajo']
}
```

### Cambiar colores del sitio
Edita `DEFAULT_CONFIG` en `js/data.js`:
```js
primary_action_color: '#EF4444',   // color principal (rojo)
secondary_action_color: '#DC2626', // color secundario
background_color: '#ffffff',       // fondo
```

### Cambiar textos del hero o del about
También en `DEFAULT_CONFIG`:
```js
hero_heading: 'Tu nuevo texto aquí',
about_text: 'Historia de tu restaurante...',
address_text: 'Tu dirección',
phone_text: '+52 ...'
```
