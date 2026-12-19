// Wrapped in a function so its variables never clash with other scripts.
(function () {
  const USERS_KEY = 'uyirsanthai_users';
  const SESSION_KEY = 'uyirsanthai_current_user';
  const BOOKINGS_KEY = 'uyirsanthai_bookings';
  const SAVED_KEY = 'uyirsanthai_saved';
  const ANIMALS_KEY = 'uyirsanthai_animals';          // vendor animals (vendorId = username)
  const NOTES_KEY = 'uyirsanthai_notifications';      // notifications (to = username)

  // ---------- Storage helpers ----------
  function readList(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  }

  async function hashPassword(text) {          // same function as registration.js and login.js
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return 'x' + btoa(unescape(encodeURIComponent(text)));
  }

  // The session can be in sessionStorage or localStorage (Remember me). Remember where it is.
  function getSessionStore() {
    if (sessionStorage.getItem(SESSION_KEY)) return sessionStorage;
    if (localStorage.getItem(SESSION_KEY)) return localStorage;
    return null;
  }

  const store = getSessionStore();
  let session = null;
  try { session = store ? JSON.parse(store.getItem(SESSION_KEY)) : null; } catch { session = null; }

  if (!session) {
    window.location.replace('login.html');      // not logged in
  }

  // ---------- Elements ----------
  const form = document.getElementById('profileForm');
  const msg = document.getElementById('formMsg');

  const districts = ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli', 'Erode', 'Vellore',
    'Thanjavur', 'Tiruppur', 'Dindigul', 'Kanchipuram', 'Chengalpattu', 'Tiruvallur', 'Namakkal', 'Karur', 'Krishnagiri',
    'Dharmapuri', 'Theni', 'Virudhunagar', 'Ramanathapuram', 'Thoothukudi', 'Kanyakumari', 'Nagapattinam', 'Cuddalore',
    'Villupuram', 'Sivaganga', 'Pudukkottai', 'Perambalur', 'Ariyalur', 'Tiruvannamalai', 'The Nilgiris', 'Tenkasi',
    'Ranipet', 'Tirupathur', 'Kallakurichi', 'Mayiladuthurai', 'Tiruvarur'];
  const list = document.getElementById('districts');
  districts.forEach(d => { const o = document.createElement('option'); o.value = d; list.appendChild(o); });

  // ---------- Show the saved details ----------
  let orig = {};   // values when the page opened, used to find what the user changed
  function findUserIndex(users, username) {
    return users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
  }

  function paintHeader(user) {
    document.getElementById('avatar').textContent = user.username.charAt(0).toUpperCase();
    document.getElementById('headName').textContent = user.username;
    document.getElementById('roleBadge').textContent = user.role === 'vendor' ? 'Vendor' : 'Customer';
  }

  if (session) {
    const users = readList(USERS_KEY);
    const me = users[findUserIndex(users, session.username)] || session;

    form.username.value = me.username;
    form.email.value = me.email || '';
    form.phone.value = me.phone || '';
    form.location.value = me.location || '';
    paintHeader(me);
    orig = { username: me.username, email: me.email || '', phone: me.phone || '', location: me.location || '' };

    // Links that depend on the role
    const dash = me.role === 'vendor' ? 'vendor-dashboard.html' : 'customer-dashboard.html';
    document.getElementById('dashLink').href = dash;
    if (me.role === 'vendor') {
      document.querySelectorAll('[data-customer-only]').forEach(el => el.hidden = true);
    }
  }

  // ---------- Show / hide password buttons ----------
  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.toggle);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', show);
    });
  });

  // ---------- Validation ----------
  const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

  const rules = {
    username: (v) => /^[A-Z][a-z0-9_]{3,19}$/.test(v) ? '' : 'Start with a capital letter, then small letters, numbers or underscore (4 to 20 characters).',
    phone: (v) => /^[6-9]\d{9}$/.test(v) ? '' : 'Enter a valid 10-digit mobile number.',
    email: (v) => /^[A-Za-z0-9._%+-]+@gmail\.com$/i.test(v) ? '' : 'Enter a valid Gmail ID, like name@gmail.com.',
    location: (v) => v.length >= 3 ? '' : 'Enter your city or district.'
  };

  const errIds = {
    username: 'usernameErr', phone: 'phoneErr', email: 'emailErr', location: 'locationErr',
    currentPw: 'currentErr', newPw: 'newErr', confirmPw: 'confirmErr'
  };

  function setError(name, error) {
    document.getElementById(errIds[name]).textContent = error;
    form[name].setAttribute('aria-invalid', error ? 'true' : 'false');
  }

  function valueOf(name) {
    const v = form[name].value.trim();
    return name === 'email' ? v.toLowerCase() : v;
  }

  // Which of the 4 detail fields did the user change?
  function changedFields() {
    return Object.keys(rules).filter(name => valueOf(name) !== orig[name]);
  }

  // Is the user trying to change the password? (any of the 3 password boxes filled)
  function wantsPasswordChange() {
    return !!(form.currentPw.value || form.newPw.value || form.confirmPw.value);
  }

  // Check one detail field. A field that was not changed is never checked.
  function check(name) {
    if (valueOf(name) === orig[name]) { setError(name, ''); return true; }
    const error = rules[name](valueOf(name));
    setError(name, error);
    return !error;
  }

  function checkPasswordFields() {
    let ok = true;
    setError('currentPw', ''); setError('newPw', ''); setError('confirmPw', '');
    if (!form.currentPw.value) { setError('currentPw', 'Enter your current password.'); ok = false; }
    if (!PASSWORD_RULE.test(form.newPw.value)) { setError('newPw', 'Use at least 8 characters with a letter and a number.'); ok = false; }
    if (form.confirmPw.value !== form.newPw.value) { setError('confirmPw', 'Passwords do not match.'); ok = false; }
    return ok;
  }

  // The Update button works only when something is changed
  const saveBtn = document.getElementById('saveBtn');
  function refreshButton() {
    saveBtn.disabled = changedFields().length === 0 && !wantsPasswordChange();
  }
  form.addEventListener('input', () => { msg.textContent = ''; msg.className = 'msg'; refreshButton(); });
  Object.keys(rules).forEach(name => form[name].addEventListener('blur', () => check(name)));
  refreshButton();

  // ---------- Save (only the changed things) ----------
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    msg.className = 'msg';

    const changed = changedFields();
    const changingPassword = wantsPasswordChange();

    if (changed.length === 0 && !changingPassword) {
      msg.textContent = 'No changes to update.';
      return;
    }

    // Validate only what changed
    let ok = changed.map(check).every(Boolean);
    if (changingPassword && !checkPasswordFields()) ok = false;
    if (!ok) {
      msg.textContent = 'Please fix the highlighted fields.';
      msg.classList.add('error');
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    const users = readList(USERS_KEY);
    const idx = findUserIndex(users, session.username);
    if (idx === -1) {
      msg.textContent = 'Your account was not found. Please login again.';
      msg.classList.add('error');
      return;
    }

    // Username and Gmail must stay unique (only checked if changed)
    const others = users.filter((_, i) => i !== idx);
    if (changed.includes('username') && others.some(u => u.username.toLowerCase() === valueOf('username').toLowerCase())) {
      setError('username', 'This username is already taken.');
      form.username.focus();
      return;
    }
    if (changed.includes('email') && others.some(u => u.email === valueOf('email'))) {
      setError('email', 'This Gmail ID is already used by another account.');
      form.email.focus();
      return;
    }

    // New password needs the correct current password
    let passwordHash = users[idx].passwordHash;
    if (changingPassword) {
      if (await hashPassword(form.currentPw.value) !== users[idx].passwordHash) {
        setError('currentPw', 'Current password is wrong.');
        form.currentPw.focus();
        return;
      }
      passwordHash = await hashPassword(form.newPw.value);
    }

    // Copy only the changed values into the user
    const oldUsername = users[idx].username;
    const updated = { ...users[idx], passwordHash, updatedAt: new Date().toISOString() };
    changed.forEach(name => { updated[name] = valueOf(name); });
    users[idx] = updated;

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      // Username changed: move this user's bookings and saved animals to the new name
      if (changed.includes('username')) {
        [BOOKINGS_KEY, SAVED_KEY, ANIMALS_KEY, NOTES_KEY].forEach(key => {
          const items = readList(key);
          let touched = false;
          items.forEach(item => {
            if (item.customer === oldUsername) { item.customer = updated.username; touched = true; }
            if (item.vendor === oldUsername) { item.vendor = updated.username; touched = true; }
            if (item.vendorId === oldUsername) { item.vendorId = updated.username; touched = true; }
            if (item.to === oldUsername) { item.to = updated.username; touched = true; }
          });
          if (touched) localStorage.setItem(key, JSON.stringify(items));
        });
      }

      // Keep the login session up to date (without the password)
      session = { username: updated.username, email: updated.email, location: updated.location, phone: updated.phone, role: updated.role };
      store.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      msg.textContent = 'Could not save. Check that browser storage is allowed.';
      msg.classList.add('error');
      return;
    }

    // The saved values are now the new "original" values
    orig = { username: updated.username, email: updated.email || '', phone: updated.phone || '', location: updated.location || '' };
    paintHeader(updated);
    form.currentPw.value = form.newPw.value = form.confirmPw.value = '';

    const parts = changed.slice();
    if (changingPassword) parts.push('password');
    // Go back to the profile page, which shows the new details and a success message
    window.location.href = 'profile.html?updated=' + encodeURIComponent(parts.join(','));
  });
})();
