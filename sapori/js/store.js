/* ================================================
   SAPORI — Lógica de la Tienda (store.js)
   Depende de: data.js
   ================================================ */

/* ── Estado global de la tienda ── */
let cart       = [];
let favorites  = JSON.parse(localStorage.getItem('sapori_favs') || '[]');
let allData    = [];      // datos del SDK (reseñas, reservas, etc.)
let recordCount = 0;

// Colores: dorado en lugar de rojo
const GOLD = '#D4A930';
const GOLD_LIGHT = '#E5C76B';

// Filtros del menú
let currentFilter = 'all';
let currentSort   = 'default';
let maxPrice      = 500;

// Calendario
let selectedDate = null;
let selectedTime = null;
let calMonth     = new Date().getMonth();
let calYear      = new Date().getFullYear();

// Slider de testimonios
let testIndex = 0;

/* ================================================
   TOAST (notificaciones temporales)
   ================================================ */
function showToast(msg, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');

  const colorMap = {
    success: 'bg-green-50 border-green-600/30 text-green-700',
    error:   'bg-red-50 border-red-600/30 text-red-700',
    info:    'bg-yellow-50 border-yellow-500/30 text-yellow-700'
  };
  toast.className = `toast ${colorMap[type] || colorMap.success} border rounded-xl px-4 py-3 text-sm max-w-xs shadow-lg`;
  toast.textContent = msg;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ================================================
   MENÚ — Filtrado, ordenamiento y renderizado
   ================================================ */

/** Devuelve los platos según filtro, orden y precio máximo activos */
function getFilteredDishes() {
  // 首先使用 admin 中添加的产品，如果没有则使用默认的 DISHES
  let dishes = [];
  const productsFromAdmin = allData.filter(d => d.type === 'product' && d.status === 'active');
  
  if (productsFromAdmin.length > 0) {
    // 使用来自 admin 的产品
    dishes = productsFromAdmin.map(p => ({
      id: p.id,
      name: p.name,
      cat: p.category,
      category: p.category,
      price: p.price,
      stock: p.stock,
      photo: p.photo,
      desc: p.description || p.desc || '',
      popular: p.popular || 4.5,
      cal: p.cal || 0,
      emoji: '🧁'
    }));
  } else if (DISHES.length > 0) {
    // 如果没有保存的产品，使用默认的 DISHES
    dishes = [...DISHES].map(d => ({
      ...d,
      category: d.cat
    }));
  }

  // Filtro de categoría (soporta tanto 'cat' como 'category')
  if (currentFilter !== 'all') {
    dishes = dishes.filter(d => (d.cat || d.category) === currentFilter);
  }

  // Filtro de precio máximo
  dishes = dishes.filter(d => (d.price || 0) <= maxPrice);

  // Ordenamiento
  switch (currentSort) {
    case 'price-asc':  dishes.sort((a, b) => (a.price || 0)   - (b.price || 0));   break;
    case 'price-desc': dishes.sort((a, b) => (b.price || 0)   - (a.price || 0));   break;
    case 'popular':    dishes.sort((a, b) => (b.popular || 0) - (a.popular || 0)); break;
    case 'calories':   dishes.sort((a, b) => (a.cal || 0)     - (b.cal || 0));     break;
  }

  return dishes;
}

/** Renderiza las tarjetas del menú en el grid */
function renderMenu() {
  const grid  = document.getElementById('menuGrid');
  const empty = document.getElementById('menuEmpty');
  const dishes = getFilteredDishes();

  if (dishes.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  // Usar DocumentFragment para mejor rendimiento
  const fragment = document.createDocumentFragment();

  // Agrupar reseñas por plato
  const reviewsByDish = {};
  allData.filter(d => d.type === 'review').forEach(r => {
    if (!reviewsByDish[r.dish_id]) reviewsByDish[r.dish_id] = [];
    reviewsByDish[r.dish_id].push(r);
  });

  grid.innerHTML = dishes.map((dish, i) => {
    const isFav    = favorites.includes(dish.id);
    const reviews  = reviewsByDish[dish.id] || [];
    const avgRating = reviews.length
      ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : dish.popular;
    const inCart = cart.filter(c => c.id === dish.id).length;

    return `
      <div class="dish-card bg-white rounded-2xl overflow-hidden border border-gray-200 cursor-pointer shadow-sm hover:shadow-md transition-all hover:scale-[1.02]"
           style="animation-delay:${i * 0.03}s" data-dish="${dish.id}">

        <!-- Imagen / foto -->
        <div class="relative h-40 bg-gradient-to-br from-red-50 to-red-100/30 flex items-center justify-center overflow-hidden">
          ${dish.photo 
            ? `<img src="${dish.photo}" class="w-full h-full object-cover">`
            : `<span class="text-6xl">🧁</span>`
          }

          <!-- Botón favorito -->
          <button class="fav-heart absolute top-3 right-3 ${isFav ? 'liked text-red-500' : 'text-white/70'}"
                  data-fav="${dish.id}" aria-label="Favorito">
            <i data-lucide="heart" style="width:22px;height:22px;${isFav ? 'fill:currentColor' : ''}"></i>
          </button>

          <!-- Indicador en carrito -->
          ${inCart > 0 ? `<span class="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">${inCart} en carrito</span>` : ''}
        </div>

        <!-- Info -->
        <div class="p-5">
          <div class="flex items-start justify-between gap-2 mb-2">
            <h3 class="font-display text-lg text-gray-900 leading-tight">${dish.name}</h3>
            <span class="text-red-500 font-bold whitespace-nowrap">$${dish.price}</span>
          </div>
          <p class="text-xs text-gray-500 mb-3 line-clamp-2">${dish.desc || dish.description}</p>
          <div class="flex items-center justify-between">
            <span class="text-xs text-gray-400 capitalize">${dish.category}</span>
            ${(dish.stock || 0) > 0 
              ? `<button class="add-cart-btn px-3 py-1 rounded-full bg-red-500 text-white text-xs font-medium hover:bg-red-600 transition-colors"
                      data-add="${dish.id}">+ Agregar</button>`
              : `<span class="text-xs text-red-500 font-medium">Sin stock</span>`
            }
          </div>
          ${dish.stock > 0 && dish.stock <= 5 ? `<p class="text-xs text-orange-500 mt-1">¡Últimas ${dish.stock} unidades!</p>` : ''}
        </div>
      </div>`;
  }).join('');

  lucide.createIcons();
  attachMenuListeners();
}

/** Agrega los eventos de click a los botones del menú */
function attachMenuListeners() {
  // Favoritos
  document.querySelectorAll('[data-fav]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = btn.dataset.fav;
      favorites = favorites.includes(id)
        ? favorites.filter(f => f !== id)
        : [...favorites, id];
      localStorage.setItem('sapori_favs', JSON.stringify(favorites));
      renderMenu();
      showToast(favorites.includes(id) ? '❤️ Añadido a favoritos' : '💛 Removido de favoritos', 'info');
    });
  });

  // Agregar al carrito
  document.querySelectorAll('[data-add]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const dish = getFilteredDishes().find(d => d.id === btn.dataset.add);
      if (dish) { cart.push({ ...dish }); renderCart(); renderMenu(); showToast(`${dish.emoji || '🧁'} ${dish.name} agregado`); }
    });
  });

  // Abrir modal de plato
  document.querySelectorAll('[data-dish]').forEach(card => {
    card.addEventListener('click', () => openDishModal(card.dataset.dish));
  });
}

