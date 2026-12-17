require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');
const { connectDB, db } = require('./src/db');
const { CATEGORIES, seedIfEmpty } = require('./src/seed');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'shopease_premium_secret_key_2026';

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Token helpers (HMAC-SHA256)
function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  const user = await db.getUserById(decoded.id);
  if (!user) {
    return res.status(401).json({ error: 'User session is invalid.' });
  }
  req.user = user;
  next();
}

async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (decoded && decoded.id) {
    req.user = await db.getUserById(decoded.id);
  }
  next();
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', dbMode: db.getMode(), timestamp: new Date().toISOString() });
});

// Categories
app.get('/api/categories', async (req, res) => {
  const products = await db.getProducts();
  const counts = {};
  products.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });
  const enriched = CATEGORIES.map(cat => ({
    ...cat,
    count: counts[cat.name] || 0
  }));
  res.json(enriched);
});

// Products listing with search, category, price range, sorting
app.get('/api/products', async (req, res) => {
  const { search = '', category = '', minPrice, maxPrice, sort = 'popular', featured } = req.query;
  let products = await db.getProducts();

  if (category && category !== 'All') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  if (featured === 'true') {
    products = products.filter(p => p.featured);
  }
  if (search.trim()) {
    const q = search.trim().toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      p.category.toLowerCase().includes(q)
    );
  }
  if (minPrice !== undefined && minPrice !== '') {
    products = products.filter(p => p.price >= Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    products = products.filter(p => p.price <= Number(maxPrice));
  }

  switch (sort) {
    case 'price-asc':
      products.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      products.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      products.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'popular':
    default:
      products.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      break;
  }

  res.json({ total: products.length, products });
});

// Product details + related products
app.get('/api/products/:id', async (req, res) => {
  const product = await db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const allProducts = await db.getProducts();
  const related = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  res.json({ product, related });
});

// Submit product review
app.post('/api/products/:id/reviews', authMiddleware, async (req, res) => {
  const { rating, comment } = req.body;
  const product = await db.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  const numericRating = Number(rating);
  if (!numericRating || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }
  if (!comment || !comment.trim()) {
    return res.status(400).json({ error: 'Please enter a review comment.' });
  }

  const newReview = {
    userId: req.user.id,
    userName: req.user.name,
    rating: numericRating,
    comment: comment.trim(),
    createdAt: new Date().toISOString()
  };

  const reviews = [newReview, ...(product.reviews || [])];
  const avgRating = Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1));
  const updated = await db.updateProduct(product.id, {
    reviews,
    rating: avgRating,
    numReviews: (product.numReviews || 0) + 1
  });

  res.status(201).json({ product: updated, review: newReview });
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone = '' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const existing = await db.getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const user = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: db.hashPassword(password),
    role: 'customer',
    phone: phone.trim(),
    addresses: [],
    wishlist: [],
    cart: [],
    createdAt: new Date().toISOString()
  };

  await db.createUser(user);
  const token = signToken({ id: user.id, role: user.role });
  res.status(201).json({ token, user: sanitizeUser(user) });
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const user = await db.getUserByEmail(email);
  if (!user || !db.verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken({ id: user.id, role: user.role });
  res.json({ token, user: sanitizeUser(user) });
});

// Auth: Current user
app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

// Auth: Update profile
app.put('/api/auth/profile', authMiddleware, async (req, res) => {
  const { name, phone } = req.body;
  const updates = {};
  if (name && name.trim()) updates.name = name.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  const updated = await db.updateUser(req.user.id, updates);
  res.json({ user: sanitizeUser(updated) });
});

// Auth: Add address
app.post('/api/auth/addresses', authMiddleware, async (req, res) => {
  const { label = 'Home', fullName, phone, street, city, state, pincode } = req.body;
  if (!fullName || !phone || !street || !city || !state || !pincode) {
    return res.status(400).json({ error: 'All address fields are required.' });
  }
  const newAddr = {
    id: `addr-${Date.now()}`,
    label,
    fullName,
    phone,
    street,
    city,
    state,
    pincode,
    isDefault: (req.user.addresses || []).length === 0
  };
  const addresses = [...(req.user.addresses || []), newAddr];
  const updated = await db.updateUser(req.user.id, { addresses });
  res.status(201).json({ user: sanitizeUser(updated) });
});

// Auth: Delete address
app.delete('/api/auth/addresses/:addrId', authMiddleware, async (req, res) => {
  const addresses = (req.user.addresses || []).filter(a => a.id !== req.params.addrId);
  const updated = await db.updateUser(req.user.id, { addresses });
  res.json({ user: sanitizeUser(updated) });
});

// Wishlist sync
app.post('/api/wishlist/toggle', authMiddleware, async (req, res) => {
  const { productId } = req.body;
  const current = req.user.wishlist || [];
  const exists = current.includes(productId);
  const wishlist = exists ? current.filter(id => id !== productId) : [...current, productId];
  const updated = await db.updateUser(req.user.id, { wishlist });
  res.json({ wishlist: updated.wishlist, added: !exists });
});

// Cart sync
app.put('/api/cart', authMiddleware, async (req, res) => {
  const { cart } = req.body;
  if (!Array.isArray(cart)) {
    return res.status(400).json({ error: 'Invalid cart format.' });
  }
  const updated = await db.updateUser(req.user.id, { cart });
  res.json({ cart: updated.cart });
});

// Coupons
app.get('/api/coupons', async (req, res) => {
  const coupons = await db.getCoupons();
  res.json(coupons.filter(c => c.active));
});

