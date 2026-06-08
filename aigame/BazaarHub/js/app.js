/**
 * BazaarHub - Main Application Logic
 */

// Track navigation history
let navigationHistory = [];

/**
 * Go back to previous page
 */
function goBack() {
  if (navigationHistory.length > 1) {
    navigationHistory.pop(); // Remove current page
    const previousPage = navigationHistory.pop(); // Get previous page
    if (previousPage) {
      navigationHistory.push(previousPage); // Push it back for tracking
      if (previousPage.page === 'home') {
        goHome();
      } else if (previousPage.page === 'detail') {
        showDetailPage(previousPage.id);
      } else if (previousPage.page === 'category') {
        showCategoryPage(previousPage.cat, previousPage.sub);
      } else if (previousPage.page === 'city') {
        showCityPage(previousPage.city, previousPage.cat);
      } else if (previousPage.page === 'search') {
        showSearchPage(previousPage.query);
      } else if (previousPage.page === 'listings') {
        showListingsPage(previousPage.opts);
      } else if (previousPage.page === 'profile') {
        showProfilePage();
      }
    } else {
      goHome();
    }
  } else {
    goHome();
  }
}

/**
 * Update back button visibility
 */
function updateBackButton() {
  const backBtn = document.getElementById('backBtn');
  const currentPage = document.querySelector('.page.active');
  const currentPageId = currentPage ? currentPage.id.replace('page-', '') : 'home';

  if (currentPageId === 'home') {
    backBtn.style.display = 'none';
  } else {
    backBtn.style.display = 'flex';
  }
}

/**
 * Add page to navigation history
 */
function addToHistory(pageInfo) {
  navigationHistory.push(pageInfo);
}

// ══════════════════════════════════════════════
//   ROUTING / PAGES
// ══════════════════════════════════════════════

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  scrollToTop();
  updateBackButton();
}

function goHome() {
  showPage('home');
  navigationHistory = [{ page: 'home' }];
  renderHome();
}

function showListingsPage(opts = {}) {
  showPage('listings');
  addToHistory({ page: 'listings', opts });
  renderListingsPage(opts);
}

function showCategoryPage(cat, sub = null) {
  showPage('category');
  addToHistory({ page: 'category', cat, sub });
  renderCategoryPage(cat, sub);
}

function showCityPage(city, cat = null) {
  showPage('city');
  addToHistory({ page: 'city', city, cat });
  renderCityPage(city, cat);
}

function showDetailPage(listingId) {
  showPage('detail');
  addToHistory({ page: 'detail', id: listingId });
  renderDetailPage(listingId);
}

function showProfilePage() {
  showPage('profile');
  addToHistory({ page: 'profile' });
  renderProfilePage();
}

function showSearchPage(query) {
  showPage('search');
  addToHistory({ page: 'search', query });
  renderSearchPage(query);
}

// ══════════════════════════════════════════════
//   RENDER HOME PAGE
// ══════════════════════════════════════════════

function renderHome() {
  renderHomeCats();
  renderHomeCities();
  renderHomeListings();
}

function renderHomeCats() {
  const grid = document.getElementById('homeCatGrid');
  grid.innerHTML = Object.entries(CATEGORIES)
    .map(([name, data]) => {
      const count = DB.listings.filter(l => l.category === name).length;
      return `<div class="cat-card" onclick="showCategoryPage('${name}')">
        <span class="cat-icon">${data.icon}</span>
        <span class="cat-name">${name}</span>
        <span class="cat-count">${count} listing${count !== 1 ? 's' : ''}</span>
      </div>`;
    })
    .join('');
}

function renderHomeCities() {
  const chips = document.getElementById('homeCityChips');
  const cityCounts = {};
  DB.listings.forEach(l => {
    cityCounts[l.city] = (cityCounts[l.city] || 0) + 1;
  });
  const topCities = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
  chips.innerHTML = topCities
    .map(([city, count]) => `<div class="city-chip" onclick="showCityPage('${city}')">
      📍 ${city} <span class="count-badge">${count}</span>
    </div>`)
    .join('');
}

