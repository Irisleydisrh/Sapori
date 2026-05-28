/* ================================================
    SAPORI — Servidor Backend (Express)
    API REST para la aplicación
    ================================================ */

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(express.json());

// Base de datos simple en archivo JSON
function loadDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
    }
  } catch (e) { console.error('Error:', e.message); }
  return { products: [], orders: [], reservations: [] };
}

function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let db = loadDB();

// ============ PRODUCTOS ============

// GET todos los productos
app.get('/api/products', (req, res) => {
  const { status, category } = req.query;
  let products = db.products.filter(p => p.status === 'active');
  
  if (category && category !== 'all') {
    products = products.filter(p => p.category === category);
  }
  
  res.json({ isOk: true, data: products });
});

// GET producto por ID
app.get('/api/products/:id', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.json({ isOk: false, error: 'Producto no encontrado' });
  }
  res.json({ isOk: true, data: product });
});

// POST crear producto
app.post('/api/products', (req, res) => {
  const product = {
    id: req.body.id || `prod_${Date.now()}`,
    ...req.body,
    status: req.body.status || 'active',
    created_at: req.body.created_at || new Date().toISOString()
  };
  db.products.push(product);
  saveDB(db);
  res.json({ isOk: true, data: product });
});

// PUT actualizar producto
app.put('/api/products/:id', (req, res) => {
  const idx = db.products.findIndex(p => p.id === req.params.id);
  if (idx < 0) {
    return res.json({ isOk: false, error: 'Producto no encontrado' });
  }
  db.products[idx] = { ...db.products[idx], ...req.body };
  saveDB(db);
  res.json({ isOk: true, data: db.products[idx] });
});

// DELETE producto
app.delete('/api/products/:id', (req, res) => {
  const initialLength = db.products.length;
  db.products = db.products.filter(p => p.id !== req.params.id);
  if (db.products.length === initialLength) {
    return res.json({ isOk: false, error: 'Producto no encontrado' });
  }
  saveDB(db);
  res.json({ isOk: true });
});

// ============ PEDIDOS ============

// GET todos los pedidos
app.get('/api/orders', (req, res) => {
  res.json({ isOk: true, data: db.orders });
});

// POST crear pedido
app.post('/api/orders', (req, res) => {
  const order = {
    id: req.body.id || `order_${Date.now()}`,
    name: req.body.name || '',
    email: req.body.email || '',
    items: req.body.items || '',
    total: req.body.total || 0,
    status: 'pending',
    created_at: new Date().toISOString()
  };
  db.orders.push(order);
  saveDB(db);
  res.json({ isOk: true, data: order });
});

// PUT actualizar pedido (ej: marcar completado)
app.put('/api/orders/:id', (req, res) => {
  const idx = db.orders.findIndex(o => o.id === req.params.id);
  if (idx < 0) {
    return res.json({ isOk: false, error: 'Pedido no encontrado' });
  }
  db.orders[idx] = { ...db.orders[idx], ...req.body };
  saveDB(db);
  res.json({ isOk: true, data: db.orders[idx] });
});

// ============ RESERVAS ============

// GET todas las reservas
app.get('/api/reservations', (req, res) => {
  res.json({ isOk: true, data: db.reservations });
});

// POST crear reserva
app.post('/api/reservations', (req, res) => {
  const reservation = {
    id: req.body.id || `res_${Date.now()}`,
    name: req.body.name || '',
    email: req.body.email || '',
    phone: req.body.phone || '',
    date: req.body.date || '',
    time: req.body.time || '',
    guests: req.body.guests || 2,
    status: 'pending',
    message: req.body.message || '',
    created_at: new Date().toISOString()
  };
  db.reservations.push(reservation);
  saveDB(db);
  res.json({ isOk: true, data: reservation });
});

// PUT actualizar reserva
app.put('/api/reservations/:id', (req, res) => {
  const idx = db.reservations.findIndex(r => r.id === req.params.id);
  if (idx < 0) {
    return res.json({ isOk: false, error: 'Reserva no encontrada' });
  }
  db.reservations[idx] = { ...db.reservations[idx], ...req.body };
  saveDB(db);
  res.json({ isOk: true, data: db.reservations[idx] });
});

// ============ STATS ============

app.get('/api/stats', (req, res) => {
  const activeProducts = db.products.filter(p => p.status === 'active').length;
  const pendingOrders = db.orders.filter(o => o.status === 'pending').length;
  const completedOrders = db.orders.filter(o => o.status === 'completed').length;
  const revenue = db.orders.reduce((s, o) => s + (o.total || 0), 0);
  
  res.json({
    isOk: true,
    data: {
      products: activeProducts,
      pendingOrders,
      completedOrders,
      revenue
    }
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor Sapori ejecutándose en http://localhost:${PORT}`);
});