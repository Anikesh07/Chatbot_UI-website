// ------- API URLs: DummyJSON + FakeStore -------
const API_URLS = [
  'https://dummyjson.com/products?limit=100',
  'https://fakestoreapi.com/products'
];

// ------- Grabbing key DOM elements -------
const productGrid = document.getElementById('productGrid');
const categoryFilter = document.getElementById('categoryFilter');
const priceFilter = document.getElementById('priceFilter');
const bestSellers = document.getElementById('bestSellers');
let products = []; // Will hold all loaded products

// ------- Fetch both APIs and normalize ------
async function fetchAndDisplayProducts() {
  // Fetch both APIs at the same time
  const [dummyRes, fakeRes] = await Promise.all([
    fetch(API_URLS[0]).then(res => res.json()),
    fetch(API_URLS[1]).then(res => res.json())
  ]);
  // Normalize DummyJSON
  const dummyProducts = dummyRes.products.map(p => ({
    id: p.id,
    title: p.title,
    price: p.price,
    thumbnail: p.thumbnail,
    description: p.description,
    category: p.category,
    rating: p.rating || 0,
    source: 'DummyJSON'
  }));
  // Normalize FakeStore
  const fakeProducts = fakeRes.map(p => ({
    id: `fs_${p.id}`,
    title: p.title,
    price: p.price,
    thumbnail: p.image,
    description: p.description,
    category: p.category,
    rating: p.rating?.rate || 0,
    source: 'FakeStore'
  }));

  // Merge products from both APIs
  products = [...dummyProducts, ...fakeProducts];

  fillCategoryFilter(products);
  renderProducts(products);
  renderBestSellers(products);
}

// ------- Fill category filter list -------
function fillCategoryFilter(products) {
  categoryFilter.innerHTML = '<option value="">All Categories</option>';
  const cats = Array.from(new Set(products.map(p => p.category))).sort();
  cats.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    categoryFilter.appendChild(opt);
  });
}

// ------- Render ALL products -------
function renderProducts(list) {
  productGrid.innerHTML = '';
  if (!list.length) {
    productGrid.innerHTML = '<p>No products found.</p>';
    return;
  }
  list.forEach(product => {
    productGrid.innerHTML += `
      <div class="product-card">
        <img src="${product.thumbnail}" alt="${product.title}" />
        <h2>${product.title}</h2>
        <span class="price">€${product.price}</span>
        <div class="desc">${product.description}</div>
        <div class="card-actions">
          <button class="cart-btn" onclick='addToCart("${product.id}")'>Add to Cart</button>
          <button class="buy-btn" onclick='buyNow("${product.id}")'>Buy</button>
        </div>
      </div>
    `;
  });
}

// ------- Render sidebar "Best Sellers" -------
function renderBestSellers(products) {
  const sorted = [...products].sort((a,b) => b.rating - a.rating).slice(0, 5);
  bestSellers.innerHTML = sorted.map(prod => `
    <div>
      <img src="${prod.thumbnail}" alt="${prod.title}" width="36" height="36" style="border-radius:7px;"/>
      <span>${prod.title}</span>
      <span>€${prod.price}</span>
    </div>
  `).join('');
}

// ------- Filtering logic -------
function filterProducts() {
  let filtered = [...products];
  const cat = categoryFilter.value;
  const price = priceFilter.value;
  if (cat) filtered = filtered.filter(p => p.category === cat);
  if (price) {
    const [min, max] = price.split('-').map(Number);
    filtered = filtered.filter(p => p.price >= min && (!max || p.price <= max));
  }
  renderProducts(filtered);
}

// ------- Cart/Buy Handlers (Placeholder) -------
function addToCart(id) {
  alert('Added to cart: ' + id);
}
function buyNow(id) {
  alert('Buying: ' + id);
}

// ------- Event Listeners -------
categoryFilter.addEventListener('change', filterProducts);
priceFilter.addEventListener('change', filterProducts);

// ------- Start! -------
fetchAndDisplayProducts();


// Toggle chatbot window open/close
function toggleChatbot() {
  const win = document.getElementById('chatbotWindow');
  win.style.display = (win.style.display === 'flex') ? 'none' : 'flex';
  if(win.style.display === 'flex') {
    setTimeout(() => document.getElementById("chatbotInput").focus(), 150);
  }
}

// Simple bot logic for demo
function chatbotHandleInput(e) {
  if(e.key === 'Enter') {
    const input = e.target.value.trim();
    if(!input) return;
    chatbotAppendMsg(input, 'user');
    // Replace with API call if needed
    setTimeout(() => {
      chatbotAppendMsg('Sorry, I am just a demo bot! Your message was: ' + input, 'bot');
    }, 400);
    e.target.value = '';
  }
}

// Add message to chat
function chatbotAppendMsg(msg, who) {
  const chat = document.getElementById('chatbotMessages');
  const div = document.createElement('div');
  div.style.margin = '7px 0';
  div.style.maxWidth = '85%';
  div.style.padding = '8px 12px';
  div.style.borderRadius = '15px';
  div.style.background = who === 'bot' ? '#eaf2fc' : '#d4ecf9';
  div.style.alignSelf = who === 'bot' ? 'flex-start' : 'flex-end';
  div.textContent = msg;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}
