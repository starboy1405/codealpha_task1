const App = {
  async init() {
    this.initTheme();
    this.bindGlobalEvents();
    await Store.initSession();
    this.route();
    window.addEventListener('hashchange', () => this.route());
  },

  initTheme() {
    const saved = localStorage.getItem('shopease_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateThemeIcons(saved);
  },

  updateThemeIcons(theme) {
    document.getElementById('sunIcon')?.classList.toggle('hidden', theme === 'dark');
    document.getElementById('moonIcon')?.classList.toggle('hidden', theme !== 'dark');
  },

  bindGlobalEvents() {
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('shopease_theme', next);
      this.updateThemeIcons(next);
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      document.getElementById('navLinks')?.classList.toggle('open');
    });

    document.getElementById('globalSearchInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = e.target.value.trim();
        window.location.hash = `#/products?search=${encodeURIComponent(q)}`;
      }
    });

    document.getElementById('modalCloseBtn')?.addEventListener('click', () => this.closeModal());
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') this.closeModal();
    });
  },

  async route() {
    const appEl = document.getElementById('app');
    const rawHash = window.location.hash.slice(1) || '/';
    const [path, queryStr] = rawHash.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryStr || ''));

    document.getElementById('navLinks')?.classList.remove('open');
    document.querySelectorAll('.nav-links a').forEach(a => {
      a.classList.toggle('active', a.dataset.route === path);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      if (path === '/' || path === '') {
        await Pages.home(appEl);
      } else if (path === '/categories') {
        await Pages.categories(appEl);
      } else if (path === '/products') {
        await Pages.products(appEl, query);
      } else if (path.startsWith('/product/')) {
        const id = path.replace('/product/', '');
        await Pages.product(appEl, id);
      } else if (path === '/wishlist') {
        await Pages.wishlist(appEl);
      } else if (path === '/cart') {
        await Pages.cart(appEl);
      } else if (path === '/login') {
        await Pages.login(appEl);
      } else if (path === '/checkout') {
        await Pages.checkout(appEl);
      } else if (path === '/orders') {
        await Pages.orders(appEl);
      } else if (path === '/tracking') {
        await Pages.tracking(appEl, query);
      } else if (path === '/profile') {
        await Pages.profile(appEl);
      } else if (path === '/admin') {
        await Pages.admin(appEl);
      } else {
        appEl.innerHTML = `<div class="container" style="padding:80px 24px;text-align:center;">
          <h1 class="serif-title" style="font-size:42px;">Page Not Found</h1>
          <p style="color:var(--text-muted);margin:10px 0 24px;">The page you are looking for does not exist.</p>
          <a href="#/" class="btn btn-primary">Return Home</a>
        </div>`;
      }
    } catch (err) {
      appEl.innerHTML = `<div class="container" style="padding:80px 24px;text-align:center;">
        <h2 class="serif-title" style="font-size:32px;">Something went wrong</h2>
        <p style="color:var(--danger);margin:10px 0 20px;">${Store.escapeHtml(err.message)}</p>
        <a href="#/" class="btn btn-outline">Go Back Home</a>
      </div>`;
    }
  },

  async handleAddToCart(productId) {
    let product = Store.productsCache.find(p => p.id === productId);
    if (!product) {
      const res = await API.getProduct(productId);
      product = res.product;
    }
    Store.addToCart(product, 1);
  },

  async handleWishlistToggle(productId, btnEl, isDetail = false) {
    await Store.toggleWishlist(productId);
    const active = Store.wishlist.includes(productId);
    if (isDetail && btnEl) {
      btnEl.innerHTML = active ? '♥ Saved' : '♡ Save';
    } else if (btnEl) {
      btnEl.classList.toggle('active', active);
      const svg = btnEl.querySelector('svg');
      if (svg) svg.setAttribute('fill', active ? 'currentColor' : 'none');
    }
    if (window.location.hash.startsWith('#/wishlist')) {
      Pages.wishlist(document.getElementById('app'));
    }
  },

  updateQty(productId, delta, maxStock) {
    Store.updateCartQty(productId, delta, maxStock);
    Pages.cart(document.getElementById('app'));
  },

  removeCartItem(productId) {
    Store.removeFromCart(productId);
    Pages.cart(document.getElementById('app'));
  },

  async deleteAddress(addrId) {
    try {
      const { user } = await API.deleteAddress(addrId);
      Store.user = user;
      Store.toast('Address removed.', 'info');
      Pages.profile(document.getElementById('app'));
    } catch (err) {
      Store.toast(err.message, 'error');
    }
  },

  async adminSetOrderStatus(orderId, status) {
    try {
      await API.adminUpdateOrderStatus(orderId, { status });
      Store.toast(`Order updated to ${status}`, 'success');
      Pages.admin(document.getElementById('app'));
    } catch (err) {
      Store.toast(err.message, 'error');
    }
  },

  async adminDeleteProd(productId) {
    try {
      await API.adminDeleteProduct(productId);
      Store.toast('Product deleted.', 'info');
      Pages.admin(document.getElementById('app'));
    } catch (err) {
      Store.toast(err.message, 'error');
    }
  },

  showOrderSuccess(appEl, order) {
    appEl.innerHTML = `
      <div class="container" style="padding:56px 24px;">
        <div class="panel" style="max-width:680px;margin:0 auto;text-align:center;padding:44px 32px;">
          <div style="width:64px;height:64px;border-radius:50%;background:var(--accent-soft);color:var(--success);display:grid;place-items:center;font-size:28px;margin:0 auto 18px;">✓</div>
          <h1 class="serif-title" style="font-size:38px;margin-bottom:8px;">Thank You for Your Order!</h1>
          <p style="color:var(--text-muted);margin-bottom:20px;">Order <strong>#${Store.escapeHtml(order.orderNumber)}</strong> has been confirmed and is being prepared for dispatch.</p>
          <div style="background:var(--surface-alt);border-radius:var(--radius-md);padding:18px;text-align:left;margin-bottom:24px;font-size:14px;">
            <div class="summary-row"><span>Recipient</span><strong>${Store.escapeHtml(order.shippingAddress.fullName)}</strong></div>
            <div class="summary-row"><span>Delivery City</span><span>${Store.escapeHtml(order.shippingAddress.city)}, ${Store.escapeHtml(order.shippingAddress.pincode)}</span></div>
            <div class="summary-row"><span>Payment Method</span><span>${Store.escapeHtml(order.paymentMethod)}</span></div>
            <div class="summary-row summary-total"><span>Total Paid</span><span>${Store.formatINR(order.total)}</span></div>
          </div>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
            <a href="#/tracking?order=${encodeURIComponent(order.orderNumber)}" class="btn btn-primary">Track Order</a>
            <button class="btn btn-outline" id="viewSuccessInvoice">View / Print Invoice</button>
            <a href="#/products" class="btn btn-outline">Continue Shopping</a>
          </div>
        </div>
      </div>
    `;
    document.getElementById('viewSuccessInvoice').addEventListener('click', () => this.openInvoiceModal(order));
  },

  openInvoiceModal(order) {
    const body = document.getElementById('modalBody');
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:start;border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:18px;">
        <div>
          <h2 class="serif-title" style="font-size:30px;">ShopEase Tax Invoice</h2>
          <p style="font-size:13px;color:var(--text-muted);">Order #${Store.escapeHtml(order.orderNumber)} · ${new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
        </div>
        <button class="btn btn-primary btn-sm no-print" onclick="window.print()">Print / Save PDF</button>
      </div>
      <div style="margin-bottom:18px;font-size:13.5px;">
        <strong>Billed &amp; Shipped To:</strong><br/>
        ${Store.escapeHtml(order.shippingAddress.fullName)} (${Store.escapeHtml(order.shippingAddress.phone)})<br/>
        ${Store.escapeHtml(order.shippingAddress.street)}, ${Store.escapeHtml(order.shippingAddress.city)}, ${Store.escapeHtml(order.shippingAddress.state)} - ${Store.escapeHtml(order.shippingAddress.pincode)}
      </div>
      <table class="data-table" style="margin-bottom:16px;">
        <thead><tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
        <tbody>
          ${order.items.map(i => `
            <tr>
              <td>${Store.escapeHtml(i.name)}</td>
              <td>${i.quantity}</td>
              <td>${Store.formatINR(i.price)}</td>
              <td>${Store.formatINR(i.price * i.quantity)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div style="max-width:280px;margin-left:auto;">
        <div class="summary-row"><span>Subtotal</span><span>${Store.formatINR(order.subtotal)}</span></div>
        ${order.discount > 0 ? `<div class="summary-row"><span>Discount</span><span>−${Store.formatINR(order.discount)}</span></div>` : ''}
        <div class="summary-row"><span>Shipping</span><span>${order.shippingFee === 0 ? 'FREE' : Store.formatINR(order.shippingFee)}</span></div>
        <div class="summary-row summary-total"><span>Grand Total</span><span>${Store.formatINR(order.total)}</span></div>
      </div>
    `;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modalBackdrop').classList.add('hidden');
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