function renderHomeListings() {
  const grid = document.getElementById('homeListingsGrid');
  const listings = [...DB.listings]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 8);
  grid.innerHTML = listings.length
    ? listings.map(renderListingCard).join('')
    : emptyState('No listings yet. Be the first to post!');
}

function renderListingCard(l) {
  const priceText =
    l.priceType === 'free'
      ? 'FREE'
      : formatCurrency(l.price);
  const priceExtra =
    l.priceType === 'negotiable' ? ' <small style="font-size:0.7rem;font-weight:400;color:var(--text-muted)">Nego.</small>' : '';

  return `<div class="listing-card" onclick="showDetailPage('${l.id}')">
    <div class="card-img">
      <span class="card-badge ${l.type}">${l.type}</span>
      ${l.icon || '📦'}
    </div>
    <div class="card-body">
      <div class="card-price">${priceText}${priceExtra}</div>
      <div class="card-title">${escHtml(l.title)}</div>
      <div class="card-meta">
        <span>📍 ${l.city}</span>
        <span>🏷️ ${l.category}</span>
      </div>
    </div>
  </div>`;
}

// ══════════════════════════════════════════════
//   RENDER LISTINGS PAGE
// ══════════════════════════════════════════════

function renderListingsPage(opts = {}) {
  const { cat = '', city = '', type = '', sort = 'newest' } = opts;
  document.getElementById('filterCat').value = cat;
  document.getElementById('filterCity').value = city;
  document.getElementById('filterType').value = type;
  document.getElementById('filterSort').value = sort;

  populateFilterSelects();
  applyFilters();

  let title = 'All Listings';
  let sub = 'Browse all products and services';
  if (cat && city) {
    title = `${cat} in ${city}`;
    sub = `Showing ${cat} listings in ${city}`;
  } else if (cat) {
    title = cat;
    sub = `Browse ${cat} listings`;
  } else if (city) {
    title = `Listings in ${city}`;
    sub = `All listings available in ${city}`;
  }
  document.getElementById('listingsPageTitle').textContent = title;
  document.getElementById('listingsPageSub').textContent = sub;
}

function populateFilterSelects() {
  const catSel = document.getElementById('filterCat');
  const citySel = document.getElementById('filterCity');
  const postCatSel = document.getElementById('postCategory');
  const countrySel = document.getElementById('postCountry');

  if (catSel.options.length <= 1) {
    Object.keys(CATEGORIES).forEach(c => {
      catSel.add(new Option(c, c));
    });
  }

  if (citySel.options.length <= 1) {
    const cities = new Set(DB.listings.map(l => l.city));
    [...cities].sort().forEach(c => {
      citySel.add(new Option(c, c));
    });
  }

  if (postCatSel.options.length <= 1) {
    Object.keys(CATEGORIES).forEach(c => {
      postCatSel.add(new Option(c, c));
    });
  }

  if (countrySel.options.length <= 1) {
    Object.keys(LOCATION_DATA).forEach(c => {
      countrySel.add(new Option(c, c));
    });
  }
}

function applyFilters() {
  const cat = document.getElementById('filterCat').value;
  const city = document.getElementById('filterCity').value;
  const type = document.getElementById('filterType').value;
  const sort = document.getElementById('filterSort').value;

  let filtered = [...DB.listings];
  if (cat) filtered = filtered.filter(l => l.category === cat);
  if (city) filtered = filtered.filter(l => l.city === city);
  if (type) filtered = filtered.filter(l => l.type === type);

  if (sort === 'newest') filtered.sort((a, b) => b.createdAt - a.createdAt);
  else if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);

  const grid = document.getElementById('listingsPageGrid');
  grid.innerHTML = filtered.length
    ? filtered.map(renderListingCard).join('')
    : emptyState('No listings found with these filters.');

  // Active filter tags
  const tags = [];
  if (cat) tags.push(`${cat} <button onclick="clearFilter('cat')">×</button>`);
  if (city) tags.push(`📍 ${city} <button onclick="clearFilter('city')">×</button>`);
  if (type) tags.push(type.charAt(0).toUpperCase() + type.slice(1) + ` <button onclick="clearFilter('type')">×</button>`);
  document.getElementById('activeFiltersDisplay').innerHTML = tags
    .map(t => `<div class="filter-tag">${t}</div>`)
    .join('');
}

