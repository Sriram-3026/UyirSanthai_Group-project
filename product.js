// Products page: animals come from localStorage (vendors add them from add-animal.html).
(function () {
  'use strict';

  var SESSION_KEY = 'uyirsanthai_current_user';
  var BOOKINGS_KEY = 'uyirsanthai_bookings';
  var ANIMALS_KEY = 'uyirsanthai_animals';
  var SEED_KEY = 'uyirsanthai_seed_version';
  var SEED_VERSION = 1;               // bump this when you add more default animals below
  var ADVANCE_RATE = 0.2;
  var CATEGORY_ORDER = ['goat', 'cow', 'quail', 'chicken'];
  var PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#d5ddd7"/>' +
    '<text x="50%" y="50%" fill="#4d5f5a" font-family="sans-serif" font-size="20" text-anchor="middle">No photo</text></svg>');

  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
  var P = 'https://images.pexels.com/photos/';
  var IMG = {
    goat1: P + '144240/goat-lamb-little-grass-144240.jpeg', goat2: P + '28607451/pexels-photo-28607451.jpeg',
    goat3: P + '30206677/pexels-photo-30206677.jpeg', goat4: P + '28607430/pexels-photo-28607430.jpeg',
    cow1: P + '18302421/pexels-photo-18302421.jpeg', cow2: P + '39431606/pexels-photo-39431606.jpeg',
    cow3: P + '38001782/pexels-photo-38001782.jpeg', cow4: P + '11684963/pexels-photo-11684963.jpeg',
    quail1: P + '30752568/pexels-photo-30752568.jpeg', quail2: P + '30752566/pexels-photo-30752566.jpeg',
    hen1: P + '35221987/pexels-photo-35221987.jpeg', hen2: P + '28037701/pexels-photo-28037701.jpeg',
    hen3: P + '18474427/pexels-photo-18474427.jpeg', hen4: P + '19038587/pexels-photo-19038587.jpeg'
  };

  // ---------- Default animals (written to localStorage once) ----------
  function a(id, category, name, weight, location, price, unit, min, max, vendor, place, phone, about, image) {
    return {
      id: id, category: category, name: name, weight: weight, location: location, price: price, unit: unit,
      min: min, max: max, vendor: vendor, vendorPlace: place, phone: phone, about: about, image: image
    };
  }
  var SEED = [
    a('seed-goat-1', 'goat', 'Jamunapari Goat', '35–40 kg', 'Erode', 18000, 'per animal', 1, 5, 'Murugan', 'Perundurai, Erode', '+91 98430 12345', 'Healthy Jamunapari goat, fully vaccinated and raised on natural fodder.', IMG.goat1),
    a('seed-goat-2', 'goat', 'Boer Cross Goat', '30–35 kg', 'Salem', 15000, 'per animal', 1, 5, 'Selvam', 'Attur, Salem', '+91 97890 23456', 'Strong Boer cross goat, good weight gain, vaccinated and dewormed.', IMG.goat2),
    a('seed-goat-3', 'goat', 'Tellicherry Goat', '25–30 kg', 'Namakkal', 12000, 'per animal', 1, 5, 'Karthikeyan', 'Rasipuram, Namakkal', '+91 99941 34567', 'Active Tellicherry goat, good for breeding and meat.', IMG.goat3),
    a('seed-goat-4', 'goat', 'Kanni Goat', '28–32 kg', 'Madurai', 14000, 'per animal', 1, 5, 'Pandiyan', 'Melur, Madurai', '+91 98421 45678', 'Native Kanni goat, hardy and disease resistant, easy to raise.', IMG.goat4),
    a('seed-goat-5', 'goat', 'Sirohi Goat', '32–38 kg', 'Tiruppur', 16000, 'per animal', 1, 5, 'Rajendran', 'Dharapuram, Tiruppur', '+91 98940 11223', 'Sirohi goat with fast growth, dewormed and healthy.', IMG.goat2),
    a('seed-goat-6', 'goat', 'Osmanabadi Goat', '30–34 kg', 'Dindigul', 13500, 'per animal', 1, 5, 'Sakthivel', 'Palani, Dindigul', '+91 97150 22334', 'Osmanabadi goat, good for meat, raised on open grazing.', IMG.goat1),

    a('seed-cow-1', 'cow', 'Indian Cow', '250–300 kg', 'Erode', 45000, 'per animal', 1, 2, 'Ramasamy', 'Bhavani, Erode', '+91 98652 56789', 'Healthy Indian cow, gentle nature, gives good milk daily.', IMG.cow1),
    a('seed-cow-2', 'cow', 'Farm Cow', '220–260 kg', 'Salem', 38000, 'per animal', 1, 2, 'Thangavel', 'Omalur, Salem', '+91 97876 67890', 'Well-fed farm cow, vaccinated, with a clean health record.', IMG.cow2),
    a('seed-cow-3', 'cow', 'Gir Cow', '300–350 kg', 'Coimbatore', 55000, 'per animal', 1, 2, 'Subramani', 'Pollachi, Coimbatore', '+91 99522 78901', 'Pure Gir breed cow, rich A2 milk, calm and easy to handle.', IMG.cow3),
    a('seed-cow-4', 'cow', 'Jersey Cross Cow', '280–320 kg', 'Madurai', 48000, 'per animal', 1, 2, 'Alagarsamy', 'Usilampatti, Madurai', '+91 98943 89012', 'Jersey cross cow, high milk yield, regularly vet checked.', IMG.cow4),
    a('seed-cow-5', 'cow', 'Kangayam Cow', '260–300 kg', 'Tiruppur', 42000, 'per animal', 1, 2, 'Nallusamy', 'Kangayam, Tiruppur', '+91 98421 33445', 'Native Kangayam cow, strong and hardy, good for farm work and milk.', IMG.cow2),
    a('seed-cow-6', 'cow', 'Sahiwal Cow', '300–340 kg', 'Namakkal', 52000, 'per animal', 1, 2, 'Perumal', 'Tiruchengode, Namakkal', '+91 99432 44556', 'Sahiwal cow with good milk yield and calm nature.', IMG.cow1),

    a('seed-quail-1', 'quail', 'Japanese Quail', '150–200 g', 'Namakkal', 60, 'per bird', 20, 100, 'Velusamy', 'Paramathi Velur, Namakkal', '+91 98947 90123', 'Healthy Japanese quail, good for meat and eggs, minimum order 20 birds.', IMG.quail1),
    a('seed-quail-2', 'quail', 'Jumbo Quail', '250–300 g', 'Salem', 90, 'per bird', 1, 100, 'Ganesan', 'Sankagiri, Salem', '+91 97911 01234', 'Bigger jumbo quail with fast growth, ready for the market in 6 weeks.', IMG.quail2),
    a('seed-quail-3', 'quail', 'Breeder Quail Pair', '300–400 g', 'Erode', 250, 'per bird', 1, 100, 'Manikandan', 'Gobichettipalayam, Erode', '+91 99430 12390', 'One male and one female breeder quail, good egg fertility.', IMG.quail1),
    a('seed-quail-4', 'quail', 'Layer Quail', '180–220 g', 'Coimbatore', 80, 'per bird', 1, 100, 'Arumugam', 'Sulur, Coimbatore', '+91 98659 23401', 'Layer quail that lays almost daily, healthy and vaccinated.', IMG.quail2),
    a('seed-quail-5', 'quail', 'Quail Chicks (1 week)', '20–30 g', 'Tiruppur', 25, 'per bird', 50, 500, 'Dhanapal', 'Palladam, Tiruppur', '+91 98655 55667', 'One week old quail chicks, vaccinated, minimum order 50 chicks.', IMG.quail2),
    a('seed-quail-6', 'quail', 'Meat Quail (6 weeks)', '220–260 g', 'Madurai', 75, 'per bird', 10, 200, 'Ilango', 'Vadipatti, Madurai', '+91 97877 66778', 'Ready-to-sell meat quail, fed on clean grain feed.', IMG.quail1),

    a('seed-chicken-1', 'chicken', 'Country Chicken', '1.5–2 kg', 'Coimbatore', 900, 'per bird', 1, 50, 'Palanisamy', 'Mettupalayam, Coimbatore', '+91 97877 34512', 'Free-range country chicken raised on grains, no hormones.', IMG.hen1),
    a('seed-chicken-2', 'chicken', 'Farm Chicken', '2–2.5 kg', 'Salem', 750, 'per bird', 1, 50, 'Chinnasamy', 'Edappadi, Salem', '+91 99765 45623', 'Farm chicken with good weight, fresh and ready to deliver.', IMG.hen2),
    a('seed-chicken-3', 'chicken', 'Giriraja Chicken', '2.5–3 kg', 'Erode', 1100, 'per bird', 1, 50, 'Venkatesan', 'Anthiyur, Erode', '+91 98428 56734', 'Giriraja chicken, fast growing and hardy, suitable for backyard farming.', IMG.hen3),
    a('seed-chicken-4', 'chicken', 'Kadaknath Chicken', '1.5–2 kg', 'Madurai', 1400, 'per bird', 1, 50, 'Muthukumar', 'Thirumangalam, Madurai', '+91 97510 67845', 'Black Kadaknath chicken, rich in protein, healthy and farm raised.', IMG.hen4),
    a('seed-chicken-5', 'chicken', 'Aseel Chicken', '2–3 kg', 'Namakkal', 1600, 'per bird', 1, 20, 'Kumaravel', 'Namakkal town, Namakkal', '+91 98420 77889', 'Strong Aseel breed, healthy and well built.', IMG.hen1),
    a('seed-chicken-6', 'chicken', 'Vanaraja Chicken', '2–2.5 kg', 'Dindigul', 850, 'per bird', 1, 50, 'Sundaram', 'Oddanchatram, Dindigul', '+91 99401 88990', 'Vanaraja backyard chicken, good egg and meat bird.', IMG.hen2)
  ];

  // ---------- Storage helpers ----------
  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }

  function ensureSeed() {
    var seen = parseInt(localStorage.getItem(SEED_KEY), 10) || 0;
    var list = readJSON(ANIMALS_KEY, null);
    if (Array.isArray(list) && seen >= SEED_VERSION) return;
    if (!Array.isArray(list)) list = [];
    var have = {};
    list.forEach(function (x) { have[x.id] = true; });
    SEED.forEach(function (s) { if (!have[s.id]) list.push(s); });   // adds new defaults, keeps vendor animals
    try {
      localStorage.setItem(ANIMALS_KEY, JSON.stringify(list));
      localStorage.setItem(SEED_KEY, String(SEED_VERSION));
    } catch (e) { /* storage full or blocked: page still works from SEED below */ }
  }

  function toNumber(v, d) { var n = parseInt(String(v).replace(/[^\d]/g, ''), 10); return isNaN(n) ? d : n; }

  // Order limits: never more than the vendor has in stock
  function limits(x) {
    var stock = x.quantity == null ? Infinity : toNumber(x.quantity, 0);
    var max = Math.max(1, Math.min(toNumber(x.max, 10), stock));
    var min = Math.min(Math.max(1, toNumber(x.min, 1)), max);
    return { min: min, max: max };
  }

  // Accepts what the vendor form saves (price as number or text) and cleans it
  function loadAnimals() {
    var raw = readJSON(ANIMALS_KEY, null);
    if (!Array.isArray(raw)) raw = SEED;
    return raw.filter(function (x) {
      return x && x.name && x.category && (x.status || 'Live') === 'Live' &&
        (x.quantity == null || toNumber(x.quantity, 0) > 0);
    }).map(function (x, i) {
      return {
        id: String(x.id || 'a' + i),
        category: String(x.category).toLowerCase().trim(),
        name: String(x.name),
        weight: x.weight ? String(x.weight) : '-',
        location: x.location ? String(x.location) : 'Tamil Nadu',
        price: toNumber(x.price, 0),
        unit: x.unit || 'per animal',
        min: limits(x).min,
        max: limits(x).max,
        vendor: x.vendor ? String(x.vendor) : 'Vendor',
        vendorPlace: x.vendorPlace || '',
        vendorId: x.vendorId ? String(x.vendorId) : '',
        phone: x.phone ? String(x.phone) : '',
        about: x.about ? String(x.about) : '',
        image: x.image || ''
      };
    });
  }

  // Small images keep the page fast: Pexels can resize and compress on the fly
  function sized(url, w) {
    if (/^data:image\//i.test(url)) return url;
    if (!/^https?:\/\//i.test(url)) return PLACEHOLDER;
    if (url.indexOf('images.pexels.com') !== -1 && url.indexOf('?') === -1) {
      return url + '?auto=compress&cs=tinysrgb&w=' + w;
    }
    return url;
  }
  function fallback() { this.onerror = null; this.src = PLACEHOLDER; }

  // ---------- Logged-in user ----------
  var user = null;
  try { user = JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)); }
  catch (e) { user = null; }

  var nav = $('nav'), menuBtn = $('menuBtn');

  function link(text, href, cls) {
    var el = document.createElement('a');
    el.href = href; el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }

  if (user) {
    nav.textContent = '';
    if (user.role === 'vendor') {
      nav.append(link('Dashboard', 'vendor-dashboard.html'), link('Products', 'product.html', 'active'),
        link('Add animal', 'add-animal.html'), link('Booking requests', 'vendor-bookings.html'), link('Profile', 'profile.html'));
    } else {
      nav.append(link('Dashboard', 'customer-dashboard.html'), link('Products', 'product.html', 'active'),
        link('My bookings', 'my-bookings.html'), link('Profile', 'profile.html'));
    }
    nav.querySelector('.active').setAttribute('aria-current', 'page');
    var out = document.createElement('button');
    out.type = 'button'; out.className = 'btn btn-outline'; out.textContent = 'Logout';
    out.addEventListener('click', function () {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      window.location.replace('login.html');
    });
    nav.appendChild(out);
  }

  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  // ---------- Render cards ----------
  var listEl = $('productList');
  var locSelect = $('locationSelect');
  var searchInput = $('searchInput');
  var catBox = document.querySelector('.category-container');
  function catButtons() { return Array.prototype.slice.call(catBox.querySelectorAll('.category-card')); }

  // Categories without a photo card (sheep, duck, rabbit...) get a plain chip
  function ensureCategoryButtons(cats) {
    catButtons().forEach(function (b) {
      if (b.classList.contains('text-only') && cats.indexOf(b.dataset.filter) === -1) b.remove();
    });
    cats.forEach(function (c) {
      if (CATEGORY_ORDER.indexOf(c) !== -1) return;
      if (catButtons().some(function (b) { return b.dataset.filter === c; })) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'category-card text-only';
      b.dataset.filter = c;
      b.setAttribute('aria-pressed', String(activeCategory === c));
      var h = document.createElement('h3');
      h.textContent = title(c);
      b.appendChild(h);
      catBox.appendChild(b);
    });
  }
  var animals = [];
  var byId = {};
  var items = [];          // { el, section, animal }
  var sections = [];
  var activeCategory = '';

  var TITLES = {
    goat: 'Available Goats', cow: 'Available Cows', quail: 'Available Quail', chicken: 'Available Chickens',
    sheep: 'Available Sheep', duck: 'Available Ducks', rabbit: 'Available Rabbits', other: 'Other animals'
  };
  function sectionTitle(cat) { return TITLES[cat] || 'Available ' + title(cat); }

  function title(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function buildCard(an) {
    var card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.id = an.id;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'View details of ' + an.name);

    var img = document.createElement('img');
    img.width = 400; img.height = 300;
    img.alt = an.name;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.onerror = fallback;
    img.src = sized(an.image, 400);

    var h = document.createElement('h3');
    h.textContent = an.name;
    var line = document.createElement('p');
    line.className = 'card-line';
    line.textContent = an.location + ' · ' + money(an.price) + ' ' + an.unit;
    var hint = document.createElement('p');
    hint.className = 'tap-hint';
    hint.textContent = 'Tap for details';

    card.append(img, h, line, hint);
    return card;
  }

  function render() {
    animals = loadAnimals();
    byId = {}; items = []; sections = [];
    animals.forEach(function (an) { byId[an.id] = an; });

    var groups = {};
    animals.forEach(function (an) { (groups[an.category] = groups[an.category] || []).push(an); });
    var order = CATEGORY_ORDER.filter(function (c) { return groups[c]; })
      .concat(Object.keys(groups).filter(function (c) { return CATEGORY_ORDER.indexOf(c) === -1; }).sort());

    var frag = document.createDocumentFragment();
    order.forEach(function (cat) {
      var sec = document.createElement('section');
      sec.className = 'products';
      sec.dataset.category = cat;
      var h2 = document.createElement('h2');
      h2.textContent = sectionTitle(cat);
      var wrap = document.createElement('div');
      wrap.className = 'product-container';
      groups[cat].forEach(function (an) {
        var card = buildCard(an);
        wrap.appendChild(card);
        items.push({ el: card, section: sec, animal: an });
      });
      sec.append(h2, wrap);
      sections.push(sec);
      frag.appendChild(sec);
    });
    listEl.textContent = '';
    listEl.appendChild(frag);
    ensureCategoryButtons(order);

    // location list
    var keep = locSelect.value;
    var places = [];
    animals.forEach(function (an) { if (places.indexOf(an.location) === -1) places.push(an.location); });
    locSelect.length = 1;
    places.sort().forEach(function (p) {
      var o = document.createElement('option');
      o.value = p; o.textContent = p;
      locSelect.appendChild(o);
    });
    locSelect.value = places.indexOf(keep) !== -1 ? keep : '';

    applyFilters();
  }

  // ---------- Filters ----------
  function applyFilters() {
    var q = searchInput.value.trim().toLowerCase();
    var loc = locSelect.value;
    var shown = 0;
    var visible = new Set();

    items.forEach(function (it) {
      var an = it.animal;
      var ok = (!activeCategory || an.category === activeCategory) &&
        (!loc || an.location === loc) &&
        (!q || an.name.toLowerCase().indexOf(q) !== -1);
      it.el.hidden = !ok;
      if (ok) { shown++; visible.add(it.section); }
    });
    sections.forEach(function (s) { s.hidden = !visible.has(s); });

    $('emptyState').hidden = shown !== 0;
    var filtering = activeCategory || loc || q;
    $('resultsNote').textContent = filtering ? shown + (shown === 1 ? ' animal found' : ' animals found') : '';
  }

  catBox.addEventListener('click', function (e) {
    var btn = e.target.closest('.category-card');
    if (!btn) return;
    var same = activeCategory === btn.dataset.filter;
    activeCategory = same ? '' : btn.dataset.filter;
    catButtons().forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === activeCategory)); });
    applyFilters();
    var first = listEl.querySelector('section.products:not([hidden])');
    if (first && !same) first.scrollIntoView({ behavior: 'smooth' });
  });

  var typing;
  searchInput.addEventListener('input', function () { clearTimeout(typing); typing = setTimeout(applyFilters, 120); });
  locSelect.addEventListener('change', applyFilters);
  $('clearBtn').addEventListener('click', function () {
    searchInput.value = ''; locSelect.value = ''; activeCategory = '';
    catButtons().forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    applyFilters();
  });

  // ---------- Details popup ----------
  var modal = $('modal');
  var dialog = modal.querySelector('.modal-card');
  var detailView = $('detailView');
  var successView = $('successView');
  var NOTIFY_KEY = 'uyirsanthai_notifications';
  var current = null, unitPrice = 0, lastFocus = null;

  function ymd(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function niceDate(s) {
    var d = new Date(s + 'T00:00:00');
    return isNaN(d) ? s : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function qtyNow() { return parseInt($('qty').value, 10) || 0; }

  function updateSummary() {
    var qty = qtyNow();
    var total = unitPrice * qty;
    var advance = Math.round(total * ADVANCE_RATE);
    $('sBase').textContent = money(unitPrice) + ' × ' + qty;
    $('sTotal').textContent = money(total);
    $('sAdvance').textContent = money(advance);
    $('sBalance').textContent = money(total - advance);
  }

  function setQty(n) {
    if (!current) return;
    $('qty').value = Math.min(current.max, Math.max(current.min, n));
    updateSummary();
  }

  function openModal(card) {
    var an = byId[card.dataset.id];
    if (!an) return;
    current = an; lastFocus = card; unitPrice = an.price;

    var mImg = $('mImg');
    mImg.onerror = fallback;
    mImg.src = sized(an.image, 1000);
    mImg.alt = an.name;
    $('mCategory').textContent = title(an.category);
    $('mName').textContent = an.name;
    $('mPrice').textContent = money(an.price);
    $('mUnit').textContent = an.unit;
    $('mAbout').textContent = an.about;
    $('mWeight').textContent = an.weight;
    $('mLocation').textContent = an.location;
    $('mLimit').textContent = an.min === an.max ? an.min : an.min + ' to ' + an.max;
    $('mAvatar').textContent = an.vendor.charAt(0).toUpperCase();
    $('mVendor').textContent = an.vendor;
    $('mVendorPlace').textContent = an.vendorPlace;
    $('mPhone').textContent = an.phone;
    var callBtn = $('mCall');            // optional: popup works even if this button is removed from the HTML
    if (callBtn) {
      callBtn.href = 'tel:' + an.phone.replace(/[^\d+]/g, '');
      callBtn.hidden = !an.phone;
    }

    var qty = $('qty');
    qty.min = an.min; qty.max = an.max; qty.value = an.min;
    var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    $('pickup').min = ymd(tomorrow);
    $('pickup').value = '';
    $('bookMsg').textContent = ''; $('bookMsg').className = 'msg';
    $('bookBtn').disabled = false;

    var notice = $('bookNotice'), form = $('bookForm');
    notice.hidden = true; form.hidden = false; notice.textContent = '';
    if (!user) {
      notice.append('Please ', link('login', 'login.html'), ' or ', link('register', 'registration.html'), ' as a customer to book this animal.');
      notice.hidden = false; form.hidden = true;
    } else if (user.role === 'vendor') {
      notice.textContent = 'Vendor accounts cannot book animals. Login as a customer to book.';
      notice.hidden = false; form.hidden = true;
    }

    detailView.hidden = false;
    successView.hidden = true;
    updateSummary();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    dialog.scrollTop = 0;
    dialog.focus();
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }

  // One listener for all cards (event delegation)
  listEl.addEventListener('click', function (e) {
    var card = e.target.closest('.product-card');
    if (card) openModal(card);
  });
  listEl.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('.product-card');
    if (card) { e.preventDefault(); openModal(card); }
  });

  $('modalClose').addEventListener('click', closeModal);
  $('okClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  // ---------- Booking ----------
  $('qty').addEventListener('input', updateSummary);
  $('qtyMinus').addEventListener('click', function () { setQty(qtyNow() - 1); });
  $('qtyPlus').addEventListener('click', function () { setQty(qtyNow() + 1); });

  function showSuccess(b) {
    $('okSub').textContent = 'Your request for ' + b.qty + ' × ' + b.animal + ' has been sent to ' +
      b.vendor + '. Please wait for the vendor to confirm.';
    $('okId').textContent = b.id;
    $('okQty').textContent = b.qty;
    $('okPickup').textContent = niceDate(b.pickup);
    $('okTotal').textContent = money(b.total);
    $('okAdvance').textContent = money(b.advance);
    detailView.hidden = true;
    successView.hidden = false;
    dialog.scrollTop = 0;
    $('okTitle').focus();
  }

  $('bookForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('bookMsg');
    msg.className = 'msg'; msg.textContent = '';
    if (!user || user.role !== 'customer' || !current) return;

    var qty = parseInt($('qty').value, 10);
    var pickup = $('pickup').value;

    if (!qty || qty < current.min || qty > current.max) {
      msg.textContent = 'Quantity must be between ' + current.min + ' and ' + current.max + '.';
      msg.classList.add('error'); $('qty').focus(); return;
    }
    if (!pickup || pickup < $('pickup').min) {
      msg.textContent = 'Choose a pickup date from tomorrow onwards.';
      msg.classList.add('error'); $('pickup').focus(); return;
    }

    var total = current.price * qty;
    var now = new Date().toISOString();
    var booking = {
      id: 'BK' + Date.now().toString(36).toUpperCase(),
      customer: user.username,
      customerName: user.name || user.fullName || user.username,
      customerPhone: user.phone || '',
      vendor: current.vendor,
      vendorId: current.vendorId,      // vendor pages filter bookings by this
      animalId: current.id,
      animal: current.name,
      unit: current.unit,
      qty: qty,
      total: total,
      advance: Math.round(total * ADVANCE_RATE),
      pickup: pickup,
      status: 'pending',               // vendor changes to 'accepted' or 'declined'
      createdAt: now
    };

    $('bookBtn').disabled = true;
    var list = readJSON(BOOKINGS_KEY, []);
    if (!Array.isArray(list)) list = [];
    list.push(booking);

    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list)); }
    catch (err) {
      msg.textContent = 'Could not save the booking. Check that browser storage is allowed.';
      msg.classList.add('error');
      $('bookBtn').disabled = false;
      return;
    }

    // Notification for the vendor (vendor dashboard can show unread ones)
    try {
      var notes = readJSON(NOTIFY_KEY, []);
      if (!Array.isArray(notes)) notes = [];
      notes.push({
        id: 'N' + Date.now().toString(36).toUpperCase(),
        to: booking.vendorId || booking.vendor,
        type: 'booking_request',
        bookingId: booking.id,
        text: 'New booking request from ' + booking.customerName + ': ' + qty + ' × ' + booking.animal,
        read: false,
        createdAt: now
      });
      localStorage.setItem(NOTIFY_KEY, JSON.stringify(notes));
    } catch (err) { /* booking is already saved, so ignore */ }

    showSuccess(booking);
  });

  // Vendor adds an animal in another tab -> this page updates by itself
  window.addEventListener('storage', function (e) {
    if (e.key === ANIMALS_KEY) render();
  });

  ensureSeed();
  render();
})();