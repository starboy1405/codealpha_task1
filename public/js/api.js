const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3001/api' : '/api';

// Standalone in-browser backend fallback when Express server is offline
const LocalBackend = {
  KEY: 'shopease_local_db_v1',

  load() {
    const raw = localStorage.getItem(this.KEY);
    if (raw) {
      try { return JSON.parse(raw); } catch {}
    }
    const fb = window.SHOPEASE_FALLBACK || { categories: [], products: [], coupons: [], orders: [] };
    const initial = {
      categories: fb.categories || [],
      products: fb.products || [],
      coupons: fb.coupons || [],
      orders: fb.orders || [],
      users: [
        {
          id: 'user-demo-1',
          name: 'Arjun Kapoor',
          email: 'arjun@shopease.in',
          password: 'ShopEase@123',
          role: 'customer',
          phone: '+91 98765 43210',
          addresses: [{
            id: 'addr-1', label: 'Home', fullName: 'Arjun Kapoor', phone: '+91 98765 43210',
            street: '42, Indiranagar 12th Main, HAL 2nd Stage', city: 'Bengaluru', state: 'Karnataka', pincode: '560038', isDefault: true
          }],
          wishlist: ['prod-001', 'prod-012', 'prod-056'],
          cart: []
        },
        {
          id: 'user-admin-1',
          name: 'ShopEase Admin',
          email: 'admin@shopease.in',
          password: 'Admin@123',
          role: 'admin',
          phone: '+91 90000 00001',
          addresses: [],
          wishlist: [],
          cart: []
        }
      ]
    };
    this.save(initial);
    return initial;
  },

  save(db) {
    localStorage.setItem(this.KEY, JSON.stringify(db));
  },

  getSessionUser(db) {
    const token = localStorage.getItem('shopease_token') || '';
    if (!token.startsWith('local-')) return null;
    const uid = token.slice(6);
    return db.users.find(u => u.id === uid) || null;
  },

  sanitize(u) {
    if (!u) return null;
    const { password, ...safe } = u;
    return safe;
  },

  handle(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const [route, qs] = path.split('?');
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    const db = this.load();
    const currentUser = this.getSessionUser(db);

    if (route === '/categories' && method === 'GET') {
      const counts = {};
      db.products.forEach(p => { counts[p.category] = (counts[p.category] || 0) + 1; });
      return db.categories.map(c => ({ ...c, count: counts[c.name] || 0 }));
    }

    if (route === '/products' && method === 'GET') {
      let list = [...db.products];
      if (query.category && query.category !== 'All') {
        list = list.filter(p => p.category.toLowerCase() === query.category.toLowerCase());
      }
      if (query.featured === 'true') list = list.filter(p => p.featured);
      if (query.search && query.search.trim()) {
        const q = query.search.trim().toLowerCase();
        list = list.filter(p =>
          p.name.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
        );
      }
      if (query.minPrice) list = list.filter(p => p.price >= Number(query.minPrice));
      if (query.maxPrice) list = list.filter(p => p.price <= Number(query.maxPrice));
      if (query.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
      else if (query.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
      else if (query.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
      else if (query.sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      else list.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
      return { total: list.length, products: list };
    }

    if (route.startsWith('/products/') && route.endsWith('/reviews') && method === 'POST') {
      if (!currentUser) throw new Error('Please sign in to review.');
      const id = route.split('/')[2];
      const prod = db.products.find(p => p.id === id);
      if (!prod) throw new Error('Product not found.');
      const rev = {
        userId: currentUser.id,
        userName: currentUser.name,
        rating: Number(body.rating),
        comment: body.comment,
        createdAt: new Date().toISOString()
      };
      prod.reviews = [rev, ...(prod.reviews || [])];
      prod.numReviews = (prod.numReviews || 0) + 1;
      prod.rating = Number((prod.reviews.reduce((s, r) => s + r.rating, 0) / prod.reviews.length).toFixed(1));
      this.save(db);
      return { product: prod, review: rev };
    }

    if (route.startsWith('/products/') && method === 'GET') {
      const id = decodeURIComponent(route.replace('/products/', ''));
      const product = db.products.find(p => p.id === id);
      if (!product) throw new Error('Product not found.');
      const related = db.products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
      return { product, related };
    }

    if (route === '/auth/login' && method === 'POST') {
      const u = db.users.find(x => x.email.toLowerCase() === (body.email || '').trim().toLowerCase() && x.password === body.password);
      if (!u) throw new Error('Invalid email or password.');
      return { token: `local-${u.id}`, user: this.sanitize(u) };
    }

    if (route === '/auth/register' && method === 'POST') {
      const email = (body.email || '').trim().toLowerCase();
      if (db.users.find(x => x.email.toLowerCase() === email)) throw new Error('Account already exists.');
      const u = {
        id: `user-${Date.now()}`,
        name: body.name,
        email,
        password: body.password,
        phone: body.phone || '',
        role: 'customer',
        addresses: [],
        wishlist: [],
        cart: []
      };
      db.users.push(u);
      this.save(db);
      return { token: `local-${u.id}`, user: this.sanitize(u) };
    }

    if (route === '/auth/me' && method === 'GET') {
      if (!currentUser) throw new Error('Not authenticated');
      return { user: this.sanitize(currentUser) };
    }

    if (route === '/auth/profile' && method === 'PUT') {
      if (!currentUser) throw new Error('Not authenticated');
      if (body.name) currentUser.name = body.name;
      if (body.phone !== undefined) currentUser.phone = body.phone;
      this.save(db);
      return { user: this.sanitize(currentUser) };
    }

    if (route === '/auth/addresses' && method === 'POST') {
      if (!currentUser) throw new Error('Not authenticated');
      const addr = { id: `addr-${Date.now()}`, label: 'Home', ...body };
      currentUser.addresses = [...(currentUser.addresses || []), addr];
      this.save(db);
      return { user: this.sanitize(currentUser) };
    }

    if (route.startsWith('/auth/addresses/') && method === 'DELETE') {
      if (!currentUser) throw new Error('Not authenticated');
      const id = route.split('/').pop();
      currentUser.addresses = (currentUser.addresses || []).filter(a => a.id !== id);
      this.save(db);
      return { user: this.sanitize(currentUser) };
    }

    if (route === '/wishlist/toggle' && method === 'POST') {
      if (!currentUser) return { wishlist: [] };
      const exists = currentUser.wishlist.includes(body.productId);
      currentUser.wishlist = exists
        ? currentUser.wishlist.filter(id => id !== body.productId)
        : [...currentUser.wishlist, body.productId];
      this.save(db);
      return { wishlist: currentUser.wishlist, added: !exists };
    }

    if (route === '/cart' && method === 'PUT') {
      if (currentUser) {
        currentUser.cart = body.cart || [];
        this.save(db);
      }
      return { cart: body.cart || [] };
    }

    if (route === '/coupons' && method === 'GET') {
      return db.coupons.filter(c => c.active);
    }

    if (route === '/coupons/validate' && method === 'POST') {
      const c = db.coupons.find(x => x.code.toUpperCase() === (body.code || '').trim().toUpperCase() && x.active);
      if (!c) throw new Error('Invalid or expired coupon code.');
      if (body.subtotal < c.minOrder) throw new Error(`Minimum order of ₹${c.minOrder.toLocaleString('en-IN')} required.`);
      let discount = c.type === 'percent' ? Math.round((body.subtotal * c.value) / 100) : c.value;
      if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
      return { coupon: c, discount };
    }

    if (route === '/orders' && method === 'POST') {
      let subtotal = 0;
      const items = (body.items || []).map(it => {
        const p = db.products.find(pr => pr.id === it.productId);
        if (!p) throw new Error('Product not found.');
        const qty = Math.max(1, Number(it.quantity) || 1);
        if (p.stock < qty) throw new Error(`Only ${p.stock} left of ${p.name}`);
        p.stock -= qty;
        subtotal += p.price * qty;
        return { productId: p.id, name: p.name, price: p.price, image: p.image, quantity: qty };
      });
      let discount = 0;
      if (body.couponCode) {
        const c = db.coupons.find(x => x.code === body.couponCode && x.active);
        if (c && subtotal >= c.minOrder) {
          discount = c.type === 'percent' ? Math.round((subtotal * c.value) / 100) : c.value;
          if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
        }
      }
      const shippingFee = subtotal - discount >= 999 ? 0 : 99;
      const order = {
        id: `ord-${Date.now()}`,
        orderNumber: `SE-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: currentUser ? currentUser.id : 'guest',
        customerName: currentUser ? currentUser.name : body.customerName,
        customerEmail: currentUser ? currentUser.email : body.customerEmail,
        items,
        shippingAddress: body.shippingAddress,
        paymentMethod: body.paymentMethod,
        couponCode: body.couponCode || null,
        subtotal,
        discount,
        shippingFee,
        total: Math.max(0, subtotal - discount + shippingFee),
        status: 'Placed',
        timeline: [{ status: 'Placed', note: 'Order confirmed by ShopEase', timestamp: new Date().toISOString() }],
        createdAt: new Date().toISOString()
      };
      db.orders.unshift(order);
      if (currentUser) currentUser.cart = [];
      this.save(db);
      return { order };
    }

    if (route === '/orders/mine' && method === 'GET') {
      if (!currentUser) throw new Error('Please sign in.');
      return { orders: db.orders.filter(o => o.userId === currentUser.id) };
    }

    if (route.startsWith('/orders/track/') && method === 'GET') {
      const num = decodeURIComponent(route.replace('/orders/track/', '')).trim().toUpperCase();
      const order = db.orders.find(o => o.orderNumber.toUpperCase() === num);
      if (!order) throw new Error('No order found with that Order Number.');
      return { order };
    }

    if (route === '/admin/stats' && method === 'GET') {
      const totalRevenue = db.orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
      return {
        totalProducts: db.products.length,
        totalOrders: db.orders.length,
        totalCustomers: db.users.filter(u => u.role === 'customer').length,
        totalRevenue,
        lowStock: db.products.filter(p => p.stock <= 5).length,
        recentOrders: db.orders.slice(0, 8)
      };
    }

    if (route === '/admin/orders' && method === 'GET') return { orders: db.orders };
    if (route === '/admin/users' && method === 'GET') return { users: db.users.map(u => this.sanitize(u)) };

    if (route === '/admin/products' && method === 'POST') {
      const prod = {
        id: `prod-${Date.now()}`,
        name: body.name,
        brand: body.brand || 'ShopEase Select',
        category: body.category,
        price: Number(body.price),
        originalPrice: Math.round(Number(body.price) * 1.2),
        description: body.description || 'Curated premium product from ShopEase.',
        specs: { Availability: 'In Stock' },
        image: body.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        rating: 4.7,
        numReviews: 1,
        popularity: 80,
        stock: Number(body.stock || 25),
        reviews: [],
        createdAt: new Date().toISOString()
      };
      db.products.unshift(prod);
      this.save(db);
      return { product: prod };
    }

    if (route.startsWith('/admin/products/') && method === 'DELETE') {
      const id = route.split('/').pop();
      db.products = db.products.filter(p => p.id !== id);
      this.save(db);
      return { deleted: true };
    }

    if (route.startsWith('/admin/orders/') && route.endsWith('/status') && method === 'PUT') {
      const id = route.split('/')[3];
      const ord = db.orders.find(o => o.id === id);
      if (!ord) throw new Error('Order not found.');
      ord.status = body.status;
      ord.timeline = [...(ord.timeline || []), { status: body.status, note: `Updated to ${body.status}`, timestamp: new Date().toISOString() }];
      this.save(db);
      return { order: ord };
    }

    throw new Error('Offline endpoint not found: ' + route);
  }
};

const API = {
  getToken() {
    return localStorage.getItem('shopease_token') || '';
  },

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // If opened directly as file://, hosted on GitHub Pages, or if server is offline, use LocalBackend seamlessly
    const isStaticHost = window.location.protocol === 'file:' || window.location.hostname.endsWith('github.io');
    if (!isStaticHost && !token.startsWith('local-')) {
      try {
        const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
        return data;
      } catch (err) {
        // Network error (server not running) -> fall through to LocalBackend
        if (err.name !== 'TypeError') throw err;
      }
    }

    return LocalBackend.handle(path, options);
  },

  getCategories: () => API.request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    });
    return API.request(`/products?${qs.toString()}`);
  },
  getProduct: (id) => API.request(`/products/${encodeURIComponent(id)}`),
  addReview: (id, body) => API.request(`/products/${encodeURIComponent(id)}/reviews`, {
    method: 'POST',
    body: JSON.stringify(body)
  }),

  register: (body) => API.request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => API.request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => API.request('/auth/me'),
  updateProfile: (body) => API.request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  addAddress: (body) => API.request('/auth/addresses', { method: 'POST', body: JSON.stringify(body) }),
  deleteAddress: (id) => API.request(`/auth/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  toggleWishlist: (productId) => API.request('/wishlist/toggle', {
    method: 'POST',
    body: JSON.stringify({ productId })
  }),
  syncCart: (cart) => API.request('/cart', {
    method: 'PUT',
    body: JSON.stringify({ cart })
  }),

  getCoupons: () => API.request('/coupons'),
  validateCoupon: (code, subtotal) => API.request('/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({ code, subtotal })
  }),

  placeOrder: (body) => API.request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  myOrders: () => API.request('/orders/mine'),
  trackOrder: (orderNumber) => API.request(`/orders/track/${encodeURIComponent(orderNumber)}`),

  adminStats: () => API.request('/admin/stats'),
  adminOrders: () => API.request('/admin/orders'),
  adminUsers: () => API.request('/admin/users'),
  adminCreateProduct: (body) => API.request('/admin/products', { method: 'POST', body: JSON.stringify(body) }),
  adminUpdateProduct: (id, body) => API.request(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(body)
  }),
  adminDeleteProduct: (id) => API.request(`/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminUpdateOrderStatus: (id, body) => API.request(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: 'PUT',
    body: JSON.stringify(body)
  })
};
