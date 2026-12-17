const Pages = {
  async home(appEl) {
    const [categories, { products }] = await Promise.all([
      API.getCategories(),
      API.getProducts({ sort: 'popular' })
    ]);
    Store.categoriesCache = categories;
    Store.productsCache = products;

    const featured = products.filter(p => p.featured).slice(0, 8);
    const trending = products.slice(0, 8);
    const recentItems = Store.recentlyViewed
      .map(id => products.find(p => p.id === id))
      .filter(Boolean)
      .slice(0, 4);

    appEl.innerHTML = `
      <section class="hero-section">
        <div class="container">
          <div class="hero-card">
            <div class="hero-content">
              <div class="hero-eyebrow">Curated Collection · 2026</div>
              <h1 class="hero-title">Elevated Essentials for Modern Living.</h1>
              <p class="hero-subtitle">Discover over 80 handpicked products across Electronics, Fashion, Home, Beauty, and Design — priced transparently in Indian Rupees.</p>
              <div class="hero-cta">
                <a href="#/products" class="btn btn-primary">Explore Collection</a>
                <a href="#/categories" class="btn btn-outline">Browse 8 Categories</a>
              </div>
            </div>
            <div class="hero-visual">
              <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80" alt="ShopEase Luxury Collection" />
            </div>
          </div>
        </div>
      </section>

      <section class="container">
        <div class="trust-strip">
          <div class="trust-item">
            <div class="trust-icon">✦</div>
            <div><h4>80+ Curated Products</h4><p>Across 8 lifestyle categories</p></div>
          </div>
          <div class="trust-item">
            <div class="trust-icon">⚡</div>
            <div><h4>Complimentary Delivery</h4><p>Free express shipping &gt; ₹999</p></div>
          </div>
          <div class="trust-item">
            <div class="trust-icon">🛡</div>
            <div><h4>100% Authentic</h4><p>Verified brands &amp; warranty</p></div>
          </div>
          <div class="trust-item">
            <div class="trust-icon">🏷</div>
            <div><h4>Exclusive Coupons</h4><p>Save up to 20% with SHOPEASE20</p></div>
          </div>
        </div>

        <div class="section-header">
          <div>
            <h2>Shop by Category</h2>
            <p>Explore our 8 thoughtfully curated departments</p>
          </div>
          <a href="#/categories" class="btn btn-outline btn-sm">View All Categories</a>
        </div>
        <div class="categories-grid">
          ${categories.map(cat => `
            <div class="category-card" onclick="window.location.hash='#/products?category=${encodeURIComponent(cat.name)}'">
              <img src="${cat.image}" alt="${Store.escapeHtml(cat.name)}" loading="lazy" />
              <div class="category-overlay">
                <h3>${Store.escapeHtml(cat.name)}</h3>
                <span>${cat.count} Products</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section-header">
          <div>
            <h2>Editor’s Featured Selection</h2>
            <p>Signature pieces celebrated for craft and performance</p>
          </div>
          <a href="#/products" class="btn btn-outline btn-sm">Shop All</a>
        </div>
        <div class="products-grid" style="margin-bottom:56px;">
          ${featured.map(p => Store.renderProductCard(p)).join('')}
        </div>

        <div class="section-header">
          <div>
            <h2>Most Popular Right Now</h2>
            <p>Customer favourites across India</p>
          </div>
        </div>
        <div class="products-grid" style="margin-bottom:56px;">
          ${trending.map(p => Store.renderProductCard(p)).join('')}
        </div>

        ${recentItems.length ? `
          <div class="section-header">
            <div>
              <h2>Recently Viewed</h2>
              <p>Pick up right where you left off</p>
            </div>
          </div>
          <div class="products-grid">
            ${recentItems.map(p => Store.renderProductCard(p)).join('')}
          </div>
        ` : ''}
      </section>
    `;
  },

  async categories(appEl) {
    const categories = await API.getCategories();
    Store.categoriesCache = categories;
    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>All Categories</h1>
          <p>8 curated departments featuring over 80 premium products</p>
        </div>
      </div>
      <div class="container">
        <div class="categories-grid" style="grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));">
          ${categories.map(cat => `
            <div class="category-card" onclick="window.location.hash='#/products?category=${encodeURIComponent(cat.name)}'">
              <img src="${cat.image}" alt="${Store.escapeHtml(cat.name)}" />
              <div class="category-overlay">
                <h3>${Store.escapeHtml(cat.name)}</h3>
                <span>${cat.count} Products · ${Store.escapeHtml(cat.tagline)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  async products(appEl, queryParams = {}) {
    const categories = Store.categoriesCache.length ? Store.categoriesCache : await API.getCategories();
    Store.categoriesCache = categories;

    const state = {
      category: queryParams.category || 'All',
      search: queryParams.search || '',
      minPrice: queryParams.minPrice || '',
      maxPrice: queryParams.maxPrice || '',
      sort: queryParams.sort || 'popular'
    };

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1 id="catalogTitle">${state.category === 'All' ? 'All Products' : Store.escapeHtml(state.category)}</h1>
          <p id="catalogCount">Loading curated catalog...</p>
        </div>
      </div>
      <div class="container catalog-layout">
        <aside class="filter-sidebar">
          <div class="filter-group">
            <h4>Search</h4>
            <input type="text" id="filterSearch" class="form-control" placeholder="Keyword or brand..." value="${Store.escapeHtml(state.search)}" />
          </div>
          <div class="filter-group">
            <h4>Categories</h4>
            <div class="filter-cat-list" id="filterCatList">
              <button class="filter-cat-btn ${state.category === 'All' ? 'active' : ''}" data-cat="All">
                <span>All Categories</span>
              </button>
              ${categories.map(c => `
                <button class="filter-cat-btn ${state.category.toLowerCase() === c.name.toLowerCase() ? 'active' : ''}" data-cat="${Store.escapeHtml(c.name)}">
                  <span>${Store.escapeHtml(c.name)}</span>
                  <span>${c.count}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="filter-group">
            <h4>Price Range (₹)</h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
              <input type="number" id="filterMinPrice" class="form-control" placeholder="Min ₹" value="${state.minPrice}" />
              <input type="number" id="filterMaxPrice" class="form-control" placeholder="Max ₹" value="${state.maxPrice}" />
            </div>
            <button class="btn btn-outline btn-sm" style="width:100%" id="applyPriceBtn">Apply Price</button>
          </div>
          <button class="btn btn-outline btn-sm" style="width:100%" id="resetFiltersBtn">Reset All Filters</button>
        </aside>

        <div>
          <div class="catalog-toolbar">
            <span id="resultsSummary" style="color:var(--text-muted);font-size:14px;"></span>
            <div style="display:flex;align-items:center;gap:10px;">
              <label for="sortSelect" style="font-size:13px;color:var(--text-muted);">Sort by:</label>
              <select id="sortSelect" class="form-control" style="width:auto;">
                <option value="popular" ${state.sort === 'popular' ? 'selected' : ''}>Popularity</option>
                <option value="price-asc" ${state.sort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-desc" ${state.sort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                <option value="rating" ${state.sort === 'rating' ? 'selected' : ''}>Highest Rated</option>
                <option value="newest" ${state.sort === 'newest' ? 'selected' : ''}>Newest Arrivals</option>
              </select>
            </div>
          </div>
          <div class="products-grid" id="catalogGrid"></div>
        </div>
      </div>
    `;

    const loadFiltered = async () => {
      const { products, total } = await API.getProducts(state);
      Store.productsCache = products;
      document.getElementById('catalogTitle').textContent = state.category === 'All' ? 'All Products' : state.category;
      document.getElementById('catalogCount').textContent = `${total} curated products available`;
      document.getElementById('resultsSummary').textContent = `Showing ${total} result${total === 1 ? '' : 's'}`;
      const grid = document.getElementById('catalogGrid');
      if (products.length === 0) {
        grid.innerHTML = `<div class="panel" style="grid-column:1/-1;text-align:center;padding:48px;">
          <h3>No matching products found</h3>
          <p style="color:var(--text-muted);margin:8px 0 18px;">Try clearing your search or widening your price range.</p>
          <button class="btn btn-primary btn-sm" id="emptyResetBtn">Clear Filters</button>
        </div>`;
        document.getElementById('emptyResetBtn')?.addEventListener('click', () => document.getElementById('resetFiltersBtn').click());
      } else {
        grid.innerHTML = products.map(p => Store.renderProductCard(p)).join('');
      }
    };

    document.querySelectorAll('.filter-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-cat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.category = btn.dataset.cat;
        loadFiltered();
      });
    });

    let searchTimer;
    document.getElementById('filterSearch').addEventListener('input', (e) => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.search = e.target.value;
        loadFiltered();
      }, 250);
    });

    document.getElementById('applyPriceBtn').addEventListener('click', () => {
      state.minPrice = document.getElementById('filterMinPrice').value;
      state.maxPrice = document.getElementById('filterMaxPrice').value;
      loadFiltered();
    });

    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sort = e.target.value;
      loadFiltered();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      state.category = 'All';
      state.search = '';
      state.minPrice = '';
      state.maxPrice = '';
      state.sort = 'popular';
      document.getElementById('filterSearch').value = '';
      document.getElementById('filterMinPrice').value = '';
      document.getElementById('filterMaxPrice').value = '';
      document.getElementById('sortSelect').value = 'popular';
      document.querySelectorAll('.filter-cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === 'All'));
      loadFiltered();
    });

    await loadFiltered();
  },

  async product(appEl, id) {
    const { product, related } = await API.getProduct(id);
    Store.trackRecent(product.id);
    if (!Store.productsCache.find(p => p.id === product.id)) {
      Store.productsCache.push(product);
    }
    related.forEach(r => {
      if (!Store.productsCache.find(p => p.id === r.id)) Store.productsCache.push(r);
    });

    const inWish = Store.wishlist.includes(product.id);
    const discountPct = product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;
    const specsEntries = Object.entries(product.specs || {});

    appEl.innerHTML = `
      <div class="container">
        <div style="padding-top:24px;font-size:13px;color:var(--text-muted);">
          <a href="#/">Home</a> / <a href="#/products?category=${encodeURIComponent(product.category)}">${Store.escapeHtml(product.category)}</a> / <span>${Store.escapeHtml(product.name)}</span>
        </div>

        <div class="detail-grid">
          <div class="detail-gallery">
            <img src="${product.image}" alt="${Store.escapeHtml(product.name)}" onerror="this.onerror=null;this.src='${Store.fallbackImg(product.name)}'" />
          </div>
          <div class="detail-info">
            <div style="display:flex;align-items:center;gap:12px;">
              <span class="status-pill">${Store.escapeHtml(product.brand || product.category)}</span>
              <span class="product-rating">★ ${product.rating} · ${product.numReviews || 0} Reviews</span>
            </div>
            <h1>${Store.escapeHtml(product.name)}</h1>
            <div class="product-price-row" style="margin:16px 0;">
              <span class="price-current" style="font-size:28px;">${Store.formatINR(product.price)}</span>
              ${product.originalPrice > product.price ? `<span class="price-original" style="font-size:16px;">${Store.formatINR(product.originalPrice)}</span>` : ''}
              ${discountPct > 0 ? `<span class="price-off" style="font-size:14px;">Save ${discountPct}%</span>` : ''}
            </div>
            <p style="color:var(--text-muted);margin-bottom:20px;">${Store.escapeHtml(product.description)}</p>

            <div style="margin-bottom:20px;font-size:13.5px;">
              <strong>Availability:</strong>
              ${product.stock > 5
                ? `<span style="color:var(--success);font-weight:600;">In Stock (${product.stock} units ready to ship)</span>`
                : product.stock > 0
                  ? `<span style="color:var(--warning);font-weight:600;">Only ${product.stock} left in stock</span>`
                  : `<span style="color:var(--danger);font-weight:600;">Currently Out of Stock</span>`
              }
            </div>

            <div style="display:flex;gap:12px;margin-bottom:28px;">
              <button class="btn btn-primary" style="flex:1;" ${product.stock <= 0 ? 'disabled' : ''} onclick="App.handleAddToCart('${product.id}')">
                ${product.stock <= 0 ? 'Out of Stock' : 'Add to Shopping Bag'}
              </button>
              <button class="btn btn-outline" id="detailWishBtn" onclick="App.handleWishlistToggle('${product.id}', this, true)">
                ${inWish ? '♥ Saved' : '♡ Save'}
              </button>
            </div>

            ${specsEntries.length ? `
              <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);">Specifications</h4>
              <table class="specs-table">
                ${specsEntries.map(([k, v]) => `<tr><td>${Store.escapeHtml(k)}</td><td><strong>${Store.escapeHtml(String(v))}</strong></td></tr>`).join('')}
              </table>
            ` : ''}
          </div>
        </div>

        <section style="margin-bottom:56px;">
          <div class="two-col-layout">
            <div class="panel">
              <h3 class="serif-title" style="font-size:26px;margin-bottom:16px;">Customer Reviews (${(product.reviews || []).length})</h3>
              <div id="reviewsList">
                ${(product.reviews || []).length === 0
                  ? '<p style="color:var(--text-muted);">No reviews yet. Be the first to review this product!</p>'
                  : product.reviews.map(r => `
                    <div style="padding:14px 0;border-bottom:1px solid var(--border);">
                      <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                        <strong>${Store.escapeHtml(r.userName)}</strong>
                        <span class="product-rating">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                      </div>
                      <p style="font-size:14px;color:var(--text-muted);">${Store.escapeHtml(r.comment)}</p>
                    </div>
                  `).join('')}
              </div>
            </div>

            <div class="panel">
              <h3 class="serif-title" style="font-size:26px;margin-bottom:14px;">Write a Review</h3>
              ${Store.user ? `
                <form id="reviewForm" style="display:flex;flex-direction:column;gap:12px;">
                  <div>
                    <label style="font-size:13px;display:block;margin-bottom:6px;">Rating</label>
                    <select id="reviewRating" class="form-control">
                      <option value="5">★★★★★ (5 - Exceptional)</option>
                      <option value="4">★★★★☆ (4 - Very Good)</option>
                      <option value="3">★★★☆☆ (3 - Good)</option>
                      <option value="2">★★☆☆☆ (2 - Fair)</option>
                      <option value="1">★☆☆☆☆ (1 - Poor)</option>
                    </select>
                  </div>
                  <div>
                    <label style="font-size:13px;display:block;margin-bottom:6px;">Your Review</label>
                    <textarea id="reviewComment" rows="3" class="form-control" placeholder="Share your experience with this product..." required></textarea>
                  </div>
                  <button type="submit" class="btn btn-primary btn-sm">Submit Review</button>
                </form>
              ` : `
                <p style="color:var(--text-muted);margin-bottom:14px;">Please sign in to submit a verified customer review.</p>
                <a href="#/login" class="btn btn-outline btn-sm">Sign In to Review</a>
              `}
            </div>
          </div>
        </section>

        ${related.length ? `
          <section>
            <div class="section-header">
              <div><h2>You May Also Like</h2><p>Similar pieces from ${Store.escapeHtml(product.category)}</p></div>
            </div>
            <div class="products-grid">
              ${related.map(p => Store.renderProductCard(p)).join('')}
            </div>
          </section>
        ` : ''}
      </div>
    `;

    document.getElementById('reviewForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await API.addReview(product.id, {
          rating: Number(document.getElementById('reviewRating').value),
          comment: document.getElementById('reviewComment').value
        });
        Store.toast('Thank you! Your review has been published.', 'success');
        Pages.product(appEl, product.id);
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });
  },

  async wishlist(appEl) {
    const { products } = await API.getProducts();
    Store.productsCache = products;
    const saved = products.filter(p => Store.wishlist.includes(p.id));

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>My Wishlist</h1>
          <p>${saved.length} saved item${saved.length === 1 ? '' : 's'}</p>
        </div>
      </div>
      <div class="container">
        ${saved.length === 0 ? `
          <div class="panel" style="text-align:center;padding:56px 24px;">
            <h3 class="serif-title" style="font-size:28px;margin-bottom:8px;">Your wishlist is empty</h3>
            <p style="color:var(--text-muted);margin-bottom:22px;">Tap the heart icon on any product to save it here for later.</p>
            <a href="#/products" class="btn btn-primary">Discover Products</a>
          </div>
        ` : `
          <div class="products-grid">
            ${saved.map(p => Store.renderProductCard(p)).join('')}
          </div>
        `}
      </div>
    `;
  },

  async cart(appEl) {
    const { products } = await API.getProducts();
    Store.productsCache = products;
    const coupons = await API.getCoupons();

    const items = Store.cart
      .map(c => {
        const product = products.find(p => p.id === c.productId);
        return product ? { ...product, quantity: c.quantity } : null;
      })
      .filter(Boolean);

    const subtotal = items.reduce((s, item) => s + item.price * item.quantity, 0);
    let discount = 0;
    if (Store.appliedCoupon && subtotal >= Store.appliedCoupon.minOrder) {
      discount = Store.appliedCoupon.type === 'percent'
        ? Math.round((subtotal * Store.appliedCoupon.value) / 100)
        : Store.appliedCoupon.value;
      if (Store.appliedCoupon.maxDiscount) discount = Math.min(discount, Store.appliedCoupon.maxDiscount);
    } else if (Store.appliedCoupon && subtotal < Store.appliedCoupon.minOrder) {
      Store.appliedCoupon = null;
    }

    const shipping = subtotal > 0 && subtotal - discount < 999 ? 99 : 0;
    const total = Math.max(0, subtotal - discount + shipping);

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>Shopping Bag</h1>
          <p>${items.reduce((s, i) => s + i.quantity, 0)} item(s) in your bag</p>
        </div>
      </div>
      <div class="container">
        ${items.length === 0 ? `
          <div class="panel" style="text-align:center;padding:56px 24px;">
            <h3 class="serif-title" style="font-size:28px;margin-bottom:8px;">Your shopping bag is empty</h3>
            <p style="color:var(--text-muted);margin-bottom:22px;">Explore our curated collection of 80+ products to get started.</p>
            <a href="#/products" class="btn btn-primary">Continue Shopping</a>
          </div>
        ` : `
          <div class="two-col-layout">
            <div class="panel">
              ${items.map(item => `
                <div class="cart-item">
                  <img src="${item.image}" alt="${Store.escapeHtml(item.name)}" onclick="window.location.hash='#/product/${item.id}'" style="cursor:pointer;" />
                  <div>
                    <div style="font-size:12px;color:var(--text-muted);">${Store.escapeHtml(item.category)}</div>
                    <h4 style="margin:2px 0 6px;cursor:pointer;" onclick="window.location.hash='#/product/${item.id}'">${Store.escapeHtml(item.name)}</h4>
                    <div style="font-weight:700;">${Store.formatINR(item.price)}</div>
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:10px;">
                    <div class="qty-stepper">
                      <button onclick="App.updateQty('${item.id}', -1, ${item.stock})">−</button>
                      <span>${item.quantity}</span>
                      <button onclick="App.updateQty('${item.id}', 1, ${item.stock})">+</button>
                    </div>
                    <button style="background:none;border:none;color:var(--danger);font-size:12.5px;cursor:pointer;" onclick="App.removeCartItem('${item.id}')">Remove</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="panel">
              <h3 class="serif-title" style="font-size:26px;margin-bottom:16px;">Order Summary</h3>
              <div class="summary-row"><span>Subtotal</span><span>${Store.formatINR(subtotal)}</span></div>
              ${discount > 0 ? `<div class="summary-row" style="color:var(--success);"><span>Discount (${Store.appliedCoupon.code})</span><span>−${Store.formatINR(discount)}</span></div>` : ''}
              <div class="summary-row"><span>Express Shipping</span><span>${shipping === 0 ? '<span style="color:var(--success);">FREE</span>' : Store.formatINR(shipping)}</span></div>
              <div class="summary-row summary-total"><span>Total</span><span>${Store.formatINR(total)}</span></div>

              <div style="margin:20px 0;">
                <label style="font-size:12.5px;color:var(--text-muted);display:block;margin-bottom:6px;">Have a promo code?</label>
                <div style="display:flex;gap:8px;">
                  <input type="text" id="couponInput" class="form-control" placeholder="Enter code (e.g. WELCOME10)" value="${Store.appliedCoupon ? Store.appliedCoupon.code : ''}" />
                  <button class="btn btn-outline btn-sm" id="applyCouponBtn">Apply</button>
                </div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:8px;">
                  Available: ${coupons.map(c => `<code>${c.code}</code>`).join(' · ')}
                </div>
              </div>

              <a href="#/checkout" class="btn btn-primary" style="width:100%;">Proceed to Checkout</a>
            </div>
          </div>
        `}
      </div>
    `;

    document.getElementById('applyCouponBtn')?.addEventListener('click', async () => {
      const code = document.getElementById('couponInput').value.trim();
      try {
        const { coupon } = await API.validateCoupon(code, subtotal);
        Store.appliedCoupon = coupon;
        Store.toast(`Coupon ${coupon.code} applied!`, 'success');
        Pages.cart(appEl);
      } catch (err) {
        Store.appliedCoupon = null;
        Store.toast(err.message, 'error');
      }
    });
  },

  async login(appEl) {
    if (Store.user) {
      window.location.hash = '#/profile';
      return;
    }

    appEl.innerHTML = `
      <div class="container">
        <div class="auth-wrapper panel">
          <div class="tab-bar">
            <button class="tab-btn active" id="tabLogin">Sign In</button>
            <button class="tab-btn" id="tabRegister">Create Account</button>
          </div>

          <form id="loginForm" style="display:flex;flex-direction:column;gap:14px;">
            <h2 class="serif-title" style="font-size:30px;">Welcome Back</h2>
            <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:4px;">Access your orders, saved wishlist and express checkout.</p>
            <div>
              <label style="font-size:13px;">Email Address</label>
              <input type="email" id="loginEmail" class="form-control" required placeholder="you@example.com" />
            </div>
            <div>
              <label style="font-size:13px;">Password</label>
              <input type="password" id="loginPassword" class="form-control" required placeholder="••••••••" />
            </div>
            <button type="submit" class="btn btn-primary">Sign In</button>

            <div style="border-top:1px solid var(--border);padding-top:14px;margin-top:6px;">
              <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">Quick Demo Access:</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="demoCustomerBtn">Demo Customer</button>
                <button type="button" class="btn btn-outline btn-sm" id="demoAdminBtn">Demo Admin</button>
              </div>
            </div>
          </form>

          <form id="registerForm" class="hidden" style="display:flex;flex-direction:column;gap:14px;">
            <h2 class="serif-title" style="font-size:30px;">Join ShopEase</h2>
            <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:4px;">Create your personal shopping account in seconds.</p>
            <div>
              <label style="font-size:13px;">Full Name</label>
              <input type="text" id="regName" class="form-control" required placeholder="Arjun Kapoor" />
            </div>
            <div>
              <label style="font-size:13px;">Email Address</label>
              <input type="email" id="regEmail" class="form-control" required placeholder="you@example.com" />
            </div>
            <div>
              <label style="font-size:13px;">Phone Number</label>
              <input type="tel" id="regPhone" class="form-control" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label style="font-size:13px;">Password (min 6 chars)</label>
              <input type="password" id="regPassword" class="form-control" minlength="6" required placeholder="Create password" />
            </div>
            <button type="submit" class="btn btn-primary">Create Account</button>
          </form>
        </div>
      </div>
    `;

    const tabLogin = document.getElementById('tabLogin');
    const tabReg = document.getElementById('tabRegister');
    const loginForm = document.getElementById('loginForm');
    const regForm = document.getElementById('registerForm');

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabReg.classList.remove('active');
      loginForm.classList.remove('hidden');
      regForm.classList.add('hidden');
    });

    tabReg.addEventListener('click', () => {
      tabReg.classList.add('active');
      tabLogin.classList.remove('active');
      regForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
    });

    document.getElementById('demoCustomerBtn').addEventListener('click', () => {
      document.getElementById('loginEmail').value = 'arjun@shopease.in';
      document.getElementById('loginPassword').value = 'ShopEase@123';
    });
    document.getElementById('demoAdminBtn').addEventListener('click', () => {
      document.getElementById('loginEmail').value = 'admin@shopease.in';
      document.getElementById('loginPassword').value = 'Admin@123';
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { token, user } = await API.login({
          email: document.getElementById('loginEmail').value,
          password: document.getElementById('loginPassword').value
        });
        Store.setSession(token, user);
        Store.toast(`Welcome back, ${user.name}!`, 'success');
        window.location.hash = user.role === 'admin' ? '#/admin' : '#/';
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });

    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { token, user } = await API.register({
          name: document.getElementById('regName').value,
          email: document.getElementById('regEmail').value,
          phone: document.getElementById('regPhone').value,
          password: document.getElementById('regPassword').value
        });
        Store.setSession(token, user);
        Store.toast(`Welcome to ShopEase, ${user.name}!`, 'success');
        window.location.hash = '#/';
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });
  },

  async checkout(appEl) {
    if (Store.cart.length === 0) {
      window.location.hash = '#/cart';
      return;
    }
    const { products } = await API.getProducts();
    const items = Store.cart.map(c => {
      const p = products.find(pr => pr.id === c.productId);
      return p ? { ...p, quantity: c.quantity } : null;
    }).filter(Boolean);

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    let discount = 0;
    if (Store.appliedCoupon && subtotal >= Store.appliedCoupon.minOrder) {
      discount = Store.appliedCoupon.type === 'percent'
        ? Math.round((subtotal * Store.appliedCoupon.value) / 100)
        : Store.appliedCoupon.value;
      if (Store.appliedCoupon.maxDiscount) discount = Math.min(discount, Store.appliedCoupon.maxDiscount);
    }
    const shipping = subtotal - discount >= 999 ? 0 : 99;
    const total = Math.max(0, subtotal - discount + shipping);

    const defaultAddr = Store.user?.addresses?.[0] || {};

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>Checkout</h1>
          <p>Complete your delivery details to place your order</p>
        </div>
      </div>
      <div class="container two-col-layout">
        <form id="checkoutForm" class="panel" style="display:flex;flex-direction:column;gap:16px;">
          <h3 class="serif-title" style="font-size:26px;">Delivery Information</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div>
              <label style="font-size:13px;">Full Name</label>
              <input type="text" id="chkName" class="form-control" required value="${Store.escapeHtml(defaultAddr.fullName || Store.user?.name || '')}" />
            </div>
            <div>
              <label style="font-size:13px;">Phone Number</label>
              <input type="tel" id="chkPhone" class="form-control" required value="${Store.escapeHtml(defaultAddr.phone || Store.user?.phone || '')}" />
            </div>
          </div>
          <div>
            <label style="font-size:13px;">Email for Invoice</label>
            <input type="email" id="chkEmail" class="form-control" required value="${Store.escapeHtml(Store.user?.email || '')}" />
          </div>
          <div>
            <label style="font-size:13px;">Street Address</label>
            <input type="text" id="chkStreet" class="form-control" required value="${Store.escapeHtml(defaultAddr.street || '')}" placeholder="House no, Building, Street" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
            <div>
              <label style="font-size:13px;">City</label>
              <input type="text" id="chkCity" class="form-control" required value="${Store.escapeHtml(defaultAddr.city || '')}" />
            </div>
            <div>
              <label style="font-size:13px;">State</label>
              <input type="text" id="chkState" class="form-control" required value="${Store.escapeHtml(defaultAddr.state || '')}" />
            </div>
            <div>
              <label style="font-size:13px;">PIN Code</label>
              <input type="text" id="chkPincode" class="form-control" required value="${Store.escapeHtml(defaultAddr.pincode || '')}" />
            </div>
          </div>

          <h3 class="serif-title" style="font-size:24px;margin-top:8px;">Payment Method</h3>
          <select id="chkPayment" class="form-control">
            <option value="UPI (PhonePe / GPay / Paytm)">UPI (PhonePe / GPay / Paytm)</option>
            <option value="Credit / Debit Card">Credit / Debit Card</option>
            <option value="Net Banking">Net Banking</option>
            <option value="Cash on Delivery">Cash on Delivery</option>
          </select>

          <button type="submit" class="btn btn-primary" style="margin-top:8px;">Confirm &amp; Place Order · ${Store.formatINR(total)}</button>
        </form>

        <div class="panel">
          <h3 class="serif-title" style="font-size:26px;margin-bottom:14px;">In Your Bag (${items.length})</h3>
          ${items.map(i => `
            <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13.5px;border-bottom:1px solid var(--border);">
              <span>${Store.escapeHtml(i.name)} × ${i.quantity}</span>
              <strong>${Store.formatINR(i.price * i.quantity)}</strong>
            </div>
          `).join('')}
          <div style="margin-top:14px;">
            <div class="summary-row"><span>Subtotal</span><span>${Store.formatINR(subtotal)}</span></div>
            ${discount > 0 ? `<div class="summary-row" style="color:var(--success);"><span>Coupon (${Store.appliedCoupon.code})</span><span>−${Store.formatINR(discount)}</span></div>` : ''}
            <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : Store.formatINR(shipping)}</span></div>
            <div class="summary-row summary-total"><span>Total Payable</span><span>${Store.formatINR(total)}</span></div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { order } = await API.placeOrder({
          items: Store.cart,
          customerName: document.getElementById('chkName').value,
          customerEmail: document.getElementById('chkEmail').value,
          paymentMethod: document.getElementById('chkPayment').value,
          couponCode: Store.appliedCoupon?.code || null,
          shippingAddress: {
            fullName: document.getElementById('chkName').value,
            phone: document.getElementById('chkPhone').value,
            street: document.getElementById('chkStreet').value,
            city: document.getElementById('chkCity').value,
            state: document.getElementById('chkState').value,
            pincode: document.getElementById('chkPincode').value
          }
        });
        Store.clearCart();
        Store.toast(`Order ${order.orderNumber} confirmed!`, 'success');
        App.showOrderSuccess(appEl, order);
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });
  },

  async orders(appEl) {
    if (!Store.user) {
      window.location.hash = '#/login';
      return;
    }
    const { orders } = await API.myOrders();

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>My Orders</h1>
          <p>View your order history, track shipments, and download invoices</p>
        </div>
      </div>
      <div class="container">
        ${orders.length === 0 ? `
          <div class="panel" style="text-align:center;padding:56px;">
            <h3 class="serif-title" style="font-size:28px;margin-bottom:8px;">No orders yet</h3>
            <p style="color:var(--text-muted);margin-bottom:20px;">Once you place an order, you can track it and view invoices here.</p>
            <a href="#/products" class="btn btn-primary">Start Shopping</a>
          </div>
        ` : orders.map(ord => `
          <div class="panel" style="margin-bottom:18px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--border);margin-bottom:14px;">
              <div>
                <strong>Order #${Store.escapeHtml(ord.orderNumber)}</strong>
                <div style="font-size:12.5px;color:var(--text-muted);">Placed on ${new Date(ord.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;">
                <span class="status-pill">${Store.escapeHtml(ord.status)}</span>
                <a href="#/tracking?order=${encodeURIComponent(ord.orderNumber)}" class="btn btn-outline btn-sm">Track</a>
                <button class="btn btn-outline btn-sm" onclick='App.openInvoiceModal(${JSON.stringify(ord).replace(/'/g, "&apos;")})'>Invoice</button>
              </div>
            </div>
            ${ord.items.map(i => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;font-size:14px;">
                <span>${Store.escapeHtml(i.name)} × ${i.quantity}</span>
                <span>${Store.formatINR(i.price * i.quantity)}</span>
              </div>
            `).join('')}
            <div style="display:flex;justify-content:space-between;padding-top:12px;margin-top:8px;border-top:1px solid var(--border);font-weight:700;">
              <span>Total Paid (${Store.escapeHtml(ord.paymentMethod)})</span>
              <span>${Store.formatINR(ord.total)}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  async tracking(appEl, queryParams = {}) {
    const initialNum = queryParams.order || 'SE-2026-1042';
    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>Track Your Order</h1>
          <p>Enter your ShopEase Order Number to see live fulfillment status</p>
        </div>
      </div>
      <div class="container">
        <div class="panel" style="max-width:780px;margin:0 auto 28px;">
          <form id="trackForm" style="display:flex;gap:10px;">
            <input type="text" id="trackInput" class="form-control" placeholder="e.g. SE-2026-1042" value="${Store.escapeHtml(initialNum)}" required />
            <button type="submit" class="btn btn-primary">Track Order</button>
          </form>
        </div>
        <div id="trackResult" style="max-width:780px;margin:0 auto;"></div>
      </div>
    `;

    const STEPS = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
    const lookup = async (num) => {
      const box = document.getElementById('trackResult');
      try {
        const { order } = await API.trackOrder(num);
        const currentIdx = STEPS.indexOf(order.status);
        box.innerHTML = `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div>
                <h3 class="serif-title" style="font-size:28px;">Order #${Store.escapeHtml(order.orderNumber)}</h3>
                <p style="font-size:13.5px;color:var(--text-muted);">Delivering to ${Store.escapeHtml(order.shippingAddress.fullName)}, ${Store.escapeHtml(order.shippingAddress.city)}</p>
              </div>
              <span class="status-pill">${Store.escapeHtml(order.status)}</span>
            </div>

            <div class="track-steps">
              ${STEPS.map((step, idx) => {
                const cls = idx < currentIdx ? 'done' : idx === currentIdx ? 'current' : '';
                return `<div class="track-step ${cls}"><div class="track-dot">${idx < currentIdx ? '✓' : idx + 1}</div><span>${step}</span></div>`;
              }).join('')}
            </div>

            <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:0.08em;color:var(--text-muted);margin-bottom:12px;">Shipment Timeline</h4>
            ${(order.timeline || []).slice().reverse().map(ev => `
              <div style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:12px;font-size:13.5px;">
                <div><strong>${Store.escapeHtml(ev.status)}</strong> — ${Store.escapeHtml(ev.note)}</div>
                <span style="color:var(--text-muted);white-space:nowrap;">${new Date(ev.timestamp).toLocaleString('en-IN')}</span>
              </div>
            `).join('')}
          </div>
        `;
      } catch (err) {
        box.innerHTML = `<div class="panel" style="text-align:center;"><p style="color:var(--danger);">${Store.escapeHtml(err.message)}</p></div>`;
      }
    };

    document.getElementById('trackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      lookup(document.getElementById('trackInput').value);
    });

    if (initialNum) lookup(initialNum);
  },

  async profile(appEl) {
    if (!Store.user) {
      window.location.hash = '#/login';
      return;
    }
    const u = Store.user;
    appEl.innerHTML = `
      <div class="page-header">
        <div class="container" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <h1>Hello, ${Store.escapeHtml(u.name)}</h1>
            <p>${Store.escapeHtml(u.email)} · ${u.role === 'admin' ? 'Administrator' : 'Valued Member'}</p>
          </div>
          <div style="display:flex;gap:10px;">
            <a href="#/orders" class="btn btn-outline btn-sm">My Orders</a>
            ${u.role === 'admin' ? `<a href="#/admin" class="btn btn-accent btn-sm">Admin Dashboard</a>` : ''}
            <button class="btn btn-danger btn-sm" id="logoutBtn">Sign Out</button>
          </div>
        </div>
      </div>

      <div class="container two-col-layout">
        <div class="panel">
          <h3 class="serif-title" style="font-size:26px;margin-bottom:14px;">Account Details</h3>
          <form id="profileForm" style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <label style="font-size:13px;">Full Name</label>
              <input type="text" id="profName" class="form-control" value="${Store.escapeHtml(u.name)}" required />
            </div>
            <div>
              <label style="font-size:13px;">Phone Number</label>
              <input type="tel" id="profPhone" class="form-control" value="${Store.escapeHtml(u.phone || '')}" />
            </div>
            <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">Save Changes</button>
          </form>
        </div>

        <div class="panel">
          <h3 class="serif-title" style="font-size:26px;margin-bottom:14px;">Saved Addresses</h3>
          ${(u.addresses || []).map(a => `
            <div style="padding:12px;border:1px solid var(--border);border-radius:var(--radius-sm);margin-bottom:10px;display:flex;justify-content:space-between;align-items:start;">
              <div style="font-size:13.5px;">
                <strong>${Store.escapeHtml(a.label || 'Home')} — ${Store.escapeHtml(a.fullName)}</strong>
                <div style="color:var(--text-muted);">${Store.escapeHtml(a.street)}, ${Store.escapeHtml(a.city)}, ${Store.escapeHtml(a.state)} - ${Store.escapeHtml(a.pincode)}</div>
                <div style="color:var(--text-muted);">${Store.escapeHtml(a.phone)}</div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="App.deleteAddress('${a.id}')">Delete</button>
            </div>
          `).join('') || '<p style="color:var(--text-muted);margin-bottom:14px;">No saved addresses yet.</p>'}

          <form id="addrForm" style="display:flex;flex-direction:column;gap:10px;margin-top:16px;padding-top:16px;border-top:1px solid var(--border);">
            <h4 style="font-size:14px;">Add New Address</h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input type="text" id="addrName" class="form-control" placeholder="Recipient Name" required />
              <input type="tel" id="addrPhone" class="form-control" placeholder="Phone" required />
            </div>
            <input type="text" id="addrStreet" class="form-control" placeholder="Street / Apartment" required />
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <input type="text" id="addrCity" class="form-control" placeholder="City" required />
              <input type="text" id="addrState" class="form-control" placeholder="State" required />
              <input type="text" id="addrPin" class="form-control" placeholder="PIN Code" required />
            </div>
            <button type="submit" class="btn btn-outline btn-sm" style="align-self:flex-start;">Add Address</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('logoutBtn').addEventListener('click', () => Store.logout());

    document.getElementById('profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { user } = await API.updateProfile({
          name: document.getElementById('profName').value,
          phone: document.getElementById('profPhone').value
        });
        Store.user = user;
        Store.updateNavbar();
        Store.toast('Profile updated!', 'success');
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });

    document.getElementById('addrForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const { user } = await API.addAddress({
          fullName: document.getElementById('addrName').value,
          phone: document.getElementById('addrPhone').value,
          street: document.getElementById('addrStreet').value,
          city: document.getElementById('addrCity').value,
          state: document.getElementById('addrState').value,
          pincode: document.getElementById('addrPin').value
        });
        Store.user = user;
        Store.toast('Address saved!', 'success');
        Pages.profile(appEl);
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });
  },

  async admin(appEl) {
    if (!Store.user || Store.user.role !== 'admin') {
      appEl.innerHTML = `<div class="container" style="padding:64px 24px;text-align:center;">
        <h2 class="serif-title" style="font-size:32px;margin-bottom:10px;">Admin Access Required</h2>
        <p style="color:var(--text-muted);margin-bottom:20px;">Please sign in with the Admin account (admin@shopease.in) to manage the store.</p>
        <a href="#/login" class="btn btn-primary">Sign In as Admin</a>
      </div>`;
      return;
    }

    const [stats, { products }, { orders }, { users }] = await Promise.all([
      API.adminStats(),
      API.getProducts(),
      API.adminOrders(),
      API.adminUsers()
    ]);

    appEl.innerHTML = `
      <div class="page-header">
        <div class="container">
          <h1>Admin Dashboard</h1>
          <p>Manage inventory, customer orders, and store performance</p>
        </div>
      </div>

      <div class="container">
        <div class="stats-grid">
          <div class="stat-card"><span>Total Revenue</span><h3>${Store.formatINR(stats.totalRevenue)}</h3></div>
          <div class="stat-card"><span>Total Orders</span><h3>${stats.totalOrders}</h3></div>
          <div class="stat-card"><span>Active Products</span><h3>${stats.totalProducts}</h3></div>
          <div class="stat-card"><span>Customers (${stats.lowStock} Low Stock)</span><h3>${stats.totalCustomers}</h3></div>
        </div>

        <div class="panel" style="margin-bottom:28px;">
          <h3 class="serif-title" style="font-size:24px;margin-bottom:14px;">Add New Product</h3>
          <form id="adminAddProdForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
            <input type="text" id="admName" class="form-control" placeholder="Product Name" required />
            <input type="text" id="admBrand" class="form-control" placeholder="Brand" required />
            <select id="admCat" class="form-control" required>
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Beauty & Personal Care">Beauty & Personal Care</option>
              <option value="Sports & Fitness">Sports & Fitness</option>
              <option value="Accessories">Accessories</option>
              <option value="Furniture & Decor">Furniture & Decor</option>
              <option value="Books & Stationery">Books & Stationery</option>
            </select>
            <input type="number" id="admPrice" class="form-control" placeholder="Price (₹)" required />
            <input type="number" id="admStock" class="form-control" placeholder="Stock Qty" value="25" required />
            <button type="submit" class="btn btn-primary btn-sm">Add Product</button>
          </form>
        </div>

        <div class="panel" style="margin-bottom:28px;overflow-x:auto;">
          <h3 class="serif-title" style="font-size:24px;margin-bottom:14px;">Order Management (${orders.length})</h3>
          <table class="data-table">
            <thead>
              <tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Update</th></tr>
            </thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td><strong>${Store.escapeHtml(o.orderNumber)}</strong></td>
                  <td>${Store.escapeHtml(o.customerName)}</td>
                  <td>${Store.formatINR(o.total)}</td>
                  <td><span class="status-pill">${Store.escapeHtml(o.status)}</span></td>
                  <td>
                    <select class="form-control" style="width:auto;padding:6px 10px;font-size:12.5px;" onchange="App.adminSetOrderStatus('${o.id}', this.value)">
                      ${['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map(st =>
                        `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`
                      ).join('')}
                    </select>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="panel" style="overflow-x:auto;">
          <h3 class="serif-title" style="font-size:24px;margin-bottom:14px;">Product Inventory (${products.length})</h3>
          <table class="data-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${products.slice(0, 25).map(p => `
                <tr>
                  <td><strong>${Store.escapeHtml(p.name)}</strong></td>
                  <td>${Store.escapeHtml(p.category)}</td>
                  <td>${Store.formatINR(p.price)}</td>
                  <td>${p.stock}</td>
                  <td><button class="btn btn-danger btn-sm" onclick="App.adminDeleteProd('${p.id}')">Delete</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <p style="font-size:12px;color:var(--text-muted);margin-top:10px;">Showing top 25 of ${products.length} products. Registered customers: ${users.length}.</p>
        </div>
      </div>
    `;

    document.getElementById('adminAddProdForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await API.adminCreateProduct({
          name: document.getElementById('admName').value,
          brand: document.getElementById('admBrand').value,
          category: document.getElementById('admCat').value,
          price: Number(document.getElementById('admPrice').value),
          stock: Number(document.getElementById('admStock').value)
        });
        Store.toast('Product added to catalog!', 'success');
        Pages.admin(appEl);
      } catch (err) {
        Store.toast(err.message, 'error');
      }
    });
  }
};
