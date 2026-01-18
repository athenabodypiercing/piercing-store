// Utilidades
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem('cart') || '[]')
};

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(state.cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badge = $('#cart-badge');
  if (!badge) return;
  const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
  badge.textContent = totalQty;
}

// Header/Footer
async function loadLayout() {
  const header = `
    <div class="container nav">
      <a class="logo" href="index.html">
        <img src="assets/img/logo-athena.png" alt="Athena Piercing">
      </a>
      <nav>
        <a href="products.html">Catálogo</a>
        <a href="about.html">Sobre</a>
        <a href="blog.html">Blog</a>
        <a href="contact.html">Contato</a>
        <a href="https://www.instagram.com/athena_piercing/" target="_blank" rel="noopener">Instagram</a>
      </nav>
      <a class="cart-link" href="cart.html">Carrinho <span id="cart-badge">0</span></a>
    </div>`;
  const footer = `
    <div class="container footer">
      <div>
        <strong>Contato</strong>
        <p>WhatsApp: <a href="https://wa.me/5516993981094" target="_blank" rel="noopener">16 99398-1094</a></p>
        <p>Instagram: <a href="https://www.instagram.com/athena_piercing/" target="_blank" rel="noopener">@athena_piercing</a></p>
      </div>
      <div>
        <strong>Segurança</strong>
        <p>Materiais certificados (aço 316L, titânio, ouro). Site com SSL.</p>
      </div>
      <div>
        <strong>Athena Piercing</strong>
        <p>Estilo, cuidado e qualidade para o seu corpo.</p>
      </div>
    </div>`;
  $('#site-header').innerHTML = header;
  $('#site-footer').innerHTML = footer;
  updateCartBadge();
}

// Carregar produtos
async function loadProducts() {
  const res = await fetch('assets/data/products.json');
  state.products = await res.json();
}

// Render home destaques
function renderHighlights() {
  const grid = $('#highlight-grid');
  if (!grid) return;
  const items = state.products.filter(p => p.highlight);
  grid.innerHTML = items.map(p => `
    <article class="product-card">
      <img src="${p.images[0]}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="price">R$ ${p.price.toFixed(2)}</p>
      <a class="btn" href="product.html?id=${p.id}">Ver detalhes</a>
    </article>
  `).join('');
}

// Render catálogo com filtros
function renderCatalog() {
  const grid = $('#product-grid');
  if (!grid) return;

  const url = new URL(window.location.href);
  const catParam = url.searchParams.get('cat') || '';

  const typeSel = $('#filter-type');
  const matSel = $('#filter-material');
  const priceRange = $('#filter-price');
  const priceValue = $('#price-value');

  function applyFilters() {
    const type = typeSel?.value || catParam;
    const material = matSel?.value || '';
    const maxPrice = Number(priceRange?.value || 1000);
    if (priceValue) priceValue.textContent = `Até R$ ${maxPrice}`;

    const filtered = state.products.filter(p =>
      (!type || p.type === type) &&
      (!material || p.material === material) &&
      p.price <= maxPrice
    );

    grid.innerHTML = filtered.map(p => `
      <article class="product-card">
        <img src="${p.images[0]}" alt="${p.name}">
        <h3>${p.name}</h3>
        <p class="price">R$ ${p.price.toFixed(2)}</p>
        <div class="actions">
          <button class="btn" onclick="addToCart('${p.id}')">Adicionar</button>
          <a class="btn btn-outline" href="product.html?id=${p.id}">Detalhes</a>
        </div>
      </article>
    `).join('');
  }

  ['change', 'input'].forEach(evt => {
    typeSel?.addEventListener(evt, applyFilters);
    matSel?.addEventListener(evt, applyFilters);
    priceRange?.addEventListener(evt, applyFilters);
  });

  applyFilters();
}

