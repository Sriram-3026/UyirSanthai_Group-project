// ---------- Storage helpers (same in registration.js) ----------
const USERS_KEY = 'uyirsanthai_users';
const SESSION_KEY = 'uyirsanthai_current_user';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch { return []; }
}

async function hashPassword(text) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return 'x' + btoa(unescape(encodeURIComponent(text)));
}

function getCurrentUser() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
  } catch { return null; }
}

function goToDashboard(role) {
  window.location.href = role === 'vendor' ? 'vendor-dashboard.html' : 'customer-dashboard.html';
}

// ---------- Page ----------
const form = document.getElementById('loginForm');
const msg = document.getElementById('formMsg');
const pw = document.getElementById('password');
const toggle = document.getElementById('togglePw');

// Message after registration
const params = new URLSearchParams(window.location.search);
if (params.get('registered') === '1') {
  msg.textContent = 'Account created. Please login.';
  msg.className = 'msg ok';
} else if (params.get('reset') === '1') {
  msg.textContent = 'Password changed. Please login with your new password.';
  msg.className = 'msg ok';
}

toggle.addEventListener('click', () => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  toggle.textContent = show ? 'Hide' : 'Show';
  toggle.setAttribute('aria-pressed', show);
  toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});

function showError(text) {
  msg.textContent = text;
  msg.className = 'msg error';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = 'msg';

  // The old "farmer" radio value is treated as "vendor"
  const chosenRole = form.role.value === 'farmer' ? 'vendor' : form.role.value;
  const identity = form.identity.value.trim().toLowerCase();   // username (or Gmail)
  const password = form.password.value;

  if (!identity || !password) {
    showError('Enter your username and password.');
    return;
  }

  const user = getUsers().find(u =>
    u.username.toLowerCase() === identity || u.email === identity
  );

  // Same message for "no user" and "wrong password" so it does not reveal which usernames exist
  if (!user || user.passwordHash !== await hashPassword(password)) {
    showError('Wrong username or password.');
    return;
  }

  if (user.role !== chosenRole) {
    showError('This account is registered as a ' + user.role + '. Select "' +
      (user.role === 'vendor' ? 'Vendor' : 'Customer') + '" above.');
    return;
  }

  // Save the logged-in user (without the password)
  const session = JSON.stringify({
    username: user.username, email: user.email, location: user.location, role: user.role
  });
  try {
    if (form.remember && form.remember.checked) localStorage.setItem(SESSION_KEY, session);
    else sessionStorage.setItem(SESSION_KEY, session);
  } catch {
    showError('Could not start your session. Check that browser storage is allowed.');
    return;
  }

  goToDashboard(user.role);
});