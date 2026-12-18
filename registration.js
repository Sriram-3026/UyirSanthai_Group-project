// ---------- Storage helpers (same in login.js) ----------
const USERS_KEY = 'uyirsanthai_users';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
  catch { return []; }
}

// Hash the password so it is not saved as plain text (demo level only, real apps hash on the server)
async function hashPassword(text) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return 'x' + btoa(unescape(encodeURIComponent(text)));   // fallback if crypto is not available
}

// ---------- Form ----------
const form = document.getElementById('registerForm');
const msg = document.getElementById('formMsg');
const pw = document.getElementById('password');
const toggle = document.getElementById('togglePw');

toggle.addEventListener('click', () => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  toggle.textContent = show ? 'Hide' : 'Show';
  toggle.setAttribute('aria-pressed', show);
  toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});

const rules = {
  username: (v) => /^[A-Z][a-z0-9_]{3,19}$/.test(v) ? '' : 'Start with a capital letter, then small letters, numbers or underscore (4 to 20 characters).',
  email:    (v) => /^[A-Za-z0-9._%+-]+@gmail\.com$/i.test(v) ? '' : 'Enter a valid Gmail ID, like name@gmail.com.',
  location: (v) => v.length >= 3 ? '' : 'Enter your city or district.',
  password: (v) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(v) ? '' : 'Use at least 8 characters with a letter and a number.',
  confirm:  (v) => v === form.password.value ? '' : 'Passwords do not match.'
};

const errIds = {
  username: 'usernameErr', email: 'emailErr', location: 'locationErr',
  password: 'pwErr', confirm: 'confirmErr'
};

function setError(name, error) {
  document.getElementById(errIds[name]).textContent = error;
  form[name].setAttribute('aria-invalid', error ? 'true' : 'false');
}

function check(name) {
  const isPassword = name === 'password' || name === 'confirm';
  const value = isPassword ? form[name].value : form[name].value.trim();   // never trim passwords
  const error = rules[name](value);
  setError(name, error);
  return !error;
}

Object.keys(rules).forEach((name) => form[name].addEventListener('blur', () => check(name)));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = 'msg';

  if (Object.keys(rules).map(check).includes(false)) {
    msg.textContent = 'Please fix the highlighted fields.';
    msg.classList.add('error');
    form.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const username = form.username.value.trim();
  const email = form.email.value.trim().toLowerCase();
  const users = getUsers();

  // Username and Gmail must be unique
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    setError('username', 'This username is already taken.');
    form.username.focus();
    return;
  }
  if (users.some(u => u.email === email)) {
    setError('email', 'This Gmail ID is already registered.');
    form.email.focus();
    return;
  }

  users.push({
    role: form.role.value,                 // "customer" or "vendor"
    username,
    email,
    location: form.location.value.trim(),
    passwordHash: await hashPassword(form.password.value),
    createdAt: new Date().toISOString()
  });

  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    msg.textContent = 'Could not save your account. Check that browser storage is allowed.';
    msg.classList.add('error');
    return;
  }

  window.location.href = 'login.html?registered=1';
});