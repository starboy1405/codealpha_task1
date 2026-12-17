const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'shopease-db.json');
const SQLITE_FILE = path.join(DATA_DIR, 'shopease.db');

// Mongoose Schemas (used when MongoDB is connected)
const reviewSchema = new mongoose.Schema({
  userId: String,
  userName: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  brand: String,
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true },
  originalPrice: Number,
  description: String,
  specs: { type: Map, of: String },
  image: String,
  gallery: [String],
  rating: { type: Number, default: 4.5 },
  numReviews: { type: Number, default: 0 },
  popularity: { type: Number, default: 50 },
  stock: { type: Number, default: 25 },
  featured: { type: Boolean, default: false },
  badge: String,
  reviews: [reviewSchema],
  createdAt: { type: Date, default: Date.now }
});

const addressSchema = new mongoose.Schema({
  id: String,
  label: String,
  fullName: String,
  phone: String,
  street: String,
  city: String,
  state: String,
  pincode: String,
  isDefault: Boolean
});

const userSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  phone: { type: String, default: '' },
  addresses: [addressSchema],
  wishlist: [String],
  cart: [{ productId: String, quantity: Number }],
  createdAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  orderNumber: { type: String, unique: true, required: true },
  userId: String,
  customerName: String,
  customerEmail: String,
  items: [{
    productId: String,
    name: String,
    price: Number,
    image: String,
    quantity: Number
  }],
  shippingAddress: {
    fullName: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  paymentMethod: { type: String, default: 'UPI / Card' },
  couponCode: String,
  subtotal: Number,
  discount: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  total: Number,
  status: {
    type: String,
    enum: ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
    default: 'Placed'
  },
  timeline: [{
    status: String,
    note: String,
    timestamp: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const couponSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true, uppercase: true },
  type: { type: String, enum: ['percent', 'flat'], required: true },
  value: { type: Number, required: true },
  minOrder: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: 5000 },
  description: String,
  active: { type: Boolean, default: true }
});

const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema);
const CouponModel = mongoose.models.Coupon || mongoose.model('Coupon', couponSchema);

let mode = 'json'; // 'mongo', 'sqlite', or 'json'
let sqliteDb = null;
let memoryStore = {
  products: [],
  users: [],
  orders: [],
  coupons: []
};

function safeJsonParse(str, fallback) {
  if (typeof str !== 'string') return str ?? fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function mapProductRow(row) {
  if (!row) return null;
  return {
    ...row,
    specs: safeJsonParse(row.specs, {}),
    gallery: safeJsonParse(row.gallery, []),
    reviews: safeJsonParse(row.reviews, []),
    featured: Boolean(row.featured)
  };
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    ...row,
    addresses: safeJsonParse(row.addresses, []),
    wishlist: safeJsonParse(row.wishlist, []),
    cart: safeJsonParse(row.cart, [])
  };
}

function mapOrderRow(row) {
  if (!row) return null;
  return {
    ...row,
    items: safeJsonParse(row.items, []),
    shippingAddress: safeJsonParse(row.shippingAddress, {}),
    timeline: safeJsonParse(row.timeline, [])
  };
}

function mapCouponRow(row) {
  if (!row) return null;
  return {
    ...row,
    active: Boolean(row.active)
  };
}

