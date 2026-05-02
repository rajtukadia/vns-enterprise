/* =============================================
   VNS Enterprise – App JavaScript
   ============================================= */

// ─── CONFIG FLAGS ────────────────────────────
const isUpiPaymentMode = false;          // Set true to enable UPI payment button
const UPI_ID           = 'rajtukadia@upi'; // Replace with your real UPI ID
const WHATSAPP_NUMBER  = '919726938737';
const BUSINESS_NAME    = 'VNS Enterprise';
// ─────────────────────────────────────────────

let allProducts   = [];
let cart          = JSON.parse(localStorage.getItem('vns_cart') || '[]');
let currentPage   = 'home';
let prevPage      = null;
let filterState   = { type: 'all', value: '' };
let currentDetail = null;

// ── Boot ──────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupNavScroll();
  createParticles();
  applyUpiFlag();
  updateCartUI();
  showPage('home');
});

// ── Load Products ─────────────────────────────
async function loadProducts() {
  try {
    const res  = await fetch('products.json');
    allProducts = (await res.json()).filter(p => p.isActive);
    renderFeatured();
    renderShop();
  } catch(e) {
    console.error('Failed to load products:', e);
  }
}

// ── Navigation ────────────────────────────────
function showPage(name) {
  if (name !== 'product') prevPage = currentPage;
  currentPage = name;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pg = document.getElementById('page-' + name);
  if (pg) { pg.classList.add('active'); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  const nl = document.getElementById('nav-' + name);
  if (nl) nl.classList.add('active');

  if (name === 'shop') renderShop();
}

function goBack() {
  showPage(prevPage || 'shop');
}

// ── Particles ─────────────────────────────────
function createParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const colors = ['rgba(249,115,22,0.5)','rgba(251,191,36,0.4)','rgba(34,197,94,0.3)','rgba(96,165,250,0.3)'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 5 + 3;
    p.style.cssText = `
      width:${size}px;height:${size}px;
      left:${Math.random()*100}%;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      animation-duration:${Math.random()*12+8}s;
      animation-delay:${Math.random()*8}s;
    `;
    container.appendChild(p);
  }
}

// ── Nav scroll ────────────────────────────────
function setupNavScroll() {
  window.addEventListener('scroll', () => {
    document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 20);
  });
}

// ── UPI Flag ──────────────────────────────────
function applyUpiFlag() {
  const upiSection = document.getElementById('upi-section');
  if (upiSection) upiSection.style.display = isUpiPaymentMode ? 'block' : 'none';
}