function clearFilter(which) {
  const map = { cat: 'filterCat', city: 'filterCity', type: 'filterType' };
  document.getElementById(map[which]).value = '';
  applyFilters();
}

// ══════════════════════════════════════════════
//   RENDER CATEGORY PAGE
// ══════════════════════════════════════════════

function renderCategoryPage(cat, sub = null) {
  const data = CATEGORIES[cat];
  document.getElementById('catPageTitle').textContent = cat;
  document.getElementById('catPageH1').textContent = `${data.icon} ${cat}`;

  let filtered = DB.listings.filter(l => l.category === cat);
  let subText = `${filtered.length} listings in ${cat}`;

  // Subcategory chips
  const subSec = document.getElementById('subCatSection');
  const subChips = document.getElementById('subCatChips');
  if (data.subs && data.subs.length) {
    subSec.style.display = '';
    const allChip = `<div class="city-chip ${!sub ? 'active' : ''}" onclick="showCategoryPage('${cat}')">All</div>`;
    const chips = data.subs
      .map(s => {
        const cnt = DB.listings.filter(l => l.category === cat && l.subcategory === s)
          .length;
        return `<div class="city-chip ${sub === s ? 'active' : ''}" onclick="showCategoryPage('${cat}','${s}')">
          ${s} ${cnt ? `<span class="count-badge">${cnt}</span>` : ''}
        </div>`;
      })
      .join('');
    subChips.innerHTML = allChip + chips;
  } else {
    subSec.style.display = 'none';
  }

  if (sub) {
    filtered = filtered.filter(l => l.subcategory === sub);
    subText = `${filtered.length} listings in ${cat} › ${sub}`;
  }

  document.getElementById('catPageSub').textContent = subText;
  const grid = document.getElementById('catListingsGrid');
  grid.innerHTML = filtered.length
    ? filtered.map(renderListingCard).join('')
    : emptyState(`No ${cat}${sub ? ' › ' + sub : ''} listings yet.`);
}

// ══════════════════════════════════════════════
//   RENDER CITY PAGE
// ══════════════════════════════════════════════

function renderCityPage(city, cat = null) {
  document.getElementById('cityPageTitle').textContent = city;
  document.getElementById('cityPageH1').textContent = `📍 ${city}`;

  let filtered = DB.listings.filter(l => l.city === city);
  const total = filtered.length;
  document.getElementById('cityPageSub').textContent = `${total} listings available in ${city}`;

  // Category filter chips for this city
  const catsInCity = [...new Set(filtered.map(l => l.category))];
  const cityFilterEl = document.getElementById('cityFilterCats');
  const allChip = `<div class="city-chip ${!cat ? 'active' : ''}" onclick="showCityPage('${city}')">
    All <span class="count-badge">${total}</span>
  </div>`;
  const catChips = catsInCity
    .map(c => {
      const cnt = filtered.filter(l => l.category === c).length;
      const icon = CATEGORIES[c]?.icon || '📦';
      return `<div class="city-chip ${cat === c ? 'active' : ''}" onclick="showCityPage('${city}','${c}')">
        ${icon} ${c} <span class="count-badge">${cnt}</span>
      </div>`;
    })
    .join('');
  cityFilterEl.innerHTML = allChip + catChips;

  if (cat) filtered = filtered.filter(l => l.category === cat);

  const grid = document.getElementById('cityListingsGrid');
  grid.innerHTML = filtered.length
    ? filtered.map(renderListingCard).join('')
    : emptyState(`No listings found in ${city}${cat ? ' › ' + cat : ''}.`);
}

