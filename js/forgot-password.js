// Wrapped in a function so its variables never clash with other scripts.
(function () {
  const USERS_KEY = 'uyirsanthai_users';

  function readUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
  }

  async function hashPassword(text) {          // same function as registration.js and login.js
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return 'x' + btoa(unescape(encodeURIComponent(text)));
  }

  const verifyForm = document.getElementById('verifyForm');
  const resetForm = document.getElementById('resetForm');
  const verifyMsg = document.getElementById('verifyMsg');
  const resetMsg = document.getElementById('resetMsg');
  const el = (id) => document.getElementById(id);

  let verifiedUsername = null;   // set only after step 1 passes

  // ---------- Step 1: check username + Gmail ----------
  verifyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    verifyMsg.textContent = '';
    verifyMsg.className = 'msg';

    const username = el('username').value.trim().toLowerCase();
    const email = el('email').value.trim().toLowerCase();

    if (!username || !email) {
      verifyMsg.textContent = 'Enter your username and Gmail ID.';
      verifyMsg.classList.add('error');
      return;
    }

    const user = readUsers().find(u => u.username.toLowerCase() === username && u.email === email);
    if (!user) {
      verifyMsg.textContent = 'We could not find an account with this username and Gmail ID.';
      verifyMsg.classList.add('error');
      return;
    }

    verifiedUsername = user.username;
    verifyForm.hidden = true;
    resetForm.hidden = false;
    el('whoMsg').textContent = 'Account found: ' + user.username + '. Set a new password.';
    el('newPw').focus();
  });

  // ---------- Show / hide password ----------
  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = el(btn.dataset.toggle);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', show);
    });
  });

  // ---------- Step 2: save the new password ----------
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    resetMsg.textContent = '';
    resetMsg.className = 'msg';
    el('newErr').textContent = '';
    el('confirmErr').textContent = '';

    if (!verifiedUsername) { window.location.reload(); return; }

    const newPw = el('newPw').value;
    const confirmPw = el('confirmPw').value;
    let ok = true;

    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(newPw)) {
      el('newErr').textContent = 'Use at least 8 characters with a letter and a number.';
      ok = false;
    }
    if (confirmPw !== newPw) {
      el('confirmErr').textContent = 'Passwords do not match.';
      ok = false;
    }
    if (!ok) return;

    const users = readUsers();
    const idx = users.findIndex(u => u.username === verifiedUsername);
    if (idx === -1) { window.location.reload(); return; }

    users[idx].passwordHash = await hashPassword(newPw);
    users[idx].updatedAt = new Date().toISOString();

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch {
      resetMsg.textContent = 'Could not save. Check that browser storage is allowed.';
      resetMsg.classList.add('error');
      return;
    }

    window.location.href = 'login.html?reset=1';
  });
})();