const Store = {
  user: null,
  cart: JSON.parse(localStorage.getItem('shopease_cart') || '[]'),
  wishlist: JSON.parse(localStorage.getItem('shopease_wishlist') || '[]'),
  recentlyViewed: JSON.parse(localStorage.getItem('shopease_recent') || '[]'),
  productsCache: [],
  categoriesCache: [],
  appliedCoupon: null,

  formatINR(amount) {
    return '₹' + Number(amount || 0).toLocaleString('en-IN');
  },

  escapeHtml(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  fallbackImg(title = 'ShopEase') {
    const label = encodeURIComponent(title.slice(0, 22));
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="%23eef2ff"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%234f46e5" font-family="Georgia,serif" font-size="22">${label}</text></svg>`;
  },

  toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3000);
  },

  async initSession() {
    const token = API.getToken();
    if (token) {
      try {
        const { user } = await API.me();
        this.user = user;
        if (Array.isArray(user.wishlist)) {
          this.wishlist = Array.from(new Set([...this.wishlist, ...user.wishlist]));
        }
        if (Array.isArray(user.cart) && user.cart.length > 0 && this.cart.length === 0) {
          this.cart = user.cart;
        }
      } catch {
        localStorage.removeItem('shopease_token');
        this.user = null;
      }
    }
    this.updateNavbar();
  },

  setSession(token, user) {
    localStorage.setItem('shopease_token', token);
    this.user = user;
    if (Array.isArray(user.wishlist)) {
      this.wishlist = Array.from(new Set([...this.wishlist, ...user.wishlist]));
      localStorage.setItem('shopease_wishlist', JSON.stringify(this.wishlist));
    }
    this.updateNavbar();
  },

  logout() {
    localStorage.removeItem('shopease_token');
    this.user = null;
    this.updateNavbar();
    this.toast('Signed out successfully.', 'info');
    window.location.hash = '#/';
  },

  saveCart() {
    localStorage.setItem('shopease_cart', JSON.stringify(this.cart));
    this.updateNavbar();
    if (this.user) {
      API.syncCart(this.cart).catch(() => {});
    }
  },

  addToCart(product, qty = 1) {
    if (product.stock <= 0) {
      this.toast('This item is currently out of stock.', 'error');
      return;
    }
    const existing = this.cart.find(c => c.productId === product.id);
    if (existing) {
      if (existing.quantity + qty > product.stock) {
        this.toast(`Only ${product.stock} units available in stock.`, 'error');
        return;
      }
      existing.quantity += qty;
    } else {
      this.cart.push({ productId: product.id, quantity: qty });
    }
    this.saveCart();
    this.toast(`Added "${product.name}" to your bag`, 'success');
  },

  updateCartQty(productId, delta, maxStock = 99) {
    const item = this.cart.find(c => c.productId === productId);
    if (!item) return;
    const next = item.quantity + delta;
    if (next <= 0) {
      this.removeFromCart(productId);
      return;
    }
    if (next > maxStock) {
      this.toast(`Only ${maxStock} units available.`, 'error');
      return;
    }
    item.quantity = next;
    this.saveCart();
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(c => c.productId !== productId);
    this.saveCart();
    this.toast('Item removed from bag.', 'info');
  },

  clearCart() {
    this.cart = [];
    this.appliedCoupon = null;
    this.saveCart();
  },

  async toggleWishlist(productId) {
    const exists = this.wishlist.includes(productId);
    if (exists) {
      this.wishlist = this.wishlist.filter(id => id !== productId);
      this.toast('Removed from Wishlist.', 'info');
    } else {
      this.wishlist.push(productId);
      this.toast('Saved to Wishlist.', 'success');
    }
    localStorage.setItem('shopease_wishlist', JSON.stringify(this.wishlist));
    this.updateNavbar();
    if (this.user) {
      API.toggleWishlist(productId).catch(() => {});
    }
  },

  trackRecent(productId) {
    this.recentlyViewed = [productId, ...this.recentlyViewed.filter(id => id !== productId)].slice(0, 8);
    localStorage.setItem('shopease_recent', JSON.stringify(this.recentlyViewed));
  },

  updateNavbar() {
    const cartCount = this.cart.reduce((s, c) => s + c.quantity, 0);
    const cartBadge = document.getElementById('cartBadge');
    cartBadge.textContent = cartCount;
    cartBadge.classList.toggle('hidden', cartCount === 0);

    const wishBadge = document.getElementById('wishlistBadge');
    wishBadge.textContent = this.wishlist.length;
    wishBadge.classList.toggle('hidden', this.wishlist.length === 0);

    const userLabel = document.getElementById('navUserLabel');
    const adminLink = document.getElementById('adminNavLink');
    const navUserBtn = document.getElementById('navUserBtn');
    if (this.user) {
      userLabel.textContent = this.user.name.split(' ')[0];
      navUserBtn.setAttribute('href', '#/profile');
      adminLink.classList.toggle('hidden', this.user.role !== 'admin');
    } else {
      userLabel.textContent = 'Sign In';
      navUserBtn.setAttribute('href', '#/login');
      adminLink.classList.add('hidden');
    }
  },

  renderProductCard(p) {
    const inWish = this.wishlist.includes(p.id);
    const discountPct = p.originalPrice && p.originalPrice > p.price
      ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
      : 0;
    const safeName = this.escapeHtml(p.name);
    const safeBrand = this.escapeHtml(p.brand || p.category);
    const fallback = this.fallbackImg(p.name);

    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-media" onclick="window.location.hash='#/product/${p.id}'">
          <img src="${p.image}" alt="${safeName}" loading="lazy" onerror="this.onerror=null;this.src='${fallback}'" />
          ${p.badge ? `<span class="product-badge">${this.escapeHtml(p.badge)}</span>` : ''}
          <button class="wishlist-fab ${inWish ? 'active' : ''}" onclick="event.stopPropagation(); App.handleWishlistToggle('${p.id}', this)" title="Save to Wishlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${inWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="product-body">
          <div class="product-meta-top">
            <span>${safeBrand}</span>
            <span class="product-rating">★ ${p.rating} (${p.numReviews || 0})</span>
          </div>
          <h3 class="product-title" onclick="window.location.hash='#/product/${p.id}'">${safeName}</h3>
          <div class="product-price-row">
            <span class="price-current">${this.formatINR(p.price)}</span>
            ${p.originalPrice > p.price ? `<span class="price-original">${this.formatINR(p.originalPrice)}</span>` : ''}
            ${discountPct > 0 ? `<span class="price-off">${discountPct}% off</span>` : ''}
          </div>
          <div class="product-actions">
            <button class="btn btn-primary" ${p.stock <= 0 ? 'disabled' : ''} onclick="App.handleAddToCart('${p.id}')">
              ${p.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </article>
    `;
  }
};