// ══════════════════════════════════════════════
//   RENDER DETAIL PAGE
// ══════════════════════════════════════════════

function renderDetailPage(id) {
  const l = DB.listings.find(x => x.id === id);
  if (!l) {
    document.getElementById('detailLayout').innerHTML = emptyState('Listing not found.');
    return;
  }

  // Increment views
  DB.listings = DB.listings.map(x =>
    x.id === id ? { ...x, views: (x.views || 0) + 1 } : x
  );

  const priceText = l.priceType === 'free' ? 'FREE' : formatCurrency(l.price);
  const priceExtra = l.priceType === 'negotiable' ? ' <small style="font-size:1rem;font-weight:400;color:var(--text-muted)">· Negotiable</small>' : '';

  // Breadcrumb
  document.getElementById('detailBreadcrumb').innerHTML = `
    <span onclick="goHome()">Home</span><span class="sep">›</span>
    <span onclick="showCategoryPage('${l.category}')">${l.category}</span><span class="sep">›</span>
    <span onclick="showCityPage('${l.city}')">${l.city}</span><span class="sep">›</span>
    <span class="current">${escHtml(l.title)}</span>`;

  document.getElementById('detailLayout').innerHTML = `
    <div>
      <div class="detail-img">${l.icon || '📦'}</div>
      <h1 class="detail-title">${escHtml(l.title)}</h1>
      <div class="detail-price">${priceText}${priceExtra}</div>
      <div class="tag-list">
        <span class="tag">${l.type === 'product' ? '📦 Product' : '🛠️ Service'}</span>
        <span class="tag">${l.category}</span>
        ${l.subcategory ? `<span class="tag">${l.subcategory}</span>` : ''}
      </div>
      <div class="detail-info" style="margin-top:1.25rem;">
        <div class="detail-info-row">
          <span class="detail-info-label">📍 Location</span>
          <span class="detail-info-value">${l.area ? l.area + ', ' : ''}${l.city}, ${l.state}</span>
        </div>
        <div class="detail-info-row">
          <span class="detail-info-label">🗺️ Country</span>
          <span class="detail-info-value">${l.country}</span>
        </div>
        <div class="detail-info-row">
          <span class="detail-info-label">🏷️ Category</span>
          <span class="detail-info-value">${l.category}${l.subcategory ? ' › ' + l.subcategory : ''}</span>
        </div>
        <div class="detail-info-row">
          <span class="detail-info-label">👁️ Views</span>
          <span class="detail-info-value">${l.views || 0} views</span>
        </div>
        <div class="detail-info-row">
          <span class="detail-info-label">🕒 Posted</span>
          <span class="detail-info-value">${timeAgo(l.createdAt)}</span>
        </div>
      </div>
      <div class="detail-desc">
        <h3 style="margin-bottom:0.75rem;font-size:1rem;">Description</h3>
        ${escHtml(l.desc).replace(/\n/g, '<br>')}
      </div>
    </div>
    <div>
      <div class="seller-card">
        <h3>Seller Details</h3>
        <div class="seller-info">
          <div class="avatar" style="width:48px;height:48px;font-size:1.2rem;">${l.sellerName[0].toUpperCase()}</div>
          <div>
            <div class="seller-name">${escHtml(l.sellerName)}</div>
            <div class="seller-joined">Member on BazaarHub</div>
          </div>
        </div>
        <button class="btn btn-primary btn-lg" style="width:100%;margin-bottom:0.75rem;" onclick="contactSeller('${l.sellerPhone}')">
          📞 Call ${l.sellerPhone}
        </button>
        <button class="btn btn-outline btn-lg" style="width:100%;" onclick="chatSeller('${escHtml(l.title)}')">
          💬 Chat with Seller
        </button>
        <div style="margin-top:1.25rem;padding-top:1.25rem;border-top:1px solid var(--border);">
          <div class="detail-info-row" style="padding:0.4rem 0;">
            <span class="detail-info-label">📍 Located in</span>
            <span class="detail-info-value" style="cursor:pointer;color:var(--primary);" onclick="showCityPage('${l.city}')">${l.city}</span>
          </div>
        </div>
      </div>
    </div>`;
}

