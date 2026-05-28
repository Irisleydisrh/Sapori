/* ================================================
    SAPORI — Lógica del Panel Admin (admin.js)
    Depende de: data.js
    ================================================ */

/* ── Estado global del admin ── */
let allData          = [];
let recordCount     = 0;
let currentEditingId = null;  // ID del producto que se está editando
let categories      = JSON.parse(localStorage.getItem('sapori-categories')) || [
  'postres', 'panaderia', 'salados', 'bebidas', 'brunch', 'especiales'
];

/* ================================================
   TOAST (notificaciones)
   ================================================ */
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast     = document.createElement('div');

  const colorMap = {
    success: 'bg-green-50 border-green-600/30 text-green-700',
    error:   'bg-red-50 border-red-600/30 text-red-700',
    info:    'bg-yellow-50 border-yellow-500/30 text-yellow-700'
  };
  toast.className = `toast ${colorMap[type] || colorMap.success} border rounded-xl px-4 py-3 text-sm max-w-xs shadow-lg`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* ================================================
   MODAL DE PRODUCTO — Abrir / Cerrar
   ================================================ */

/** Abre el modal.
 *  Si productId se indica → modo edición.
 *  Si no → modo creación.
 */
function openProductModal(productId = null) {
  document.getElementById('productModal').classList.remove('hidden');
  document.getElementById('productForm').reset();
  document.getElementById('deleteProductBtn').classList.add('hidden');
  
  // Limpiar foto
  currentPhotoData = null;
  document.getElementById('photoPreview').classList.add('hidden');
  document.getElementById('photoPlaceholder').classList.remove('hidden');
  document.getElementById('photoPreview').src = '';

  if (productId) {
    const product = allData.find(p => p.id === productId && p.type === 'product');
    if (product) {
      document.getElementById('modalTitle').textContent    = 'Editar Producto';
      document.getElementById('productName').value    = product.name        || '';
      document.getElementById('productCategory').value = product.category   || '';
      document.getElementById('productPrice').value  = product.price      || '';
      document.getElementById('productStock').value = product.stock     || 0;
      document.getElementById('productDescription').value = product.description || '';
      
      // Cargar foto si existe
      if (product.photo) {
        currentPhotoData = product.photo;
        document.getElementById('photoPreview').src = product.photo;
        document.getElementById('photoPreview').classList.remove('hidden');
        document.getElementById('photoPlaceholder').classList.add('hidden');
      }
      
      document.getElementById('deleteProductBtn').classList.remove('hidden');
      currentEditingId = productId;
    }
  } else {
    document.getElementById('modalTitle').textContent = 'Agregar Producto';
    currentEditingId = null;
  }
}

function closeProductModal() {
  document.getElementById('productModal').classList.add('hidden');
  currentEditingId = null;
  currentPhotoData = null;
}

/* ================================================
   PRODUCTOS — Renderizado de tabla y stats
   ================================================ */