/* ================================================
   MODAL DE PLATO (detalle, reseñas, relacionados)
   ================================================ */
function openDishModal(dishId) {
  const dish = DISHES.find(x => x.id === dishId);
  if (!dish) return;

  const reviews = allData.filter(r => r.type === 'review' && r.dish_id === dishId);
  const related = DISHES.filter(d => d.cat === dish.cat && d.id !== dishId).slice(0, 3);

  const modal   = document.getElementById('dishModal');
  const content = document.getElementById('dishModalContent');

  content.innerHTML = `
    <!-- Cabecera con emoji -->
    <div class="h-48 bg-gradient-to-br from-red-50 to-gray-50 flex items-center justify-center relative">
      <span class="text-8xl">${dish.emoji}</span>
      <button id="closeDishModal"
              class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center text-black/60 hover:text-black"
              aria-label="Cerrar">
        <i data-lucide="x" style="width:18px;height:18px"></i>
      </button>
    </div>

    <div class="p-6">
      <!-- Nombre y favorito -->
      <div class="flex items-start justify-between mb-2">
        <div>
          <h2 class="font-display text-2xl text-gray-900">${dish.name}</h2>
          <p class="text-xs text-black/40 capitalize">${dish.cat}</p>
        </div>
        <button id="modalFav" class="text-gray-300 hover:text-red-500 transition-colors" aria-label="Favorito">
          <i data-lucide="heart" style="width:24px;height:24px"></i>
        </button>
      </div>
      <p class="text-black/50 text-sm mb-4">${dish.desc}</p>

      <!-- Stats rápidas -->
      <div class="grid grid-cols-3 gap-3 mb-4 p-3 rounded-lg bg-gray-50 border border-black/10">
        <div class="text-center border-r border-gray-200">
          <div class="text-[#D4A930] font-bold">★ ${dish.popular}</div>
          <div class="text-xs text-black/40">Rating</div>
        </div>
        <div class="text-center border-r border-gray-200">
          <div class="text-[#D4A930] font-bold">${dish.cal}</div>
          <div class="text-xs text-black/40">Calorías</div>
        </div>
        <div class="text-center">
          <div class="text-[#D4A930] font-display text-xl">$${dish.price}</div>
          <div class="text-xs text-black/40">Precio</div>
        </div>
      </div>

      <!-- Ingredientes -->
      <div class="mb-4">
        <h4 class="text-sm font-medium text-[#D4A930] mb-2 flex items-center gap-2">
          <i data-lucide="leaf" style="width:16px;height:16px"></i> Ingredientes
        </h4>
        <div class="flex flex-wrap gap-2">
          ${dish.ingredients.map((ing, idx) =>
            `<span class="px-2 py-1 rounded-full bg-red-500/10 text-[#D4A930] text-xs animate-fadeInUp"
                   style="animation-delay:${idx * 0.05}s">${ing}</span>`
          ).join('')}
        </div>
      </div>

      <!-- CTA principal -->
      <button class="modal-add-cart glow-btn w-full py-3 rounded-xl bg-red-500 text-white font-semibold mb-6 flex items-center justify-center gap-2"
              data-add="${dish.id}">
        <i data-lucide="shopping-bag" style="width:18px;height:18px"></i>
        Agregar al Pedido — $${dish.price}
      </button>

      <!-- Reseñas existentes -->
      <div class="border-t border-black/10 pt-4 mb-4">
        <h4 class="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <span class="pulse-badge"></span> Reseñas (${reviews.length})
        </h4>
        ${reviews.length
          ? reviews.slice(0, 3).map(r => `
              <div class="mb-3 p-3 rounded-xl bg-gray-50 border border-gray-200 hover:border-red-300 transition-colors">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[#D4A930] text-xs">${'★'.repeat(r.rating || 5)}</span>
                  <span class="text-xs text-black/50">${r.name || 'Anónimo'}</span>
                </div>
                <p class="text-xs text-black/60">"${r.review_text || ''}"</p>
              </div>`).join('')
          : '<p class="text-xs text-black/30 italic">Sin reseñas aún — ¡sé el primero!</p>'
        }
      </div>

      <!-- Platos relacionados -->
      ${related.length ? `
        <div class="border-t border-black/10 pt-4 mb-4">
          <h4 class="text-sm font-medium text-[#D4A930] mb-3 flex items-center gap-2">
            <i data-lucide="sparkles" style="width:16px;height:16px"></i> También te gustará
          </h4>
          <div class="space-y-2">
            ${related.map((rd, idx) => `
              <div class="recommendation-card" style="animation-delay:${idx * 0.1}s" data-rec="${rd.id}">
                <div class="text-3xl mb-1">${rd.emoji}</div>
                <div class="text-sm font-semibold text-gray-900">${rd.name}</div>
                <div class="text-sm font-bold text-[#D4A930]">$${rd.price}</div>
              </div>`).join('')}
          </div>
        </div>` : ''}

      <!-- Formulario de reseña -->
      <div class="bg-gray-50 border border-black/10 rounded-xl p-4">
        <h5 class="text-xs text-black/60 mb-3 flex items-center gap-2">
          <i data-lucide="star" style="width:14px;height:14px"></i> Deja tu reseña
        </h5>
        <div class="flex gap-1 mb-2" id="modalStars">
          ${[1,2,3,4,5].map(s =>
            `<button class="star-btn text-black/20 text-lg" data-star="${s}" aria-label="${s} estrellas">★</button>`
          ).join('')}
        </div>
        <input type="text" id="reviewName" placeholder="Tu nombre (opcional)"
               class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-900 mb-2 focus:border-red-500 outline-none placeholder-black/20">
        <textarea id="reviewText" placeholder="¿Qué te pareció?" rows="2"
                  class="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-900 mb-2 focus:border-red-500 outline-none resize-none placeholder-black/20"></textarea>
        <button id="submitReview" class="px-4 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-[#D4A930] text-xs font-semibold hover:bg-red-500/20 transition-all"
                data-dish="${dish.id}">Enviar Reseña</button>
      </div>
    </div>`;

  modal.classList.remove('hidden');
  lucide.createIcons();

  // — Botón cerrar —
  document.getElementById('closeDishModal').addEventListener('click', () => modal.classList.add('hidden'));
  document.getElementById('dishModalBackdrop').addEventListener('click', () => modal.classList.add('hidden'));

  // — Favorito en modal —
  document.getElementById('modalFav').addEventListener('click', () => {
    favorites = favorites.includes(dish.id)
      ? favorites.filter(f => f !== dish.id)
      : [...favorites, dish.id];
    localStorage.setItem('sapori_favs', JSON.stringify(favorites));
    showToast(favorites.includes(dish.id) ? '❤️ Favorito guardado' : 'Removido de favoritos', 'info');
  });

  // — Platos relacionados —
  document.querySelectorAll('[data-rec]').forEach(card => {
    card.addEventListener('click', () => {
      modal.classList.add('hidden');
      setTimeout(() => openDishModal(card.dataset.rec), 100);
    });
  });

  // — Estrellas de reseña —
  let selectedStars = 5;
  const starBtns = document.querySelectorAll('#modalStars .star-btn');
  starBtns.forEach(btn => btn.classList.add('active', 'text-[#D4A930]')); // default 5 estrellas

  starBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectedStars = parseInt(btn.dataset.star);
      starBtns.forEach((b, i) => {
        b.classList.toggle('active', i < selectedStars);
        b.classList.toggle('text-[#D4A930]', i < selectedStars);
        b.classList.toggle('text-black/20', i >= selectedStars);
      });
    });
  });

  // — Enviar reseña —
  document.getElementById('submitReview').addEventListener('click', async () => {
    const name = document.getElementById('reviewName').value.trim();
    const text = document.getElementById('reviewText').value.trim();
    if (!text) { showToast('Escribe tu opinión', 'error'); return; }
    if (recordCount >= 999) { showToast('Límite de datos alcanzado', 'error'); return; }

    const btn = document.getElementById('submitReview');
    btn.disabled = true; btn.textContent = 'Enviando...';

    const result = await window.dataSdk.create({
      type: 'review', dish_id: dishId,
      name: name || 'Anónimo', rating: selectedStars, review_text: text,
      status: 'active', created_at: new Date().toISOString(),
      email: '', phone: '', date: '', time: '', guests: 0, message: ''
    });

    btn.disabled = false; btn.textContent = 'Enviar Reseña';
    if (result.isOk) { showToast('¡Gracias por tu reseña! ⭐'); openDishModal(dishId); }
    else showToast('Error al enviar', 'error');
  });

  // — Agregar al carrito desde modal —
  document.querySelector('.modal-add-cart').addEventListener('click', () => {
    cart.push({ ...dish });
    renderCart(); renderMenu();
    showToast(`${dish.emoji} ${dish.name} agregado`);
  });
}