// ══════════════════════════════════════════════
//   RENDER PROFILE PAGE
// ══════════════════════════════════════════════

function renderProfilePage() {
  const user = DB.currentUser;
  if (!user) {
    showPage('home');
    openAuthModal('login');
    return;
  }
  document.getElementById('profileSub').textContent = `Welcome back, ${user.name}! 👋`;
  const myListings = DB.listings.filter(l => l.sellerId === user.id);
  const container = document.getElementById('myListingsContainer');

  if (!myListings.length) {
    container.innerHTML = `<div class="empty-state">
      <div class="empty-icon">📋</div>
      <div class="empty-title">No listings yet</div>
      <p>Post your first listing to start selling!</p>
      <button class="btn btn-primary" style="margin-top:1rem;" onclick="openPostModal()">Post Now</button>
    </div>`;
    return;
  }

  container.innerHTML = myListings
    .map(
      l => `
    <div class="my-listing-row">
      <div class="my-listing-icon">${l.icon || '📦'}</div>
      <div class="my-listing-info">
        <div class="my-listing-title">${escHtml(l.title)}</div>
        <div class="my-listing-meta">₹${Number(l.price).toLocaleString('en-IN')} · ${l.city} · ${l.category} · ${timeAgo(l.createdAt)}</div>
      </div>
      <span class="badge badge-active">Active</span>
      <div style="display:flex;gap:0.5rem;margin-left:0.5rem;">
        <button class="btn btn-ghost btn-sm" onclick="showDetailPage('${l.id}')">View</button>
        <button class="btn btn-sm" style="background:#fef2f2;color:#c53030;border:1px solid #fed7d7;" onclick="deleteListing('${l.id}')">Delete</button>
      </div>
    </div>`
    )
    .join('');
}

// ══════════════════════════════════════════════
//   RENDER SEARCH PAGE
// ══════════════════════════════════════════════

function renderSearchPage(query) {
  const q = query.toLowerCase();
  const results = DB.listings.filter(
    l =>
      l.title.toLowerCase().includes(q) ||
      l.desc.toLowerCase().includes(q) ||
      l.category.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q)
  );

  document.getElementById('searchPageTitle').textContent = `Results for "${query}"`;
  document.getElementById('searchPageSub').textContent = `${results.length} listing${results.length !== 1 ? 's' : ''} found`;
  const grid = document.getElementById('searchResultsGrid');
  grid.innerHTML = results.length
    ? results.map(renderListingCard).join('')
    : emptyState(`No results for "${query}". Try different keywords.`);
}

// ══════════════════════════════════════════════
//   AUTHENTICATION
// ══════════════════════════════════════════════

function openAuthModal(tab = 'login') {
  document.getElementById('authModal').classList.add('open');
  switchAuthTab(tab);
}

function switchAuthTab(tab) {
  document.getElementById('loginForm').style.display = tab === 'login' ? '' : 'none';
  document.getElementById('registerForm').style.display = tab === 'register' ? '' : 'none';
  document.getElementById('loginTab').classList.toggle('active', tab === 'login');
  document.getElementById('registerTab').classList.toggle('active', tab === 'register');
  document.getElementById('loginAlert').innerHTML = '';
  document.getElementById('registerAlert').innerHTML = '';
}