function renderProducts() {
  const products = allData.filter(d => d.type === 'product');
  const table    = document.getElementById('productsTable');

  // — Stats rápidas —
  document.getElementById('totalProducts').textContent =
    products.length;
  document.getElementById('totalRevenue').textContent  =
    `$${products.reduce((s, p) => s + ((p.price || 0) * (p.stock || 0)), 0).toLocaleString()}`;

  const top = [...products].sort((a, b) => (b.popularity || 0) - (a.popularity || 0))[0];
  document.getElementById('topDish').textContent = top ? top.name : '—';
  
  // Stock bajo (<=5)
  const lowStockProducts = products.filter(p => (p.stock || 0) <= 5 && (p.stock || 0) > 0);
  document.getElementById('lowStockCount').textContent = lowStockProducts.length;

  // — Tabla —
  if (products.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-8 text-center text-gray-400">
          No hay productos. ¡Crea uno para comenzar!
        </td>
      </tr>`;
    return;
  }

  table.innerHTML = products.map(p => `
    <tr class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
      <!-- Foto -->
      <td class="px-4 py-3">
        ${p.photo 
          ? `<img src="${p.photo}" class="w-12 h-12 rounded-lg object-cover">`
          : `<div class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">🧁</div>`
        }
      </td>
      <!-- Nombre -->
      <td class="px-4 py-3">
        <span class="text-gray-900 font-medium">${p.name}</span>
      </td>
      <!-- Categoría -->
      <td class="px-4 py-3">
        <span class="text-xs bg-red-100 text-red-600 px-2.5 py-1 rounded-full capitalize">${p.category || '—'}</span>
      </td>
      <!-- Precio -->
      <td class="px-4 py-3 text-red-500 font-semibold">$${p.price || 0}</td>
      <!-- Stock -->
      <td class="px-4 py-3">
        <span class="text-xs ${(p.stock || 0) > 5 ? 'bg-green-100 text-green-600' : (p.stock || 0) > 0 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'} px-2.5 py-1 rounded-full">
          ${p.stock || 0} unidades
        </span>
      </td>
      <!-- Estado -->
      <td class="px-4 py-3">
        <span class="text-xs ${p.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'} px-2.5 py-1 rounded-full">
          ${p.status === 'active' ? 'Activo' : 'Inactivo'}
        </span>
      </td>
      <!-- Acciones -->
      <td class="px-4 py-3">
        <div class="flex gap-2">
          <button class="edit-btn px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500/20 transition-colors"
                  data-id="${p.id}">Editar</button>
          <button class="delete-btn px-3 py-1.5 rounded-lg bg-red-50 text-red-400 text-xs font-medium hover:bg-red-100 transition-colors border border-red-100"
                  data-id="${p.id}">Eliminar</button>
        </div>
      </td>
    </tr>`).join('');

  // Listeners de la tabla
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => openProductModal(btn.dataset.id));
  });
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('¿Confirmar eliminación?')) return;
      const product = allData.find(p => p.id === btn.dataset.id);
      if (!product) return;
      btn.disabled = true;
      const result = await window.dataSdk.delete(product);
      btn.disabled = false;
      if (result.isOk) showToast('✅ Producto eliminado');
      else showToast('Error al eliminar', 'error');
    });
  });
}

/* ================================================
   RESERVAS — Renderizado de tabla y stats
   ================================================ */
function renderReservations() {
  const reservations = allData.filter(d => d.type === 'reservation');
  const table        = document.getElementById('reservationsTable');

  document.getElementById('totalReservations').textContent    = reservations.length;
  document.getElementById('confirmedReservations').textContent = reservations.filter(r => r.status === 'confirmed').length;
  document.getElementById('pendingReservations').textContent   = reservations.filter(r => r.status !== 'confirmed').length;
  document.getElementById('totalClients').textContent          = new Set(reservations.map(r => r.email)).size;

  if (reservations.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-8 text-center text-gray-400">Sin reservas aún</td>
      </tr>`;
    return;
  }

  table.innerHTML = reservations.slice(-10).reverse().map(r => `
    <tr class="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <td class="px-6 py-4">
        <p class="text-gray-900 dark:text-white font-medium">${r.name}</p>
        <p class="text-xs text-gray-400">${r.email}</p>
      </td>
      <td class="px-6 py-4 text-gray-600 dark:text-gray-400">
        ${new Date(r.date).toLocaleDateString('es-MX')}
      </td>
      <td class="px-6 py-4 text-gray-600 dark:text-gray-400">${r.time}</td>
      <td class="px-6 py-4 text-center text-gray-600 dark:text-gray-400">${r.guests} pers.</td>
      <td class="px-6 py-4">
        <span class="text-xs px-2.5 py-1 rounded-full ${
          r.status === 'confirmed'
            ? 'bg-green-100 text-green-700'
            : 'bg-yellow-100 text-yellow-700'
        }">
          ${r.status === 'confirmed' ? '✓ Confirmada' : 'Pendiente'}
        </span>
      </td>
      <td class="px-6 py-4">
        <button class="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500/20 transition-colors">
          Ver
        </button>
      </td>
    </tr>`).join('');
}

