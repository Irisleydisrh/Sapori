/* ================================================
    SAPORI — Datos Compartidos (data.js)
    Catálogo simplificado de ejemplos
    ================================================ */

const DISHES = [
  // POSTRES
  { id: 'bienmesabe', name: 'Bienmesabe Cubano', cat: 'postres', price: 150, emoji: '🧁', desc: 'Bizuelo glaseado con coco rallado' },
  { id: 'flan', name: 'Flan de Queso', cat: 'postres', price: 120, emoji: '🍮', desc: 'Flan cubano con caramelo y queso crema' },
  { id: 'pastelcoco', name: 'Pastel de Coco', cat: 'postres', price: 180, emoji: '🥥', desc: 'Capón glaseado con merengue de coco' },
  { id: 'buñuelos', name: 'Buñuelos de Yuca', cat: 'postres', price: 80, emoji: '🍩', desc: 'Crujientes por fuera, suaves por dentro' },
  // PANADERÍA
  { id: 'concha', name: 'Conchas Cubanas', cat: 'panaderia', price: 45, emoji: '🥯', desc: 'Pan dulce mexicano' },
  { id: 'croissant', name: 'Croissant', cat: 'panaderia', price: 75, emoji: '🥐', desc: 'Mantequilla francesa laminada' },
  { id: 'donut', name: 'Donuts Glaseados', cat: 'panaderia', price: 55, emoji: '🍩', desc: 'Donuts esponjosos con glaseado' },
  // SALADOS
  { id: 'sandwich', name: 'Sándwich Jamón y Queso', cat: 'salados', price: 120, emoji: '🥪', desc: 'Sándwich clásico cubano' },
  { id: 'croquet', name: 'Croquet', cat: 'salados', price: 45, emoji: '🍡', desc: 'Croquet de jamón' },
  // BEBIDAS
  { id: 'coffee', name: 'Café Latte', cat: 'bebidas', price: 45, emoji: '☕', desc: 'Café con leche' },
  { id: 'juice', name: 'Jugo Natural', cat: 'bebidas', price: 35, emoji: '🧃', desc: 'Jugo de frutas naturales' },
  { id: 'milkshake', name: 'Milkshake', cat: 'bebidas', price: 65, emoji: '🥤', desc: 'Milkshake de vainilla' },
  // BRUNCH
  { id: 'brunch1', name: 'Desayuno Cubano', cat: 'brunch', price: 250, emoji: '🍳', desc: 'Huevos, jamón, pan y café' },
  { id: 'brunch2', name: 'Brunch Especial', cat: 'brunch', price: 320, emoji: '🥞', desc: 'PAN con huevos y jugo' }
];

/* ── Configuración por defecto ── */
const DEFAULT_CONFIG = {
  restaurant_name: 'Sapori',
  about_text: 'Desde 2024, Sapori trae los mejores sabores a tu mesa.',
  address_text: 'Calle 31 entre 6 y 8, Miramar, Playa, La Habana',
  phone_text: '+53 7201 2345',
  background_color: '#ffffff',
  surface_color: '#f9fafb',
  text_color: '#111827',
  primary_action_color: '#DC2626',
  secondary_action_color: '#991b1b',
  font_family: 'Outfit',
  font_size: 16
};