function doLogin() {
  const identifier = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;
  const alertEl = document.getElementById('loginAlert');

  if (!identifier || !pass) {
    alertEl.innerHTML = alertHtml('error', 'Please fill all fields.');
    return;
  }

  const normalizedIdentifier = identifier.toLowerCase();
  const user = DB.users.find(u => {
    const email = (u.email || '').toLowerCase();
    const userId = (u.id || '').toLowerCase();
    return (email === normalizedIdentifier || userId === normalizedIdentifier) && u.password === pass;
  });
  if (!user) {
    alertEl.innerHTML = alertHtml('error', 'Invalid email, user ID, or password.');
    return;
  }

  DB.currentUser = user;
  closeModal('authModal');
  updateNavbar();
  showToast(`Welcome back, ${user.name}! 🎉`);
}

function doRegister() {
  const name = document.getElementById('regName').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const city = document.getElementById('regCity').value.trim();
  const state = document.getElementById('regState').value.trim();
  const alertEl = document.getElementById('registerAlert');

  if (!name || !phone || !email || !password || !city || !state) {
    alertEl.innerHTML = alertHtml('error', 'Please fill all required fields.');
    return;
  }

  if (password.length < 6) {
    alertEl.innerHTML = alertHtml('error', 'Password must be at least 6 characters.');
    return;
  }

  if (DB.users.find(u => u.email === email)) {
    alertEl.innerHTML = alertHtml('error', 'Email already registered.');
    return;
  }

  const user = {
    id: 'u_' + Date.now(),
    name,
    phone,
    email,
    password,
    city,
    state,
    country: 'India',
    joined: new Date().toISOString().split('T')[0]
  };

  DB.users = [...DB.users, user];
  DB.currentUser = user;
  closeModal('authModal');
  updateNavbar();
  showToast(`Welcome to BazaarHub, ${name}! Your user ID is ${user.id}.`);
}

function logout() {
  DB.currentUser = null;
  updateNavbar();
  goHome();
  showToast('Logged out successfully.');
}

function updateNavbar() {
  const user = DB.currentUser;
  const nav = document.getElementById('navActions');
  if (user) {
    nav.innerHTML = `
      <button class="btn btn-primary" onclick="openPostModal()">+ Sell</button>
      <div class="nav-user" onclick="showProfilePage()">
        <div class="avatar">${user.name[0].toUpperCase()}</div>
        <span style="font-weight:700;font-size:0.9rem;">${user.name.split(' ')[0]}</span>
      </div>`;
  } else {
    nav.innerHTML = `
      <button class="btn btn-outline" onclick="openAuthModal('login')">Login</button>
      <button class="btn btn-primary" onclick="openAuthModal('register')">Register</button>`;
  }
}

// ══════════════════════════════════════════════
//   POST LISTING
// ══════════════════════════════════════════════

function openPostModal() {
  if (!DB.currentUser) {
    openAuthModal('login');
    return;
  }
  populateFilterSelects();
  document.getElementById('postModal').classList.add('open');
  document.getElementById('postAlert').innerHTML = '';
}

function loadSubcategories() {
  const cat = document.getElementById('postCategory').value;
  const sub = document.getElementById('postSubcategory');
  sub.innerHTML = '<option value="">Select Subcategory</option>';
  if (cat && CATEGORIES[cat]) {
    CATEGORIES[cat].subs.forEach(s => {
      sub.add(new Option(s, s));
    });
  }
}

function loadStates() {
  const country = document.getElementById('postCountry').value;
  const stateSel = document.getElementById('postState');
  const citySel = document.getElementById('postCity');
  stateSel.innerHTML = '<option value="">Select State</option>';
  citySel.innerHTML = '<option value="">Select City</option>';
  if (country && LOCATION_DATA[country]) {
    Object.keys(LOCATION_DATA[country]).forEach(s => {
      stateSel.add(new Option(s, s));
    });
  }
}

function loadCities() {
  const country = document.getElementById('postCountry').value;
  const state = document.getElementById('postState').value;
  const citySel = document.getElementById('postCity');
  citySel.innerHTML = '<option value="">Select City</option>';
  if (country && state && LOCATION_DATA[country]?.[state]) {
    LOCATION_DATA[country][state].forEach(c => {
      citySel.add(new Option(c, c));
    });
  }
}