/* ================================================
    PEDIDOS — Historial de pedidos
    ================================================ */
function renderOrders() {
  const orders = allData.filter(d => d.type === 'order');
  const table  = document.getElementById('ordersTable');
  
  // Stats
  document.getElementById('totalOrders').textContent = orders.length;
  document.getElementById('pendingOrders').textContent = orders.filter(o => o.status === 'pending').length;
  document.getElementById('completedOrders').textContent = orders.filter(o => o.status === 'completed').length;
  document.getElementById('totalRevenueOrders').textContent = 
    `$${orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString()}`;
  
  if (orders.length === 0) {
    table.innerHTML = '<tr><td colspan="7" class="px-6 py-8 text-center text-gray-400">No hay pedidos aún</td></tr>';
    return;
  }
  
  table.innerHTML = orders.slice(-20).reverse().map(o => `
    <tr class="border-b border-gray-200 hover:bg-gray-50">
      <td class="px-4 py-3 font-mono text-xs text-gray-500">${o.id || '—'}</td>
      <td class="px-4 py-3">
        <div class="font-medium text-gray-900">${o.customer_name || o.name || 'Cliente'}</div>
        <div class="text-xs text-gray-500">${o.customer_email || o.email || ''}</div>
      </td>
      <td class="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">${o.items || '—'}</td>
      <td class="px-4 py-3 text-red-500 font-semibold">$${o.total || 0}</td>
      <td class="px-4 py-3">
        <span class="text-xs ${o.status === 'completed' ? 'bg-green-100 text-green-600' : 
                        o.status === 'cancelled' ? 'bg-red-100 text-red-600' : 
                        'bg-yellow-100 text-yellow-600'} px-2.5 py-1 rounded-full">
          ${o.status === 'completed' ? 'Completado' : 
           o.status === 'cancelled' ? 'Cancelado' : 'Pendiente'}
        </span>
      </td>
      <td class="px-4 py-3 text-gray-500 text-sm">${o.created_at ? new Date(o.created_at).toLocaleDateString('es-MX') : '—'}</td>
      <td class="px-4 py-3">
        <div class="flex gap-2">
          <button class="view-order-btn px-3 py-1.5 rounded-lg bg-red-500/10 text-red-500 text-xs font-medium hover:bg-red-500/20"
                  data-id="${o.id}">Ver</button>
          ${o.status !== 'completed' ? `
          <button class="complete-order-btn px-3 py-1.5 rounded-lg bg-green-500/10 text-green-500 text-xs font-medium hover:bg-green-500/20"
                  data-id="${o.id}">✓</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
  
  // Listeners
  table.querySelectorAll('.view-order-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const order = orders.find(o => o.id === btn.dataset.id);
      if (order) {
        alert(`Pedido de ${order.name || 'Cliente'}\n\nProductos: ${order.items || 'N/A'}\nTotal: $${order.total || 0}`);
      }
    });
  });
  
  table.querySelectorAll('.complete-order-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const order = orders.find(o => o.id === btn.dataset.id);
      if (order && confirm('¿Marcar este pedido como completado?')) {
        const result = await window.dataSdk.update({ ...order, status: 'completed' });
        if (result.isOk) showToast('✅ Pedido completado');
        renderOrders();
      }
    });
  });
}

/* ================================================
    ANALYTICS — Productos top y revenue por categoría
    ================================================ */
