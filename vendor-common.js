// Shared helpers for the vendor pages. Load this BEFORE each page's own script.
// Exposes one global: US
(function () {
  'use strict';

  var KEYS = {
    session: 'uyirsanthai_current_user',
    animals: 'uyirsanthai_animals',        // same key the product page reads
    bookings: 'uyirsanthai_bookings',      // same key my-bookings reads
    notes: 'uyirsanthai_notifications',
    flash: 'uyirsanthai_flash'
  };
  var PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="100%" height="100%" fill="#d5ddd7"/></svg>');

  // ---------- storage ----------
  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function list(key) { var v = readJSON(key, []); return Array.isArray(v) ? v : []; }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }  // throws if storage is full

  // ---------- small helpers ----------
  function money(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function niceDate(s) {
    if (!s) return '-';
    var d = new Date(String(s).length === 10 ? s + 'T00:00:00' : s);
    return isNaN(d) ? '-' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function safeImg(u) { return /^(https?:\/\/|data:image\/)/i.test(u || '') ? u : PLACEHOLDER; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function link(text, href, cls) {
    var a = el('a', cls, text);
    a.href = href;
    return a;
  }

  // ---------- who is logged in ----------
  var user = null;
  try { user = JSON.parse(sessionStorage.getItem(KEYS.session) || localStorage.getItem(KEYS.session)); }
  catch (e) { user = null; }
  var uid = user ? (user.username || user.email || user.phone || user.id || '') : '';
  var vendorName = user ? (user.name || user.fullName || user.username || 'Vendor') : '';

  // ---------- this vendor's data ----------
  // Every way this vendor can be identified (username, Gmail, phone...), lower case
  var myIds = user ? [user.username, user.email, user.phone, user.id, user.name, user.fullName]
    .filter(Boolean).map(function (x) { return String(x).toLowerCase(); }) : [];
  function isMyId(id) { return !!id && myIds.indexOf(String(id).toLowerCase()) !== -1; }

  function ownsAnimal(a) { return !!(a && uid && isMyId(a.vendorId)); }
  function myAnimals() { return list(KEYS.animals).filter(ownsAnimal); }

  // Only letters, lower case: "Selvam_01" and "selvam" both become "selvam"
  function letters(s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }

  // Is this booking for me?
  // - Animals added by a vendor account carry vendorId, which must be my username.
  // - Sample animals (Selvam, Murugan...) have no vendorId, so the vendor name is compared.
  //   This way a vendor who registers as "Selvam" or "Selvam_01" receives Selvam's requests.
  function bookingIsMine(b) {
    if (!b || !uid) return false;
    if (b.vendorId) return isMyId(b.vendorId);
    var v = letters(b.vendor);
    return v !== '' && (v === letters(vendorName) || v === letters(uid));
  }

  function myBookings() {
    return list(KEYS.bookings).filter(bookingIsMine)
      .sort(function (x, y) { return String(y.createdAt).localeCompare(String(x.createdAt)); });
  }

  // Anything that is not accepted or declined counts as pending
  function bookingStatus(b) {
    var s = String(b.status || 'pending').toLowerCase();
    if (s === 'accepted' || s === 'accept' || s === 'confirmed' || s === 'approved') return 'accepted';
    if (s === 'declined' || s === 'rejected' || s === 'reject' || s === 'cancelled') return 'declined';
    return 'pending';
  }

  function updateAnimal(id, change) {
    var all = list(KEYS.animals);
    var a = all.filter(function (x) { return x && x.id === id && ownsAnimal(x); })[0];
    if (!a) return false;
    change(a);
    save(KEYS.animals, all);
    return true;
  }
  function deleteAnimal(id) {
    save(KEYS.animals, list(KEYS.animals).filter(function (x) { return !(x && x.id === id && ownsAnimal(x)); }));
  }

  function notify(to, type, bookingId, text) {
    try {
      var notes = list(KEYS.notes);
      notes.push({
        id: 'N' + Date.now().toString(36).toUpperCase(), to: to, type: type, bookingId: bookingId,
        text: text, read: false, createdAt: new Date().toISOString()
      });
      save(KEYS.notes, notes);
    } catch (e) { /* the booking itself matters more than the notification */ }
  }

  // Accept or decline a pending request. Accepting also reduces the animal's stock.
  function updateBookingStatus(id, status) {
    var bookings = list(KEYS.bookings);
    var b = bookings.filter(function (x) { return x && x.id === id; })[0];
    if (!b) return { ok: false, error: 'Booking not found.' };
    if (bookingStatus(b) !== 'pending') return { ok: false, error: 'This request was already answered.' };

    var animals = null;
    if (status === 'accepted') {
      animals = list(KEYS.animals);
      var an = animals.filter(function (x) { return x && x.id === b.animalId; })[0];
      if (an && an.quantity != null) {
        var stock = Number(an.quantity) || 0;
        if (Number(b.qty) > stock) return { ok: false, error: 'Only ' + stock + ' left in stock for ' + an.name + '.' };
        an.quantity = stock - Number(b.qty);
        if (an.quantity === 0) an.status = 'Sold out';
      }
    }

    b.status = status;
    b.respondedAt = new Date().toISOString();
    try {
      if (animals) save(KEYS.animals, animals);
      save(KEYS.bookings, bookings);
    } catch (e) { return { ok: false, error: 'Could not save. Browser storage may be full.' }; }

    notify(b.customer, 'booking_' + status, b.id,
      'Your request for ' + b.qty + ' × ' + b.animal + ' was ' + status + ' by ' + (b.vendor || 'the vendor') + '.');
    return { ok: true, booking: b };
  }

  // ---------- header, guard, toast ----------
  var badgeEl = null;

  function refreshBadge() {
    if (!badgeEl) return;
    var n = myBookings().filter(function (b) { return bookingStatus(b) === 'pending'; }).length;
    badgeEl.textContent = n;
    badgeEl.hidden = n === 0;
  }

  function buildNav(active) {
    var nav = document.getElementById('nav');
    if (!nav) return;
    nav.textContent = '';
    [['Dashboard', 'vendor-dashboard.html'], ['Products', 'product.html'], ['Add animal', 'add-animal.html'],
    ['Booking requests', 'vendor-bookings.html'], ['Profile', 'profile.html']].forEach(function (p) {
      var a = link(p[0], p[1], p[1] === active ? 'active' : '');
      if (p[1] === active) a.setAttribute('aria-current', 'page');
      if (p[1] === 'vendor-bookings.html') { badgeEl = el('span', 'nav-badge'); a.appendChild(badgeEl); }
      nav.appendChild(a);
    });
    var out = el('button', 'btn btn-outline', 'Logout');
    out.type = 'button';
    out.addEventListener('click', function () {
      sessionStorage.removeItem(KEYS.session);
      localStorage.removeItem(KEYS.session);
      window.location.replace('login.html');
    });
    nav.appendChild(out);
    refreshBadge();

    var menuBtn = document.getElementById('menuBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open);
      });
    }
  }

  function toast(text, type) {
    var t = el('div', 'toast' + (type ? ' ' + type : ''), text);
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3800);
  }
  function setFlash(text) { try { sessionStorage.setItem(KEYS.flash, text); } catch (e) { /* ignore */ } }
  function showFlash() {
    var t = null;
    try { t = sessionStorage.getItem(KEYS.flash); sessionStorage.removeItem(KEYS.flash); } catch (e) { /* ignore */ }
    if (t) toast(t);
  }

  // Call first in every vendor page: returns false if the page should stop
  function init(active) {
    if (!user) { window.location.replace('login.html'); return false; }
    if (user.role !== 'vendor') {
      var main = document.querySelector('main');
      main.textContent = '';
      var p = el('p', 'bk-empty');
      p.append('This page is for vendor accounts. ', link('Go to products', 'product.html'), '.');
      main.appendChild(p);
      return false;
    }
    buildNav(active);
    showFlash();
    return true;
  }

  window.US = {
    KEYS: KEYS, user: user, uid: uid, vendorName: vendorName,
    readJSON: readJSON, list: list, save: save,
    money: money, niceDate: niceDate, cap: cap, safeImg: safeImg, el: el, link: link,
    myAnimals: myAnimals, myBookings: myBookings, bookingStatus: bookingStatus,
    updateAnimal: updateAnimal, deleteAnimal: deleteAnimal, updateBookingStatus: updateBookingStatus,
    refreshBadge: refreshBadge, toast: toast, setFlash: setFlash, init: init
  };
})();