/* ================================================
   CARRITO
   ================================================ */
function renderCart() {
  const items  = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  const count  = document.getElementById('cartCount');

  if (cart.length === 0) {
    items.innerHTML = '<p class="text-black/30 text-sm text-center py-4">Tu carrito está vacío. Agrega platos desde el menú.</p>';
    footer.classList.add('hidden');
    count.textContent = '0 items';
    return;
  }

  // Agrupar ítems iguales
  const grouped = {};
  cart.forEach(item => {
    if (!grouped[item.id]) grouped[item.id] = { ...item, qty: 0 };
    grouped[item.id].qty++;
  });

  items.innerHTML = Object.values(grouped).map(g => `
    <div class="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-black/5">
      <div class="flex items-center gap-3">
        <span class="text-2xl">${g.emoji}</span>
        <div>
          <p class="text-sm text-gray-900">${g.name}</p>
          <p class="text-xs text-black/40">$${g.price} × ${g.qty}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-[#D4A930] font-semibold">$${g.price * g.qty}</span>
        <button class="cart-remove text-black/30 hover:text-red-400 transition-colors" data-remove="${g.id}" aria-label="Quitar">
          <i data-lucide="x" style="width:16px;height:16px"></i>
        </button>
      </div>
    </div>`).join('');

  const total = cart.reduce((s, i) => s + i.price, 0);
  document.getElementById('cartTotal').textContent = `$${total}`;
  count.textContent = `${cart.length} items`;
  footer.classList.remove('hidden');
  lucide.createIcons();

  document.querySelectorAll('.cart-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = cart.findIndex(c => c.id === btn.dataset.remove);
      if (idx > -1) cart.splice(idx, 1);
      renderCart(); renderMenu();
    });
  });
}