// ── Mobile Menu ───────────────────────────────
function toggleMenu() {
  const menu  = document.getElementById('mobile-menu');
  const overlay = document.getElementById('mobile-overlay');
  const ham   = document.getElementById('hamburger');
  const open  = menu.classList.toggle('active');
  overlay.classList.toggle('active', open);
  ham.classList.toggle('active', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

// ── Cart Toggle ───────────────────────────────
function toggleCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  const open    = sidebar.classList.toggle('active');
  overlay.classList.toggle('active', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

// ── Filter Brand (home shortcut) ─────────────
function filterBrand(brand) {
  showPage('shop');
  setTimeout(() => setFilter('brand', brand), 50);
}

// ── Shop filters ─────────────────────────────
function setFilter(type, value = '') {
  filterState = { type, value };
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
  if (type === 'all') document.getElementById('chip-all')?.classList.add('active');
  else if (type === 'brand') document.getElementById('chip-' + value)?.classList.add('active');
  else if (type === 'cat')  document.getElementById('chip-' + value)?.classList.add('active');
  renderShop();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function filterProducts() {
  renderShop();
}

function getFiltered() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
  return allProducts.filter(p => {
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
                        || (p.brand || '').toLowerCase().includes(q)
                        || (p.category || '').toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (filterState.type === 'all') return true;
    if (filterState.type === 'brand') return p.brand === filterState.value;
    if (filterState.type === 'cat')   return p.category === filterState.value;
    return true;
  });
}

// ── Render Featured ───────────────────────────
function renderFeatured() {
  const grid = document.getElementById('featured-grid');
  if (!grid || !allProducts.length) return;
  const featured = allProducts.slice(0, 8);
  grid.innerHTML = featured.map(p => productCardHTML(p)).join('');
}

// ── Render Shop ───────────────────────────────
function renderShop() {
  const grid   = document.getElementById('shop-grid');
  const noRes  = document.getElementById('no-results');
  const count  = document.getElementById('results-count');
  if (!grid) return;
  const products = getFiltered();
  if (count) count.textContent = `${products.length} product${products.length !== 1 ? 's' : ''} found`;
  if (!products.length) {
    grid.innerHTML = '';
    noRes && (noRes.style.display = 'block');
    return;
  }
  noRes && (noRes.style.display = 'none');
  grid.innerHTML = products.map(p => productCardHTML(p)).join('');
}

// ── Product Card HTML ─────────────────────────
function productCardHTML(p) {
  const inCart = cart.find(c => c.sku === p.sku);
  const brandLabel = p.brand === 'herbalife' ? 'Herbalife' : 'Mayleen';
  const brandCls   = p.brand === 'herbalife' ? 'brand-h' : 'brand-m';
  const qtyBlock = inCart
    ? `<div class="qty-controls">
         <button class="qty-btn" onclick="event.stopPropagation();changeQty('${p.sku}',-1)">−</button>
         <span class="qty-num">${inCart.qty}</span>
         <button class="qty-btn" onclick="event.stopPropagation();changeQty('${p.sku}',1)">+</button>
       </div>`
    : `<button class="btn-add" onclick="event.stopPropagation();addToCart('${p.sku}')">+ Add</button>`;

  return `<div class="product-card" onclick="openProduct('${p.sku}')">
    <div class="product-img-wrap">
      <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 200 200\'%3E%3Crect width=\'200\' height=\'200\' fill=\'%23f1f5f9\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%2394a3b8\' font-size=\'14\'%3ENo Image%3C/text%3E%3C/svg%3E'"/>
      <span class="product-brand-badge ${brandCls}">${brandLabel}</span>
    </div>
    <div class="product-body">
      <div class="product-name">${p.name}</div>
      <div class="product-sku">SKU: ${p.sku}</div>
      <div class="product-price-row">
        <span class="product-price">₹${p.price.toLocaleString('en-IN')}</span>
        <span class="product-gst">GST Incl.</span>
      </div>
      <div class="product-actions">
        ${qtyBlock}
        <button class="btn-detail" onclick="event.stopPropagation();openProduct('${p.sku}')">ℹ️</button>
      </div>
    </div>
  </div>`;
}

// ── Open Product Detail ───────────────────────
function openProduct(sku) {
  const p = allProducts.find(x => x.sku === sku);
  if (!p) return;
  currentDetail = p;
  const inCart = cart.find(c => c.sku === sku);
  const qty = (inCart?.qty) || 1;

  const brandLabel = p.brand === 'herbalife' ? 'Herbalife' : 'Mayleen';
  const brandCls   = p.brand === 'herbalife' ? 'brand-h' : 'brand-m';
  const benefits = (p.benefits || []).map(b => `<li>${b}</li>`).join('');

  const html = `
    <div class="pd-img-wrap">
      <img class="pd-img" src="${p.image}" alt="${p.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 400\'%3E%3Crect width=\'400\' height=\'400\' fill=\'%23f1f5f9\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%2394a3b8\' font-size=\'18\'%3EProduct Image%3C/text%3E%3C/svg%3E'"/>
    </div>
    <div class="pd-info">
      <span class="pd-brand product-brand-badge ${brandCls}">${brandLabel}</span>
      <h1 class="pd-name">${p.name}</h1>
      <p class="pd-sku">Product Code / SKU: <strong>${p.sku}</strong></p>
      <div class="pd-price-block">
        <div class="pd-price">₹${p.price.toLocaleString('en-IN')}</div>
        <div class="pd-gst-note">Price inclusive of all taxes (GST included). GST invoice available on request.</div>
      </div>
      <div class="pd-qty-row">
        <span class="pd-qty-label">Quantity:</span>
        <div class="pd-qty-controls">
          <button class="pd-qty-btn" id="pd-minus" onclick="pdQtyChange(-1)">−</button>
          <span class="pd-qty-num" id="pd-qty">${qty}</span>
          <button class="pd-qty-btn" id="pd-plus" onclick="pdQtyChange(1)">+</button>
        </div>
      </div>
      <p class="pd-total">Total: <strong id="pd-total-price">₹${(p.price * qty).toLocaleString('en-IN')}</strong></p>
      <div class="pd-actions">
        <button class="btn-primary" id="pd-add-btn" onclick="pdAddToCart()">🛒 Add to Cart</button>
        <a class="btn-whatsapp" href="${buildDirectWALink(p)}" target="_blank" rel="noopener">💬 Ask on WhatsApp</a>
      </div>
      <div class="pd-tabs">
        <button class="pd-tab active" id="tab-desc" onclick="switchTab('desc')">Description</button>
        <button class="pd-tab" id="tab-benefits" onclick="switchTab('benefits')">Benefits</button>
        <button class="pd-tab" id="tab-usage" onclick="switchTab('usage')">How to Use</button>
      </div>
      <div class="pd-tab-content active" id="content-desc">
        <p class="pd-usage">${p.description || 'Premium quality nutrition product from ' + brandLabel + '.'}</p>
      </div>
      <div class="pd-tab-content" id="content-benefits">
        <ul class="benefits-list">${benefits}</ul>
      </div>
      <div class="pd-tab-content" id="content-usage">
        <p class="pd-usage">${p.usage || 'Use as directed on the label or as advised by your wellness coach.'}</p>
        ${p.whoShouldUse ? `<p class="pd-who" style="margin-top:12px"><strong>Who should use:</strong> ${p.whoShouldUse}</p>` : ''}
      </div>
    </div>`;

  document.getElementById('product-detail-content').innerHTML = html;
  showPage('product');
}

function pdQtyChange(delta) {
  const el  = document.getElementById('pd-qty');
  const tot = document.getElementById('pd-total-price');
  if (!el || !currentDetail) return;
  let qty = parseInt(el.textContent) + delta;
  if (qty < 1) qty = 1;
  el.textContent = qty;
  tot.textContent = '₹' + (currentDetail.price * qty).toLocaleString('en-IN');
}

function pdAddToCart() {
  const qty = parseInt(document.getElementById('pd-qty')?.textContent || 1);
  if (!currentDetail) return;
  const existing = cart.find(c => c.sku === currentDetail.sku);
  if (existing) existing.qty += qty;
  else cart.push({ sku: currentDetail.sku, qty });
  saveCart();
  updateCartUI();
  showToast(`${currentDetail.name.substring(0,30)}... added to cart 🛒`);
}

function buildDirectWALink(p) {
  const msg = encodeURIComponent(`Hello ${BUSINESS_NAME},%0A%0AI am interested in:%0A${p.name}%0ASKU: ${p.sku}%0APrice: ₹${p.price}%0A%0ACould you please provide more details?`);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
}

function switchTab(tab) {
  document.querySelectorAll('.pd-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.pd-tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab)?.classList.add('active');
  document.getElementById('content-' + tab)?.classList.add('active');
}

// ── Cart Operations ───────────────────────────
function addToCart(sku) {
  const existing = cart.find(c => c.sku === sku);
  if (existing) existing.qty++;
  else cart.push({ sku, qty: 1 });
  saveCart();
  updateCartUI();
  refreshGrids();
  showToast('Added to cart 🛒');
}

function changeQty(sku, delta) {
  const item = cart.find(c => c.sku === sku);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.sku !== sku);
  saveCart();
  updateCartUI();
  refreshGrids();
}

function removeFromCart(sku) {
  cart = cart.filter(c => c.sku !== sku);
  saveCart();
  updateCartUI();
  refreshGrids();
}

function clearCart() {
  if (!confirm('Clear all items from cart?')) return;
  cart = [];
  saveCart();
  updateCartUI();
  refreshGrids();
}

function saveCart() {
  localStorage.setItem('vns_cart', JSON.stringify(cart));
}

function refreshGrids() {
  renderFeatured();
  if (currentPage === 'shop') renderShop();
}

function cartTotal() {
  return cart.reduce((sum, item) => {
    const p = allProducts.find(x => x.sku === item.sku);
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
}

function updateCartUI() {
  const count = document.getElementById('cart-count');
  const total = cartTotal();
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  if (count) {
    count.textContent = totalItems;
    count.classList.toggle('visible', totalItems > 0);
  }

  const cartEmpty  = document.getElementById('cart-empty');
  const cartItems  = document.getElementById('cart-items');
  const cartFooter = document.getElementById('cart-footer');

  if (!cartItems) return;

  if (cart.length === 0) {
    cartEmpty && (cartEmpty.style.display = 'block');
    cartItems.innerHTML = '';
    cartFooter && (cartFooter.style.display = 'none');
    return;
  }

  cartEmpty && (cartEmpty.style.display = 'none');
  cartFooter && (cartFooter.style.display = 'block');

  cartItems.innerHTML = cart.map(item => {
    const p = allProducts.find(x => x.sku === item.sku);
    if (!p) return '';
    const lineTotal = p.price * item.qty;
    return `<div class="cart-item" id="ci-${p.sku}">
      <img class="ci-img" src="${p.image}" alt="${p.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 60 60\'%3E%3Crect width=\'60\' height=\'60\' fill=\'%23f1f5f9\'/%3E%3C/svg%3E'"/>
      <div>
        <div class="ci-name">${p.name}</div>
        <div class="ci-price">₹${p.price.toLocaleString('en-IN')} × ${item.qty}</div>
        <div class="ci-qty">
          <button class="ci-qty-btn" onclick="changeQty('${p.sku}',-1)">−</button>
          <span class="ci-qty-num">${item.qty}</span>
          <button class="ci-qty-btn" onclick="changeQty('${p.sku}',1)">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="ci-total">₹${lineTotal.toLocaleString('en-IN')}</div>
        <button class="ci-remove" onclick="removeFromCart('${p.sku}')" title="Remove">🗑️</button>
      </div>
    </div>`;
  }).join('');

  const sub = document.getElementById('cart-subtotal');
  const tot = document.getElementById('cart-total');
  if (sub) sub.textContent = '₹' + total.toLocaleString('en-IN');
  if (tot) tot.textContent = '₹' + total.toLocaleString('en-IN');

  // UPI link
  if (isUpiPaymentMode) {
    const upiBtn = document.getElementById('upi-pay-btn');
    const upiAmt = document.getElementById('upi-amount');
    if (upiAmt) upiAmt.textContent = total.toLocaleString('en-IN');
    if (upiBtn) upiBtn.href = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(BUSINESS_NAME)}&am=${total}&cu=INR`;
  }
}

// ── WhatsApp Order ────────────────────────────
function placeWhatsAppOrder() {
  if (cart.length === 0) { showToast('Your cart is empty!'); return; }

  const address = document.getElementById('delivery-address')?.value.trim();
  if (!address) {
    showToast('Please enter your delivery address ⚠️');
    document.getElementById('delivery-address')?.focus();
    return;
  }

  const total   = cartTotal();
  const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  let lines = `Hello ${BUSINESS_NAME},%0A%0A`;
  lines += `I want to place an order:%0A`;
  lines += `━━━━━━━━━━━━━━━━━━━━━━%0A`;

  cart.forEach(item => {
    const p = allProducts.find(x => x.sku === item.sku);
    if (!p) return;
    const lineTotal = p.price * item.qty;
    lines += `%0A📦 ${encodeURIComponent(p.name)}%0A`;
    lines += `   SKU: ${p.sku} | Qty: ${item.qty} × ₹${p.price.toLocaleString('en-IN')} = ₹${lineTotal.toLocaleString('en-IN')}%0A`;
  });

  lines += `%0A━━━━━━━━━━━━━━━━━━━━━━%0A`;
  lines += `💰 Total: ₹${total.toLocaleString('en-IN')} (GST Incl.)%0A%0A`;
  lines += `📍 Delivery Address:%0A${encodeURIComponent(address)}%0A%0A`;
  lines += `📅 Date: ${dateStr}%0A%0A`;
  lines += `Please confirm my order and share payment details. I will make UPI payment after confirmation.%0A%0AThank you!`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${lines}`, '_blank');
}

// ── Toast ─────────────────────────────────────
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}
