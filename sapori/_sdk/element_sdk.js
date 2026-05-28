/* ================================================
    SAPORI — Element SDK (lite)
    No requiere backend, usa localStorage
    ================================================ */

(function() {
  const DEFAULT_CONFIG = {
    background_color: '#ffffff',
    surface_color: '#f9fafb',
    text_color: '#111827',
    primary_action_color: '#EF4444',
    secondary_action_color: '#D4A930',
    font_family: 'Outfit',
    font_size: 16,
    restaurant_name: 'Sapori',
    tagline: 'Dulcería & Brunch',
    hero_heading: 'Sabores que cuentan historias',
    about_text: 'Dulces con amor y tradición cubana',
    address_text: 'Calle 31 entre 6 y 8, Miramar, Playa, La Habana',
    phone_text: '+53 7201 2345'
  };

  let currentConfig = {};
  let onConfigChange = null;
  let mapToCapabilitiesFn = null;
  let mapToEditPanelValuesFn = null;

  // Cargar config desde localStorage
  function loadConfig() {
    try {
      const saved = localStorage.getItem('sapori-config');
      currentConfig = saved ? JSON.parse(saved) : { ...DEFAULT_CONFIG };
    } catch (e) {
      currentConfig = { ...DEFAULT_CONFIG };
    }
  }

  // Guardar config
  function saveConfig() {
    localStorage.setItem('sapori-config', JSON.stringify(currentConfig));
  }

  // API pública
  window.elementSdk = {
    init: function(config) {
      DEFAULT_CONFIG.defaultConfig = config.defaultConfig || DEFAULT_CONFIG;
      onConfigChange = config.onConfigChange || (() => {});
      mapToCapabilitiesFn = config.mapToCapabilities || (() => ({}));
      mapToEditPanelValuesFn = config.mapToEditPanelValues || (() => new Map());
      loadConfig();
      this.apply(currentConfig);
    },

    getConfig: function(key) {
      return currentConfig[key] || DEFAULT_CONFIG[key];
    },

    setConfig: function(changes) {
      Object.assign(currentConfig, changes);
      saveConfig();
      if (onConfigChange) onConfigChange(currentConfig);
    },

    apply: function(config) {
      const root = document.documentElement;
      if (config.font_family) {
        root.style.setProperty('--font-body', config.font_family);
      }
    },

    getCapabilities: function() {
      return mapToCapabilitiesFn ? mapToCapabilitiesFn(currentConfig) : {};
    },

    getEditPanelValues: function() {
      return mapToEditPanelValuesFn ? mapToEditPanelValuesFn(currentConfig) : new Map();
    }
  };
})();