/* ================================================
   CALENDARIO DE RESERVAS
   ================================================ */
function renderCalendar() {
  const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  document.getElementById('calTitle').textContent = `${months[calMonth]} ${calYear}`;

  const today     = new Date();
  const firstDay  = new Date(calYear, calMonth, 1).getDay();
  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
  const startDay  = firstDay === 0 ? 6 : firstDay - 1; // Lunes primero

  let html = '';
  for (let i = 0; i < startDay; i++) html += '<div></div>';

  for (let d = 1; d <= totalDays; d++) {
    const date   = new Date(calYear, calMonth, d);
    const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isToday = d === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear();
    const isSel  = selectedDate
      && selectedDate.getDate() === d
      && selectedDate.getMonth() === calMonth
      && selectedDate.getFullYear() === calYear;

    const cls = [
      'cal-day w-full aspect-square rounded-lg flex items-center justify-center text-sm cursor-pointer text-gray-700',
      isPast   ? 'cal-disabled' : '',
      isToday  ? 'cal-today'    : '',
      isSel    ? 'cal-selected' : ''
    ].join(' ');

    html += `<div class="${cls}" data-day="${d}">${d}</div>`;
  }

  document.getElementById('calGrid').innerHTML = html;

  document.querySelectorAll('.cal-day:not(.cal-disabled)').forEach(el => {
    el.addEventListener('click', () => {
      selectedDate = new Date(calYear, calMonth, parseInt(el.dataset.day));
      document.getElementById('resDate').value = selectedDate.toLocaleDateString('es-MX', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      });
      renderCalendar();
      renderTimeSlots();
    });
  });
}