function doPostListing() {
  const user = DB.currentUser;
  const type = document.querySelector('input[name="listingType"]:checked').value;
  const title = document.getElementById('postTitle').value.trim();
  const desc = document.getElementById('postDesc').value.trim();
  const category = document.getElementById('postCategory').value;
  const subcategory = document.getElementById('postSubcategory').value;
  const price = document.getElementById('postPrice').value;
  const priceType = document.getElementById('postPriceType').value;
  const country = document.getElementById('postCountry').value;
  const state = document.getElementById('postState').value;
  const city = document.getElementById('postCity').value;
  const area = document.getElementById('postArea').value.trim();
  const alertEl = document.getElementById('postAlert');

  if (!title || !desc || !category || !price || !country || !state || !city) {
    alertEl.innerHTML = alertHtml('error', 'Please fill all required fields.');
    return;
  }

  const catData = CATEGORIES[category];
  const icon = catData?.icon || '📦';

  const listing = {
    id: 'l_' + Date.now(),
    type,
    title,
    desc,
    category,
    subcategory,
    price: Number(price),
    priceType,
    country,
    state,
    city,
    area,
    icon,
    sellerId: user.id,
    sellerName: user.name,
    sellerPhone: user.phone,
    createdAt: Date.now(),
    views: 0
  };

  DB.listings = [listing, ...DB.listings];

  // Reset form
  ['postTitle', 'postDesc', 'postArea', 'postPrice'].forEach(id => {
    document.getElementById(id).value = '';
  });
  ['postCategory', 'postSubcategory', 'postCountry', 'postState', 'postCity'].forEach(id => {
    document.getElementById(id).selectedIndex = 0;
  });

  closeModal('postModal');
  showToast('🎉 Listing posted successfully!');
  renderHome();
  showDetailPage(listing.id);
}

function deleteListing(id) {
  if (!confirm('Delete this listing?')) return;
  DB.listings = DB.listings.filter(l => l.id !== id);
  renderProfilePage();
  showToast('Listing deleted.');
}

// ══════════════════════════════════════════════
//   SEARCH FUNCTIONALITY
// ══════════════════════════════════════════════

function doHeroSearch() {
  const q = document.getElementById('heroSearch').value.trim();
  if (!q) return;
  showSearchPage(q);
}

function handleGlobalSearch() {
  const q = document.getElementById('globalSearch').value.trim();
  if (q.length >= 2) showSearchPage(q);
}

function filterByCategory(cat) {
  showCategoryPage(cat);
}

function showAllCategories() {
  showListingsPage();
}

// ══════════════════════════════════════════════
//   CONTACT & CHAT
// ══════════════════════════════════════════════

function contactSeller(phone) {
  showToast(`📞 Seller's number: ${phone}`);
}

function chatSeller(title) {
  showToast(`💬 Chat feature coming soon! Call the seller to inquire about "${title}"`);
}

// ══════════════════════════════════════════════
//   FAB (Floating Action Button)
// ══════════════════════════════════════════════

function fabClick() {
  if (DB.currentUser) openPostModal();
  else openAuthModal('register');
}

// ══════════════════════════════════════════════
//   EVENT LISTENERS & INITIALIZATION
// ══════════════════════════════════════════════

function initEventListeners() {
  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });

  // Keyboard shortcut: ESC closes modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    }
  });

  // Global search on Enter
  document.getElementById('globalSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = e.target.value.trim();
      if (q) showSearchPage(q);
    }
  });

  // Hero search on Enter
  document.getElementById('heroSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') doHeroSearch();
  });
}

// ══════════════════════════════════════════════
//   APPLICATION INITIALIZATION
// ══════════════════════════════════════════════

function init() {
  seedDemoData();
  updateNavbar();
  navigationHistory = [{ page: 'home' }];
  renderHome();
  populateFilterSelects();
  initEventListeners();
  updateBackButton();
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);

// Fallback: Initialize immediately if DOM is already loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