function renderAnalytics() {
  const products = allData.filter(d => d.type === 'product');

  // Top 5 productos
  const topProducts = [...products].sort((a, b) => (b.popularity || 0) - (a.popularity || 0)).slice(0, 5);
  document.getElementById('topProductsList').innerHTML = topProducts.length
    ? topProducts.map(p => `
        <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
          <div class="flex items-center gap-3">
            <span class="text-3xl">${p.emoji || '🍽️'}</span>
            <div>
              <p class="text-gray-900 font-medium">${p.name}</p>
              <p class="text-xs text-gray-400">⭐ ${p.popularity || 0}</p>
            </div>
          </div>
          <p class="text-red-500 font-bold">$${p.price || 0}</p>
        </div>`).join('')
    : '<p class="text-gray-400">Sin productos</p>';

  // Revenue por categoría
  const categoryTotals = {};
  products.forEach(p => {
    categoryTotals[p.category] = (categoryTotals[p.category] || 0) + (p.price || 0);
  });

  document.getElementById('categoryRevenue').innerHTML = Object.entries(categoryTotals).length
    ? Object.entries(categoryTotals).map(([cat, rev]) => `
        <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
          <p class="text-gray-900 capitalize">${cat}</p>
          <p class="text-red-500 font-bold">$${rev}</p>
        </div>`).join('')
    : '<p class="text-gray-400">Sin datos</p>';
}

/* ================================================
    CATEGORÍAS — Renderizado y gestión
    ================================================ */
function renderCategories() {
  const container = document.getElementById('categoriesList');
  if (!container) return;
  
  container.innerHTML = categories.map(cat => `
    <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
      <span class="text-gray-900 capitalize">${cat}</span>
      <button class="delete-category-btn text-red-400 hover:text-red-600 transition-colors" data-category="${cat}">
        <i data-lucide="trash-2" style="width:16px;height:16px"></i>
      </button>
    </div>
  `).join('');

  // Listener para eliminar categoría
  container.querySelectorAll('.delete-category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const catToDelete = btn.dataset.category;
      if (categories.length <= 1) {
        showToast('No puedes eliminar la única categoría', 'error');
        return;
      }
      if (!confirm(`¿Eliminar categoría "${catToDelete}"?`)) return;
      categories = categories.filter(c => c !== catToDelete);
      localStorage.setItem('sapori-categories', JSON.stringify(categories));
      renderCategories();
      showToast('Categoría eliminada');
    });
  });
  
  // También填充ar el select del formulario
  const select = document.getElementById('productCategory');
  if (select) {
    select.innerHTML = '<option value="">Seleccionar...</option>' +
      categories.map(cat => `<option value="${cat}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</option>`).join('');
  }
  
  lucide.createIcons();
}

function addCategory() {
  const input = document.getElementById('newCategoryName');
  const name = input.value.trim().toLowerCase();
  
  if (!name) {
    showToast('Escribe un nombre de categoría', 'error');
    return;
  }
  if (categories.includes(name)) {
    showToast('Esa categoría ya existe', 'error');
    return;
  }
  
  categories.push(name);
  localStorage.setItem('sapori-categories', JSON.stringify(categories));
  input.value = '';
  renderCategories();
  showToast('Categoría añadida');
}

/* ================================================
   NAVEGACIÓN DE VISTAS (sidebar)
   ================================================ */
function switchView(view) {
  // Ocultar todas las vistas
  ['products', 'reservations', 'orders', 'analytics', 'settings'].forEach(v => {
    document.getElementById(`${v}View`).classList.add('hidden');
  });
  document.getElementById(`${view}View`).classList.remove('hidden');

  // Actualizar títulos del header
  const titles = {
    products:     ['Gestión de Productos',  'Administra todos los platos de tu menú'],
    reservations: ['Reservaciones',          'Visualiza y gestiona todas las reservas'],
    orders:       ['Historial de Pedidos',   'Todos los pedidos de los clientes'],
    analytics:    ['Analytics & Reportes',   'Métricas de tu negocio'],
    settings:     ['Configuración',          'Personaliza tu restaurante']
  };
  document.getElementById('pageTitle').textContent    = titles[view][0];
  document.getElementById('pageSubtitle').textContent = titles[view][1];

  // Marcar botón activo en sidebar
  document.querySelectorAll('.sidebar-nav').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`[data-view="${view}"]`).classList.add('active');
  
  // Renderizar vista de pedidos si es esa vista
  if (view === 'orders') renderOrders();
}

/* ================================================
   MODO OSCURO / CLARO
   ================================================ */