function renderTimeSlots() {
  const container = document.getElementById('timeSlots');
  const grid      = document.getElementById('timeSlotsGrid');
  container.classList.remove('hidden');

  const unavailable = [2, 5, 9]; // índices de horarios ocupados (demo)

  grid.innerHTML = TIME_SLOTS.map((slot, i) => {
    const available = !unavailable.includes(i);
    const isSelected = selectedTime === slot;
    const cls = available
      ? isSelected
        ? 'bg-red-500 text-white font-semibold'
        : 'bg-white text-black/60 hover:border-red-500 border border-gray-200'
      : 'bg-gray-50 text-black/20 cursor-not-allowed line-through';

    return `<button class="time-slot px-3 py-2 rounded-lg text-sm ${cls}"
                    ${available ? `data-time="${slot}"` : 'disabled'}>${slot}</button>`;
  }).join('');

  grid.querySelectorAll('[data-time]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedTime = btn.dataset.time;
      document.getElementById('resTime').value = selectedTime;
      renderTimeSlots();
    });
  });
}

/* ================================================
   TESTIMONIOS
   ================================================ */
function renderTestimonials() {
  const track = document.getElementById('testimonialTrack');
  const dots  = document.getElementById('testDots');

  track.innerHTML = TESTIMONIALS.map(t => `
    <div class="w-full flex-shrink-0 px-4">
      <div class="bg-gray-50 rounded-2xl p-8 border border-black/10 text-center max-w-xl mx-auto">
        <div class="text-4xl mb-4">${t.avatar}</div>
        <div class="text-[#D4A930] mb-3">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
        <p class="text-black/70 italic font-light mb-4">"${t.text}"</p>
        <p class="text-sm text-[#D4A930] font-medium">— ${t.name}</p>
      </div>
    </div>`).join('');

  dots.innerHTML = TESTIMONIALS.map((_, i) =>
    `<div class="w-2 h-2 rounded-full ${i === 0 ? 'bg-red-500' : 'bg-black/20'} transition-colors test-dot"></div>`
  ).join('');

  updateTestimonialSlider();
}

function updateTestimonialSlider() {
  document.getElementById('testimonialTrack').style.transform = `translateX(-${testIndex * 100}%)`;
  document.querySelectorAll('.test-dot').forEach((dot, i) => {
    dot.className = `w-2 h-2 rounded-full ${i === testIndex ? 'bg-red-500' : 'bg-black/20'} transition-colors test-dot`;
  });
}

/* ================================================
   CONTADORES ANIMADOS (sección hero)
   ================================================ */
function animateCounters() {
  document.querySelectorAll('.counter').forEach(counter => {
    const target   = parseInt(counter.dataset.target);
    const duration = 2000;
    const start    = performance.now();

    function update(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.floor(target * eased).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}

/* ================================================
   SCROLL REVEAL
   ================================================ */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ================================================
   GALERÍA — Lightbox
   ================================================ */
function initLightbox() {
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const data = GALLERY_DATA[parseInt(item.dataset.gallery)];
      document.getElementById('lightboxInner').textContent   = data.emoji;
      document.getElementById('lightboxCaption').textContent = data.label;
      document.getElementById('lightbox').classList.remove('hidden');
    });
  });
  document.getElementById('lightboxBackdrop').addEventListener('click', () => {
    document.getElementById('lightbox').classList.add('hidden');
  });
}

/* ================================================
   NAVEGACIÓN PRINCIPAL
   ================================================ */