function insertProductSqlite(p) {
  sqliteDb.prepare(`
    INSERT INTO products (id, name, brand, category, price, originalPrice, description, specs, image, gallery, rating, numReviews, popularity, stock, featured, badge, reviews, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    p.id,
    p.name,
    p.brand || '',
    p.category,
    Number(p.price),
    p.originalPrice != null ? Number(p.originalPrice) : null,
    p.description || '',
    JSON.stringify(p.specs || {}),
    p.image || '',
    JSON.stringify(p.gallery || []),
    Number(p.rating ?? 4.5),
    Number(p.numReviews ?? 0),
    Number(p.popularity ?? 50),
    Number(p.stock ?? 25),
    p.featured ? 1 : 0,
    p.badge || null,
    JSON.stringify(p.reviews || []),
    p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString()
  );
}

function insertUserSqlite(u) {
  sqliteDb.prepare(`
    INSERT INTO users (id, name, email, passwordHash, role, phone, addresses, wishlist, cart, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    u.id,
    u.name,
    u.email.trim().toLowerCase(),
    u.passwordHash,
    u.role || 'customer',
    u.phone || '',
    JSON.stringify(u.addresses || []),
    JSON.stringify(u.wishlist || []),
    JSON.stringify(u.cart || []),
    u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString()
  );
}

function insertOrderSqlite(o) {
  sqliteDb.prepare(`
    INSERT INTO orders (id, orderNumber, userId, customerName, customerEmail, items, shippingAddress, paymentMethod, couponCode, subtotal, discount, shippingFee, tax, total, status, timeline, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    o.id,
    o.orderNumber,
    o.userId || null,
    o.customerName || '',
    o.customerEmail || '',
    JSON.stringify(o.items || []),
    JSON.stringify(o.shippingAddress || {}),
    o.paymentMethod || 'UPI / Card',
    o.couponCode || null,
    Number(o.subtotal ?? 0),
    Number(o.discount ?? 0),
    Number(o.shippingFee ?? 0),
    Number(o.tax ?? 0),
    Number(o.total ?? 0),
    o.status || 'Placed',
    JSON.stringify(o.timeline || []),
    o.createdAt ? new Date(o.createdAt).toISOString() : new Date().toISOString()
  );
}

function insertCouponSqlite(c) {
  sqliteDb.prepare(`
    INSERT INTO coupons (code, type, value, minOrder, maxDiscount, description, active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    c.code.trim().toUpperCase(),
    c.type,
    Number(c.value),
    Number(c.minOrder ?? 0),
    Number(c.maxDiscount ?? 5000),
    c.description || '',
    c.active === false ? 0 : 1
  );
}

function initSqliteStore() {
  ensureDataDir();
  const { DatabaseSync } = require('node:sqlite');
  sqliteDb = new DatabaseSync(SQLITE_FILE);
  sqliteDb.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      brand TEXT,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      originalPrice REAL,
      description TEXT,
      specs TEXT,
      image TEXT,
      gallery TEXT,
      rating REAL DEFAULT 4.5,
      numReviews INTEGER DEFAULT 0,
      popularity INTEGER DEFAULT 50,
      stock INTEGER DEFAULT 25,
      featured INTEGER DEFAULT 0,
      badge TEXT,
      reviews TEXT,
      createdAt TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      phone TEXT DEFAULT '',
      addresses TEXT,
      wishlist TEXT,
      cart TEXT,
      createdAt TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      orderNumber TEXT UNIQUE NOT NULL,
      userId TEXT,
      customerName TEXT,
      customerEmail TEXT,
      items TEXT,
      shippingAddress TEXT,
      paymentMethod TEXT,
      couponCode TEXT,
      subtotal REAL,
      discount REAL DEFAULT 0,
      shippingFee REAL DEFAULT 0,
      tax REAL DEFAULT 0,
      total REAL,
      status TEXT DEFAULT 'Placed',
      timeline TEXT,
      createdAt TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_orders_userId ON orders(userId);
    CREATE INDEX IF NOT EXISTS idx_orders_orderNumber ON orders(orderNumber);

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      minOrder REAL DEFAULT 0,
      maxDiscount REAL DEFAULT 5000,
      description TEXT,
      active INTEGER DEFAULT 1
    );
  `);

  const productCount = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM products').get().cnt;
  const userCount = sqliteDb.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;

  if (productCount === 0 && userCount === 0 && fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      sqliteDb.exec('BEGIN');
      for (const p of (parsed.products || [])) insertProductSqlite(p);
      for (const u of (parsed.users || [])) insertUserSqlite(u);
      for (const o of (parsed.orders || [])) insertOrderSqlite(o);
      for (const c of (parsed.coupons || [])) insertCouponSqlite(c);
      sqliteDb.exec('COMMIT');
      console.log('Migrated existing data from data/shopease-db.json into SQLite database.');
    } catch (err) {
      try { sqliteDb.exec('ROLLBACK'); } catch {}
      console.error('JSON-to-SQLite migration failed:', err.message);
    }
  }
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadJsonStore() {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      memoryStore = {
        products: parsed.products || [],
        users: parsed.users || [],
        orders: parsed.orders || [],
        coupons: parsed.coupons || []
      };
    } catch (err) {
      console.error('Failed to read JSON DB, initializing fresh store:', err.message);
    }
  }
}

function saveJsonStore() {
  ensureDataDir();
  const tmpFile = DB_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(memoryStore, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
      mode = 'mongo';
      console.log('Connected to MongoDB:', uri);
      return mode;
    } catch (err) {
      console.warn('MongoDB unavailable:', err.message);
    }
  }
  try {
    initSqliteStore();
    mode = 'sqlite';
    console.log('Connected to SQLite database at data/shopease.db');
  } catch (err) {
    mode = 'json';
    loadJsonStore();
    console.log('SQLite unavailable — using persistent JSON store at data/shopease-db.json:', err.message);
  }
  return mode;
}

function getDbMode() {
  return mode;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
}

function updateSqliteRow(table, keyCol, keyVal, updates, jsonCols = [], boolCols = []) {
  const keys = Object.keys(updates).filter(k => k !== keyCol && updates[k] !== undefined);
  if (keys.length === 0) return;
  const setClauses = keys.map(k => `${k} = ?`).join(', ');
  const values = keys.map(k => {
    const val = updates[k];
    if (jsonCols.includes(k)) return JSON.stringify(val ?? null);
    if (boolCols.includes(k)) return val ? 1 : 0;
    return val;
  });
  sqliteDb.prepare(`UPDATE ${table} SET ${setClauses} WHERE ${keyCol} = ?`).run(...values, keyVal);
}

// Unified Repository Helpers
const db = {
  getMode: getDbMode,
  hashPassword,
  verifyPassword,

  // Products
  async getProducts() {
    if (mode === 'mongo') {
      return ProductModel.find().lean();
    }
    if (mode === 'sqlite') {
      return sqliteDb.prepare('SELECT * FROM products').all().map(mapProductRow);
    }
    return memoryStore.products;
  },
  async getProductById(id) {
    if (mode === 'mongo') {
      return ProductModel.findOne({ id }).lean();
    }
    if (mode === 'sqlite') {
      return mapProductRow(sqliteDb.prepare('SELECT * FROM products WHERE id = ?').get(id));
    }
    return memoryStore.products.find(p => p.id === id) || null;
  },
  async createProduct(product) {
    if (mode === 'mongo') {
      const doc = await ProductModel.create(product);
      return doc.toObject();
    }
    if (mode === 'sqlite') {
      insertProductSqlite(product);
      return this.getProductById(product.id);
    }
    memoryStore.products.unshift(product);
    saveJsonStore();
    return product;
  },
  async updateProduct(id, updates) {
    if (mode === 'mongo') {
      return ProductModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    }
    if (mode === 'sqlite') {
      const existing = await this.getProductById(id);
      if (!existing) return null;
      updateSqliteRow('products', 'id', id, updates, ['specs', 'gallery', 'reviews'], ['featured']);
      return this.getProductById(id);
    }
    const idx = memoryStore.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    memoryStore.products[idx] = { ...memoryStore.products[idx], ...updates };
    saveJsonStore();
    return memoryStore.products[idx];
  },
  async deleteProduct(id) {
    if (mode === 'mongo') {
      const res = await ProductModel.deleteOne({ id });
      return res.deletedCount > 0;
    }
    if (mode === 'sqlite') {
      const res = sqliteDb.prepare('DELETE FROM products WHERE id = ?').run(id);
      return res.changes > 0;
    }
    const before = memoryStore.products.length;
    memoryStore.products = memoryStore.products.filter(p => p.id !== id);
    if (memoryStore.products.length !== before) {
      saveJsonStore();
      return true;
    }
    return false;
  },
  async bulkInsertProducts(products) {
    if (mode === 'mongo') {
      await ProductModel.deleteMany({});
      await ProductModel.insertMany(products);
      return;
    }
    if (mode === 'sqlite') {
      sqliteDb.exec('BEGIN');
      try {
        sqliteDb.exec('DELETE FROM products');
        for (const p of products) insertProductSqlite(p);
        sqliteDb.exec('COMMIT');
      } catch (err) {
        sqliteDb.exec('ROLLBACK');
        throw err;
      }
      return;
    }
    memoryStore.products = products;
    saveJsonStore();
  },

  // Users
  async getUsers() {
    if (mode === 'mongo') {
      return UserModel.find().select('-passwordHash').lean();
    }
    if (mode === 'sqlite') {
      return sqliteDb.prepare('SELECT id, name, email, role, phone, addresses, wishlist, cart, createdAt FROM users')
        .all()
        .map(mapUserRow);
    }
    return memoryStore.users.map(({ passwordHash, ...rest }) => rest);
  },
  async getUserByEmail(email) {
    const normalized = email.trim().toLowerCase();
    if (mode === 'mongo') {
      return UserModel.findOne({ email: normalized }).lean();
    }
    if (mode === 'sqlite') {
      return mapUserRow(sqliteDb.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(normalized));
    }
    return memoryStore.users.find(u => u.email.toLowerCase() === normalized) || null;
  },
  async getUserById(id) {
    if (mode === 'mongo') {
      return UserModel.findOne({ id }).lean();
    }
    if (mode === 'sqlite') {
      return mapUserRow(sqliteDb.prepare('SELECT * FROM users WHERE id = ?').get(id));
    }
    return memoryStore.users.find(u => u.id === id) || null;
  },
  async createUser(user) {
    if (mode === 'mongo') {
      const doc = await UserModel.create(user);
      return doc.toObject();
    }
    if (mode === 'sqlite') {
      insertUserSqlite(user);
      return this.getUserById(user.id);
    }
    memoryStore.users.push(user);
    saveJsonStore();
    return user;
  },
  async updateUser(id, updates) {
    if (mode === 'mongo') {
      return UserModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    }
    if (mode === 'sqlite') {
      const existing = await this.getUserById(id);
      if (!existing) return null;
      updateSqliteRow('users', 'id', id, updates, ['addresses', 'wishlist', 'cart']);
      return this.getUserById(id);
    }
    const idx = memoryStore.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...updates };
    saveJsonStore();
    return memoryStore.users[idx];
  },

  // Orders
  async getOrders() {
    if (mode === 'mongo') {
      return OrderModel.find().sort({ createdAt: -1 }).lean();
    }
    if (mode === 'sqlite') {
      return sqliteDb.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all().map(mapOrderRow);
    }
    return [...memoryStore.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async getOrdersByUser(userId) {
    if (mode === 'mongo') {
      return OrderModel.find({ userId }).sort({ createdAt: -1 }).lean();
    }
    if (mode === 'sqlite') {
      return sqliteDb.prepare('SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC').all(userId).map(mapOrderRow);
    }
    return memoryStore.orders
      .filter(o => o.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  async getOrderByNumber(orderNumber) {
    if (mode === 'mongo') {
      return OrderModel.findOne({ orderNumber }).lean();
    }
    if (mode === 'sqlite') {
      return mapOrderRow(sqliteDb.prepare('SELECT * FROM orders WHERE UPPER(orderNumber) = UPPER(?)').get(orderNumber));
    }
    return memoryStore.orders.find(o => o.orderNumber.toUpperCase() === orderNumber.toUpperCase()) || null;
  },
  async getOrderById(id) {
    if (mode === 'mongo') {
      return OrderModel.findOne({ id }).lean();
    }
    if (mode === 'sqlite') {
      return mapOrderRow(sqliteDb.prepare('SELECT * FROM orders WHERE id = ?').get(id));
    }
    return memoryStore.orders.find(o => o.id === id) || null;
  },
  async createOrder(order) {
    if (mode === 'mongo') {
      const doc = await OrderModel.create(order);
      return doc.toObject();
    }
    if (mode === 'sqlite') {
      insertOrderSqlite(order);
      return this.getOrderById(order.id);
    }
    memoryStore.orders.unshift(order);
    saveJsonStore();
    return order;
  },
  async updateOrder(id, updates) {
    if (mode === 'mongo') {
      return OrderModel.findOneAndUpdate({ id }, { $set: updates }, { new: true }).lean();
    }
    if (mode === 'sqlite') {
      const existing = await this.getOrderById(id);
      if (!existing) return null;
      updateSqliteRow('orders', 'id', id, updates, ['items', 'shippingAddress', 'timeline']);
      return this.getOrderById(id);
    }
    const idx = memoryStore.orders.findIndex(o => o.id === id);
    if (idx === -1) return null;
    memoryStore.orders[idx] = { ...memoryStore.orders[idx], ...updates };
    saveJsonStore();
    return memoryStore.orders[idx];
  },

  // Coupons
  async getCoupons() {
    if (mode === 'mongo') {
      return CouponModel.find().lean();
    }
    if (mode === 'sqlite') {
      return sqliteDb.prepare('SELECT * FROM coupons').all().map(mapCouponRow);
    }
    return memoryStore.coupons;
  },
  async getCouponByCode(code) {
    const normalized = code.trim().toUpperCase();
    if (mode === 'mongo') {
      return CouponModel.findOne({ code: normalized, active: true }).lean();
    }
    if (mode === 'sqlite') {
      return mapCouponRow(sqliteDb.prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND active = 1').get(normalized));
    }
    return memoryStore.coupons.find(c => c.code.toUpperCase() === normalized && c.active) || null;
  },
  async bulkInsertCoupons(coupons) {
    if (mode === 'mongo') {
      await CouponModel.deleteMany({});
      await CouponModel.insertMany(coupons);
      return;
    }
    if (mode === 'sqlite') {
      sqliteDb.exec('BEGIN');
      try {
        sqliteDb.exec('DELETE FROM coupons');
        for (const c of coupons) insertCouponSqlite(c);
        sqliteDb.exec('COMMIT');
      } catch (err) {
        sqliteDb.exec('ROLLBACK');
        throw err;
      }
      return;
    }
    memoryStore.coupons = coupons;
    saveJsonStore();
  }
};

module.exports = { connectDB, db };