app.post('/api/coupons/validate', async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    return res.status(400).json({ error: 'Please enter a coupon code.' });
  }
  const coupon = await db.getCouponByCode(code);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or expired coupon code.' });
  }
  if (subtotal < coupon.minOrder) {
    return res.status(400).json({ error: `Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for ${coupon.code}.` });
  }
  let discount = coupon.type === 'percent'
    ? Math.round((subtotal * coupon.value) / 100)
    : coupon.value;
  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  res.json({ coupon, discount });
});

// Place Order
app.post('/api/orders', optionalAuth, async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'UPI / Card', couponCode, customerEmail, customerName } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.city || !shippingAddress.pincode) {
    return res.status(400).json({ error: 'Complete shipping address is required.' });
  }

  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const product = await db.getProductById(item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${item.productId} no longer exists.` });
    }
    const qty = Math.max(1, Number(item.quantity) || 1);
    if (product.stock < qty) {
      return res.status(400).json({ error: `Only ${product.stock} units of "${product.name}" left in stock.` });
    }
    subtotal += product.price * qty;
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const coupon = await db.getCouponByCode(couponCode);
    if (coupon && subtotal >= coupon.minOrder) {
      discount = coupon.type === 'percent'
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.value;
      if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      appliedCoupon = coupon.code;
    }
  }

  const shippingFee = subtotal - discount >= 999 ? 0 : 99;
  const total = Math.max(0, subtotal - discount + shippingFee);

  // Decrement stock
  for (const item of verifiedItems) {
    const prod = await db.getProductById(item.productId);
    await db.updateProduct(prod.id, { stock: Math.max(0, prod.stock - item.quantity) });
  }

  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const order = {
    id: `ord-${Date.now()}`,
    orderNumber: `SE-2026-${randomSuffix}`,
    userId: req.user ? req.user.id : 'guest',
    customerName: req.user ? req.user.name : (customerName || shippingAddress.fullName),
    customerEmail: req.user ? req.user.email : (customerEmail || 'guest@shopease.in'),
    items: verifiedItems,
    shippingAddress,
    paymentMethod,
    couponCode: appliedCoupon,
    subtotal,
    discount,
    shippingFee,
    tax: 0,
    total,
    status: 'Placed',
    timeline: [
      {
        status: 'Placed',
        note: 'Order received and confirmed by ShopEase',
        timestamp: new Date().toISOString()
      }
    ],
    createdAt: new Date().toISOString()
  };

  await db.createOrder(order);

  if (req.user) {
    await db.updateUser(req.user.id, { cart: [] });
  }

  res.status(201).json({ order });
});

// My Orders
app.get('/api/orders/mine', authMiddleware, async (req, res) => {
  const orders = await db.getOrdersByUser(req.user.id);
  res.json({ orders });
});

// Track Order by Order Number
app.get('/api/orders/track/:orderNumber', async (req, res) => {
  const order = await db.getOrderByNumber(req.params.orderNumber.trim());
  if (!order) {
    return res.status(404).json({ error: 'No order found with that Order Number.' });
  }
  res.json({ order });
});

// Admin Routes
app.get('/api/admin/stats', authMiddleware, adminOnly, async (req, res) => {
  const [products, orders, users] = await Promise.all([
    db.getProducts(),
    db.getOrders(),
    db.getUsers()
  ]);

  const totalRevenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);
  const lowStock = products.filter(p => p.stock <= 5).length;

  res.json({
    totalProducts: products.length,
    totalOrders: orders.length,
    totalCustomers: users.filter(u => u.role === 'customer').length,
    totalRevenue,
    lowStock,
    recentOrders: orders.slice(0, 8)
  });
});

app.get('/api/admin/orders', authMiddleware, adminOnly, async (req, res) => {
  const orders = await db.getOrders();
  res.json({ orders });
});

app.get('/api/admin/users', authMiddleware, adminOnly, async (req, res) => {
  const users = await db.getUsers();
  res.json({ users });
});

app.post('/api/admin/products', authMiddleware, adminOnly, async (req, res) => {
  const { name, brand, category, price, originalPrice, description, image, stock = 25, badge = null, featured = false } = req.body;
  if (!name || !category || !price) {
    return res.status(400).json({ error: 'Name, category, and price are required.' });
  }
  const product = {
    id: `prod-${Date.now()}`,
    name: name.trim(),
    brand: brand || 'ShopEase Select',
    category,
    price: Number(price),
    originalPrice: Number(originalPrice) || Math.round(Number(price) * 1.2),
    description: description || 'Curated premium product from ShopEase.',
    specs: { Warranty: '1 Year', Availability: 'In Stock' },
    image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    gallery: [image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'],
    rating: 4.7,
    numReviews: 1,
    popularity: 80,
    stock: Number(stock),
    featured: Boolean(featured),
    badge: badge || null,
    reviews: [],
    createdAt: new Date().toISOString()
  };
  await db.createProduct(product);
  res.status(201).json({ product });
});

app.put('/api/admin/products/:id', authMiddleware, adminOnly, async (req, res) => {
  const updated = await db.updateProduct(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product: updated });
});

app.delete('/api/admin/products/:id', authMiddleware, adminOnly, async (req, res) => {
  const ok = await db.deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Product not found.' });
  res.json({ deleted: true });
});

app.put('/api/admin/orders/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const { status, note } = req.body;
  const order = await db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const timeline = [
    ...(order.timeline || []),
    {
      status,
      note: note || `Order status updated to ${status}`,
      timestamp: new Date().toISOString()
    }
  ];
  const updated = await db.updateOrder(order.id, { status, timeline });
  res.json({ order: updated });
});

// API 404 handler
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
});

// SPA Fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error.' });
});

async function start() {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, () => {
    console.log(`ShopEase server running at http://localhost:${PORT}`);
  });
}

start();