function initNav() {
  const nav = document.getElementById('mainNav');
  const app = document.getElementById('app');

  app.addEventListener('scroll', () => {
    nav.style.boxShadow = app.scrollTop > 50 ? '0 4px 30px rgba(239,68,68,0.1)' : 'none';
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('mobileMenu').classList.toggle('hidden');
  });

  document.querySelectorAll('#mobileMenu a').forEach(a => {
    a.addEventListener('click', () => document.getElementById('mobileMenu').classList.add('hidden'));
  });
}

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
        renderMenu();
      }
    });
  }

  /* ── SDK de personalización ── */
  if (window.elementSdk) {
    window.elementSdk.init({
      defaultConfig: DEFAULT_CONFIG,
      onConfigChange: applyConfig,
      mapToCapabilities: config => ({
        recolorables: [
          { get: () => config.background_color      || DEFAULT_CONFIG.background_color,      set: v => window.elementSdk.setConfig({ background_color: v }) },
          { get: () => config.surface_color         || DEFAULT_CONFIG.surface_color,         set: v => window.elementSdk.setConfig({ surface_color: v }) },
          { get: () => config.text_color            || DEFAULT_CONFIG.text_color,            set: v => window.elementSdk.setConfig({ text_color: v }) },
          { get: () => config.primary_action_color  || DEFAULT_CONFIG.primary_action_color,  set: v => window.elementSdk.setConfig({ primary_action_color: v }) },
          { get: () => config.secondary_action_color|| DEFAULT_CONFIG.secondary_action_color,set: v => window.elementSdk.setConfig({ secondary_action_color: v }) },
        ],
        borderables: [],
        fontEditable:  { get: () => config.font_family || DEFAULT_CONFIG.font_family, set: v => window.elementSdk.setConfig({ font_family: v }) },
        fontSizeable:  { get: () => config.font_size   || DEFAULT_CONFIG.font_size,   set: v => window.elementSdk.setConfig({ font_size: v }) }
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

  /* ── Filtros del menú ── */
  document.querySelectorAll('.menu-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.menu-filter').forEach(b => {
        b.classList.remove('bg-red-500', 'text-white');
        b.classList.add('border', 'border-black/20', 'text-black/60');
      });
      btn.classList.add('bg-red-500', 'text-white');
      btn.classList.remove('border', 'border-black/20', 'text-black/60');
      currentFilter = btn.dataset.cat;
      renderMenu();
    });
  });

  document.getElementById('sortSelect').addEventListener('change', e => { currentSort = e.target.value; renderMenu(); });
  document.getElementById('priceRange').addEventListener('input', e => {
    maxPrice = parseInt(e.target.value);
    document.getElementById('priceVal').textContent = `$${maxPrice}`;
    renderMenu();
  });

  /* ── Calendario ── */
  document.getElementById('calPrev').addEventListener('click', () => {
    if (--calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  });
  document.getElementById('calNext').addEventListener('click', () => {
    if (++calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  });

  /* ── Contador de personas ── */
  let guests = 2;
  document.getElementById('guestMinus').addEventListener('click', () => { if (guests > 1)  guests--; document.getElementById('guestCount').textContent = guests; });
  document.getElementById('guestPlus').addEventListener('click',  () => { if (guests < 12) guests++; document.getElementById('guestCount').textContent = guests; });

  /* ── Formulario de reserva ── */
  document.getElementById('reservationForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name  = document.getElementById('resName').value.trim();
    const email = document.getElementById('resEmail').value.trim();
    const phone = document.getElementById('resPhone').value.trim();

    if (!selectedDate || !selectedTime) { showToast('Selecciona fecha y hora', 'error'); return; }
    if (!name || !email || !phone)      { showToast('Completa todos los campos', 'error'); return; }
    if (recordCount >= 999)             { showToast('Límite de datos alcanzado', 'error'); return; }

    const btn = document.getElementById('resSubmitBtn');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Reservando...';

    const result = await window.dataSdk.create({
      type: 'reservation', name, email, phone,
      date: selectedDate.toISOString(), time: selectedTime, guests,
      message: document.getElementById('resMessage').value,
      status: 'confirmed', created_at: new Date().toISOString(),
      dish_id: '', rating: 0, review_text: ''
    });

    btn.disabled = false;
    btn.querySelector('span').textContent = 'Confirmar Reserva';

    if (result.isOk) {
      showToast('✅ ¡Reserva confirmada! Te esperamos.');
      document.getElementById('reservationForm').reset();
      selectedDate = null; selectedTime = null;
      document.getElementById('resDate').value = '';
      document.getElementById('resTime').value = '';
      document.getElementById('timeSlots').classList.add('hidden');
      renderCalendar();
    } else {
      showToast('Error al reservar', 'error');
    }
  });

  /* ── Formulario de contacto ── */
  document.getElementById('contactForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name  = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const msg   = document.getElementById('contactMsg').value.trim();

    if (!name || !email || !msg) { showToast('Completa todos los campos', 'error'); return; }
    if (recordCount >= 999)      { showToast('Límite alcanzado', 'error'); return; }

    const btn = document.getElementById('contactSubmitBtn');
    btn.disabled = true;

    const result = await window.dataSdk.create({
      type: 'contact', name, email, phone: '', message: msg,
      date: '', time: '', guests: 0, status: 'new',
      created_at: new Date().toISOString(), dish_id: '', rating: 0, review_text: ''
    });

    btn.disabled = false;
    if (result.isOk) { showToast('✅ Mensaje enviado. ¡Gracias!'); document.getElementById('contactForm').reset(); }
    else showToast('Error al enviar', 'error');
  });

  /* ── Checkout ── */
  document.getElementById('checkoutBtn').addEventListener('click', async () => {
    if (cart.length === 0) {
      showToast('Tu carrito está vacío', 'error');
      return;
    }
    
    const items = cart.map(c => `${c.emoji || '🧁'} ${c.name}`).join(', ');
    const total = cart.reduce((s, c) => s + (c.price || 0), 0);
    
    const btn = document.getElementById('checkoutBtn');
    btn.disabled = true;
    btn.textContent = 'Procesando...';
    
    try {
      const result = await window.dataSdk.create({
        type: 'order',
        id: `order_${Date.now()}`,
        name: 'Cliente',
        email: 'cliente@email.com',
        items: items,
        total: total,
        status: 'pending',
        created_at: new Date().toISOString(),
        phone: '', date: '', time: '', guests: 0,
        message: '', dish_id: '', rating: 0, review_text: ''
      });
      
      if (result.isOk) {
        showToast('🛵 ¡Pedido recibido! Te contactaremos pronto.', 'success');
        cart = []; renderCart(); renderMenu();
      } else {
        showToast('Error al procesar pedido', 'error');
      }
    } catch (e) {
      showToast('Error: ' + e.message, 'error');
    }
    
    btn.disabled = false;
    btn.textContent = 'Hacer Pedido';
  });

  /* ── Testimonios ── */
  document.getElementById('prevTest').addEventListener('click', () => {
    testIndex = (testIndex - 1 + TESTIMONIALS.length) % TESTIMONIALS.length;
    updateTestimonialSlider();
  });
  document.getElementById('nextTest').addEventListener('click', () => {
    testIndex = (testIndex + 1) % TESTIMONIALS.length;
    updateTestimonialSlider();
  });

  /* ── Barra flotante: acciones rápidas ── */
  document.getElementById('quickRecommend').addEventListener('click', () => {
    const random = DISHES[Math.floor(Math.random() * DISHES.length)];
    openDishModal(random.id);
    showToast(`💡 Te recomendamos: ${random.name}`, 'info');
  });
  document.getElementById('quickCall').addEventListener('click', () => window.open('tel:+525551234567'));
  document.getElementById('quickWA').addEventListener('click', () => {
    window.open('https://wa.me/525551234567?text=Hola%20Sapori%21%20Me%20interesa%20hacer%20un%20pedido', '_blank', 'noopener noreferrer');
  });

  /* ── Render inicial ── */
  renderMenu();
  renderCalendar();
  renderTestimonials();
  renderCart();
  initLightbox();
  initNav();
  initScrollReveal();
  animateCounters();
  initHeroSlider();
  initScrollAnimations();
  initMobileMenu();
  initFormValidation();
  initTouchGestures();
  initHoverEffects();
  initScrollToTop();
  lucide.createIcons();
})();