// Render produto
function renderProduct() {
  const url = new URL(window.location.href);
  const id = url.searchParams.get('id');
  if (!id) return;

  const p = state.products.find(x => x.id === id);
  if (!p) return;

  $('#product-gallery').innerHTML = p.images.map(src => `
    <img src="${src}" alt="${p.name}">
  `).join('');

  $('#product-info').innerHTML = `
    <h1>${p.name}</h1>
    <p class="price">R$ ${p.price.toFixed(2)}</p>
    <p>${p.description}</p>
    <label>Quantidade
      <input id="qty" type="number" min="1" value="1">
    </label>
    <button class="btn btn-primary" onclick="addToCart('${p.id}', Number($('#qty').value))">Adicionar ao carrinho</button>
  `;
}

// Carrinho
function addToCart(id, qty = 1) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  const item = state.cart.find(i => i.id === id);
  if (item) item.qty += qty;
  else state.cart.push({ id, name: p.name, price: p.price, img: p.images[0], qty });
  saveCart();
  alert('Produto adicionado ao carrinho!');
}

function renderCart() {
  const table = $('#cart-table');
  if (!table) return;
  if (state.cart.length === 0) {
    table.innerHTML = '<p>Seu carrinho está vazio.</p>';
    $('#cart-total').textContent = 'R$ 0,00';
    return;
  }
  const rows = state.cart.map(i => `
    <tr>
      <td><img class="thumb" src="${i.img}" alt="${i.name}"></td>
      <td>${i.name}</td>
      <td>R$ ${i.price.toFixed(2)}</td>
      <td>
        <input type="number" min="1" value="${i.qty}" onchange="updateQty('${i.id}', this.value)">
      </td>
      <td><button class="btn btn-danger" onclick="removeItem('${i.id}')">Remover</button></td>
    </tr>
  `).join('');
  table.innerHTML = `
    <thead><tr><th></th><th>Produto</th><th>Preço</th><th>Qtd</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  `;
  const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  $('#cart-total').textContent = `R$ ${total.toFixed(2)}`;
}

function updateQty(id, qty) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Number(qty);
  saveCart();
  renderCart();
}

function removeItem(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
  renderCart();
}

// Checkout simulado
function setupCheckout() {
  const form = $('#checkout-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const pay = new FormData(form).get('pay');
    const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    let msg = '';
    if (pay === 'pix') msg = 'Gerando QR Code Pix (simulado)...';
    else if (pay === 'cartao') msg = 'Processando cartão (simulado)...';
    else msg = 'Emitindo boleto (simulado)...';
    $('#checkout-result').innerHTML = `
      <div class="alert success">
        <p>${msg}</p>
        <p><strong>Total:</strong> R$ ${total.toFixed(2)}</p>
      </div>`;
    // Limpa carrinho após simulação
    state.cart = [];
    saveCart();
  });
}

// Depoimentos simples
function renderTestimonials() {
  const el = $('#testimonial-carousel');
  if (!el) return;
  const items = [
    { name: 'Larissa', text: 'Chegou rápido e sem alergia. Amei!' },
    { name: 'Bruno', text: 'Titânio de qualidade, atendimento top.' },
    { name: 'Ana', text: 'Argola perfeita, brilho lindo.' }
  ];
  el.innerHTML = items.map(t => `
    <blockquote class="testimonial">
      “${t.text}” — <span>${t.name}</span>
    </blockquote>
  `).join('');
}

// Form de contato (simulado)
function setupContactForm() {
  const form = $('#contact-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    $('#contact-result').innerHTML = `
      <div class="alert success">
        <p>Mensagem enviada (simulada). Entraremos em contato em breve.</p>
        <p><strong>Nome:</strong> ${data.nome} | <strong>E-mail:</strong> ${data.email}</p>
      </div>`;
    form.reset();
  });
}

// Inicialização por página
document.addEventListener('DOMContentLoaded', async () => {
  await loadLayout();
  await loadProducts();
  renderHighlights();
  renderCatalog();
  renderProduct();
  renderCart();
  setupCheckout();
  renderTestimonials();
  setupContactForm();
});