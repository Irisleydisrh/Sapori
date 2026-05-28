/* ================================================
    SAPORI — Data SDK (con fallback local)
    Intenta conectar a la API, si falla usa localStorage
    ================================================ */

const API_URL = 'http://localhost:3001/api';
let useAPI = true; // Se desactiva si la API no responde

(function() {
  let data = [];
  let onDataChanged = null;

  // Cargar datos
  async function loadData() {
    // Intentar cargar de la API primero
    try {
      const productsRes = await fetch(`${API_URL}/products?status=active`, { 
        method: 'GET',
        signal: AbortSignal.timeout(3000) 
      });
      
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        
        const ordersRes = await fetch(`${API_URL}/orders`);
        const ordersData = ordersRes.ok ? await ordersRes.json() : { data: [] };
        
        const reservationsRes = await fetch(`${API_URL}/reservations`);
        const reservationsData = reservationsRes.ok ? await reservationsRes.json() : { data: [] };
        
        data = [
          ...(productsData.data || []),
          ...(ordersData.data || []),
          ...(reservationsData.data || [])
        ];
        
        console.log('📡 Datos cargados desde API');
        return;
      }
    } catch (e) {
      console.log('⚠️ API no disponible, usando datos locales');
      useAPI = false;
    }
    
    // Fallback a localStorage
    try {
      const saved = localStorage.getItem('sapori-data');
      data = saved ? JSON.parse(saved) : [];
    } catch (err) {
      data = [];
    }
  }

  // Guardar en localStorage (backup)
  function saveData() {
    if (!useAPI) {
      localStorage.setItem('sapori-data', JSON.stringify(data));
    }
  }

  function getDefaultDishes() {
    if (typeof DISHES !== 'undefined') {
      return DISHES.map(d => ({ ...d, type: 'product' }));
    }
    return [];
  }

  // Llamada a la API
  async function apiCall(endpoint, method = 'GET', body = null) {
    if (!useAPI) return null;
    
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    
    try {
      const res = await fetch(`${API_URL}/${endpoint}`, options);
      return res.ok ? res.json() : null;
    } catch (e) {
      return null;
    }
  }

  // API pública
  window.dataSdk = {
    init: async function(config) {
      onDataChanged = config.onDataChanged || (() => {});
      await loadData();

      // Si no hay productos, usar los por defecto
      const savedProducts = data.filter(d => d.type === 'product');
      if (savedProducts.length === 0) {
        data = getDefaultDishes();
        saveData();
      }

      onDataChanged(data);
    },

    create: async function(item) {
      let result = await apiCall(item.type === 'order' ? 'orders' : 
                                item.type === 'reservation' ? 'reservations' : 'products', 
                                'POST', item);
      
      // Si la API falló, usar localStorage
      if (!result) {
        data.push(item);
        saveData();
        onDataChanged(data);
        return { isOk: true, data: item };
      }
      
      data.push(item);
      onDataChanged(data);
      return { isOk: true, data: item };
    },

    update: async function(item) {
      let result = await apiCall(`${item.type === 'order' ? 'orders' : 
                                  item.type === 'reservation' ? 'reservations' : 'products'}/${item.id}`, 
                                  'PUT', item);
      
      if (!result) {
        const idx = data.findIndex(d => d.id === item.id);
        if (idx >= 0) {
          data[idx] = item;
          saveData();
          onDataChanged(data);
        }
        return { isOk: true };
      }
      
      const idx = data.findIndex(d => d.id === item.id);
      if (idx >= 0) {
        data[idx] = item;
        onDataChanged(data);
      }
      return { isOk: true };
    },

    delete: async function(item) {
      await apiCall(`${item.type === 'order' ? 'orders' : 
                   item.type === 'reservation' ? 'reservations' : 'products'}/${item.id}`, 
                   'DELETE');
      
      data = data.filter(d => d.id !== item.id);
      saveData();
      onDataChanged(data);
      
      return { isOk: true };
    },

    getAll: function() {
      return data;
    }
  };
})();