/* ================================================
   APLICAR CONFIGURACIÓN PERSONALIZADA
   ================================================ */
function applyConfig(config) {
  const get = key => config[key] || DEFAULT_CONFIG[key];

  document.body.style.backgroundColor = get('background_color');
  document.body.style.color           = get('text_color');
  document.body.style.fontFamily      = `${get('font_family')}, serif`;
  document.body.style.fontSize        = `${get('font_size')}px`;

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('navBrand',    get('restaurant_name'));
  setText('footerBrand', get('restaurant_name'));
  setText('aboutText',   get('about_text'));
  setText('addressInfo', get('address_text'));
  setText('phoneInfo',   get('phone_text'));

  const heroH = document.getElementById('heroHeading');
  if (heroH) {
    const words = get('hero_heading').split(' ');
    const last  = words.pop();
    heroH.innerHTML = `${words.join(' ')} <em style="color:${get('primary_action_color')}">${last}</em>`;
  }
}

/* ================================================
    HERO SLIDER
    ================================================ */
const heroSlides = [
  { emoji: '🧁', heading: 'Sabores que cuentas', sub: 'Dulcería-Brunch con amor y con sabor' },
  { emoji: '🥐', heading: 'Desayunos Increíbles', sub: 'Croissants frescos cada mañana' },
  { emoji: '🍰', heading: 'Postresstellares', sub: 'Delicias que enamoran' },
  { emoji: '☕', heading: ' Café & Momentos', sub: 'El mejor acompañamiento' }
];