function initTheme() {
  const saved = localStorage.getItem('sapori-theme') || 'light';
  applyTheme(saved);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const current = document.body.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  document.body.setAttribute('data-theme', theme);
  document.querySelector('.theme-icon').setAttribute('data-lucide', isDark ? 'sun' : 'moon');
  document.getElementById('themeText').textContent = isDark ? 'Modo Claro' : 'Modo Oscuro';
  localStorage.setItem('sapori-theme', theme);
  lucide.createIcons();
}

/* ================================================
   DESCARGA DEL CÓDIGO
   ================================================ */
function downloadFile(filename) {
  const html = document.documentElement.outerHTML;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`✅ ${filename} descargado`);
}

window.downloadAdmin    = () => downloadFile('admin-sapori.html');
window.downloadStore    = () => downloadFile('tienda-sapori.html');
window.downloadComplete = () => downloadFile('sapori-completo.html');

/* ================================================
   INICIALIZACIÓN — punto de entrada
   ================================================ */
(async function init() {

  /* ── SDK de datos ── */
  if (window.dataSdk) {
    await window.dataSdk.init({
      onDataChanged(data) {
        allData     = data;
        recordCount = data.length;
        renderProducts();
        renderReservations();
        renderAnalytics();
        renderOrders();
      }
    });
  }

  /* ── SDK de personalización ── */
  if (window.elementSdk) {
    window.elementSdk.init({
      defaultConfig: DEFAULT_CONFIG,
      onConfigChange: async () => {},
      mapToCapabilities: config => ({
        recolorables: [
          { get: () => config.background_color       || DEFAULT_CONFIG.background_color,       set: v => window.elementSdk.setConfig({ background_color: v }) },
          { get: () => config.surface_color          || DEFAULT_CONFIG.surface_color,          set: v => window.elementSdk.setConfig({ surface_color: v }) },
          { get: () => config.text_color             || DEFAULT_CONFIG.text_color,             set: v => window.elementSdk.setConfig({ text_color: v }) },
          { get: () => config.primary_action_color   || DEFAULT_CONFIG.primary_action_color,   set: v => window.elementSdk.setConfig({ primary_action_color: v }) },
          { get: () => config.secondary_action_color || DEFAULT_CONFIG.secondary_action_color, set: v => window.elementSdk.setConfig({ secondary_action_color: v }) },
        ],
        borderables:  [],
        fontEditable: { get: () => config.font_family || DEFAULT_CONFIG.font_family, set: v => window.elementSdk.setConfig({ font_family: v }) },
        fontSizeable: { get: () => config.font_size   || DEFAULT_CONFIG.font_size,   set: v => window.elementSdk.setConfig({ font_size: v }) }
      }),
      mapToEditPanelValues: config => new Map([
        ['restaurant_name', config.restaurant_name || DEFAULT_CONFIG.restaurant_name],
        ['tagline',         config.tagline         || DEFAULT_CONFIG.tagline],
        ['hero_heading',    config.hero_heading    || DEFAULT_CONFIG.hero_heading],
        ['about_text',      config.about_text      || DEFAULT_CONFIG.about_text],
        ['address_text',    config.address_text    || DEFAULT_CONFIG.address_text],
        ['phone_text',      config.phone_text      || DEFAULT_CONFIG.phone_text],
      ])
    });
  }

  /* ── Navegación del sidebar ── */
  document.querySelectorAll('.sidebar-nav').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  /* ── Modal de producto ── */
  document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
  document.getElementById('closeModal').addEventListener('click', closeProductModal);
  document.getElementById('productModal').addEventListener('click', e => {
    if (e.target.id === 'productModal') closeProductModal();
  });

  /* ── Subida de fotos ── */
  let currentPhotoData = null;
  
  document.getElementById('uploadPhotoBtn').addEventListener('click', () => {
    document.getElementById('productPhoto').click();
  });
  
  document.getElementById('productPhoto').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 2 * 1024 * 1024) {
      showToast('La foto debe ser menor a 2MB', 'error');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = e => {
      currentPhotoData = e.target.result;
      const preview = document.getElementById('photoPreview');
      const placeholder = document.getElementById('photoPlaceholder');
      preview.src = currentPhotoData;
      preview.classList.remove('hidden');
      placeholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  });

  /* ── Validación de campos ── */
  document.getElementById('productName').addEventListener('input', e => {
    e.target.value = e.target.value.replace(/[^A-Za-zÀ-ÿ\s]/g, '');
  });
  
  document.getElementById('productPrice').addEventListener('input', e => {
    e.target.value = e.target.value.replace(/[^0-9]/g, '');
  });

  /* ── Formulario de producto (crear / editar) ── */
  document.getElementById('productForm').addEventListener('submit', async e => {
    e.preventDefault();

    const name = document.getElementById('productName').value.trim();
    const category = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const description = document.getElementById('productDescription').value.trim();

    // Validaciones
    if (!name || !category || !price || !description) {
      showToast('⚠️ Completa todos los campos requeridos', 'error');
      return;
    }
    
    if (!/^[A-Za-zÀ-ÿ\s]+$/.test(name)) {
      showToast('⚠️ El nombre solo puede tener letras', 'error');
      return;
    }
    
    if (isNaN(price) || price <= 0) {
      showToast('⚠️ Ingresa un precio válido', 'error');
      return;
    }
    
    const stock = parseInt(document.getElementById('productStock').value);
    if (isNaN(stock) || stock < 0) {
      showToast('⚠️ Ingresa un stock válido', 'error');
      return;
    }

    const btn = document.getElementById('submitProductBtn');
    btn.disabled = true;
    btn.textContent = '⏳ Guardando...';

    const payload = {
      name:        name,
      category:    category,
      price:       price,
      stock:      parseInt(document.getElementById('productStock').value) || 0,
      description: description,
      photo:       currentPhotoData || '',
      popular:     0,
      cal:         0,
      ingredients: [],
      status:      'active',
      created_at:  new Date().toISOString()
    };

    try {
      let result;
      if (currentEditingId) {
        const existing = allData.find(p => p.id === currentEditingId);
        result = await window.dataSdk.update({ ...existing, ...payload });
      } else {
        result = await window.dataSdk.create({
          type: 'product',
          id: `prod_${Date.now()}`,
          ...payload,
          email: '', phone: '', date: '', time: '', guests: 0,
          message: '', dish_id: '', rating: 0, review_text: ''
        });
      }

      if (result.isOk) {
        showToast('✅ Producto guardado correctamente');
        closeProductModal();
      } else {
        showToast('❌ Error al guardar: ' + (result.error || 'Unknown'), 'error');
      }
    } catch (err) {
      showToast('❌ Error: ' + err.message, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Guardar Producto';
    }
  });

  /* ── Botón eliminar (dentro del modal) ── */
  document.getElementById('deleteProductBtn').addEventListener('click', async () => {
    if (!confirm('¿Eliminar este producto?')) return;
    const product = allData.find(p => p.id === currentEditingId);
    if (!product) return;
    const result = await window.dataSdk.delete(product);
    if (result.isOk) { showToast('✅ Producto eliminado'); closeProductModal(); }
    else showToast('Error al eliminar', 'error');
  });

  /* ── Búsqueda de productos ── */
  document.getElementById('searchProducts').addEventListener('input', e => {
    const query = e.target.value.toLowerCase();
    document.querySelectorAll('#productsTable tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none';
    });
  });

  /* ── Configuración ── */
  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    showToast('✅ Cambios guardados');
  });

  /* ── Categorías ── */
  document.getElementById('addCategoryBtn').addEventListener('click', addCategory);
  document.getElementById('newCategoryName').addEventListener('keypress', e => {
    if (e.key === 'Enter') addCategory();
  });
  renderCategories();

  /* ── Tema ── */
  initTheme();

  /* ── Render inicial ── */
  lucide.createIcons();
  renderProducts();
  renderReservations();
  renderAnalytics();
})();