let heroIndex = 0;
let heroInterval = null;

function initHeroSlider() {
  const heading = document.getElementById('heroHeading');
  const sub = document.getElementById('heroSub');
  if (!heading || !sub) return;
  
  const updateSlide = () => {
    const slide = heroSlides[heroIndex];
    heading.innerHTML = `${slide.heading} <em class="text-red-500">dulces</em>`;
    sub.innerHTML = ` ${slide.emoji} | ${slide.sub}`;
  };
  
  heroInterval = setInterval(() => {
    heroIndex = (heroIndex + 1) % heroSlides.length;
    updateSlide();
  }, 5000);
  
  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') heroIndex = (heroIndex + 1) % heroSlides.length;
    if (e.key === 'ArrowLeft') heroIndex = (heroIndex - 1 + heroSlides.length) % heroSlides.length;
    updateSlide();
  });
}

/* ================================================
    INTERACTIVIDAD & ANIMACIONES
    ================================================ */

/* ── Intersection Observer para scroll animations (optimizado) ── */
function initScrollAnimations() {
  // Usar throttle para mejor rendimiento
  let ticking = false;
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // No hacer unobserve para reducir overhead
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  // Observar solo elementos visibles
  setTimeout(() => {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }, 100);
}

/* ── Mobile Menu Toggle ── */
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileMenu');
  const close = document.getElementById('mobileMenuClose');
  
  if (!btn || !menu) return;
  
  btn.addEventListener('click', () => {
    menu.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
  
  const closeMenu = () => {
    menu.classList.remove('open');
    document.body.style.overflow = '';
  };
  
  if (close) close.addEventListener('click', closeMenu);
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

/* ── Loading spinner show/hide ── */
function showLoading(el, show = true) {
  if (!el) return;
  if (show) {
    el.innerHTML = '<div class="spinner mx-auto my-8"></div>';
  } else {
    el.innerHTML = '';
  }
}

/* ── Validación en tiempo real ── */
function initFormValidation() {
  const form = document.getElementById('reservationForm');
  if (!form) return;
  
  const fields = form.querySelectorAll('input[required]');
  fields.forEach(field => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) validateField(field);
    });
  });
}

function validateField(field) {
  const isValid = field.checkValidity();
  field.classList.toggle('error', !isValid);
  
  // Crear o quitar mensaje de error
  let msg = field.nextElementSibling;
  if (msg?.classList.contains('error-msg')) msg.remove();
  
  if (!isValid) {
    msg = document.createElement('p');
    msg.className = 'error-msg text-red-500 text-xs mt-1';
    msg.textContent = field.validationMessage;
    field.parentNode.appendChild(msg);
  }
  
  return isValid;
}

/* ── Touch gestures para slider (swipe) ── */
function initTouchGestures() {
  const track = document.getElementById('testimonialTrack');
  if (!track) return;
  
  let startX = 0;
  let isDragging = false;
  
  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = true;
  }, { passive: true });
  
  track.addEventListener('touchmove', e => {
    if (!isDragging) return;
    const diff = e.touches[0].clientX - startX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) prevTestimonial();
      else nextTestimonial();
      isDragging = false;
    }
  }, { passive: true });
  
  track.addEventListener('touchend', () => {
    isDragging = false;
  });
}

/* ── Hover effects con CSS pero reforzados ── */
function initHoverEffects() {
  // Buttons tienen feedback visual
  document.querySelectorAll('button, a.btn').forEach(btn => {
    btn.classList.add('btn-press');
  });
  
  // Links del nav tienenunderline animado
  document.querySelectorAll('#mainNav a').forEach(link => {
    link.addEventListener('mouseenter', () => {
      link.style.transform = 'translateX(4px)';
    });
    link.addEventListener('mouseleave', () => {
      link.style.transform = 'translateX(0)';
    });
  });
}

/* ── Scroll to top button ── */
function initScrollToTop() {
  const btn = document.createElement('button');
  btn.id = 'scrollToTop';
  btn.innerHTML = '<i data-lucide="arrow-up" style="width:20px;height:20px"></i>';
  btn.className = 'fixed bottom-6 right-6 w-12 h-12 rounded-full bg-red-500 text-white shadow-lg flex items-center justify-center opacity-0 pointer-events-none transition-opacity z-50 hover-scale';
  btn.setAttribute('aria-label', 'Volver arriba');
  document.body.appendChild(btn);
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      btn.classList.add('opacity-0', 'pointer-events-none');
    }
  });
  
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  
  lucide.createIcons();
}
