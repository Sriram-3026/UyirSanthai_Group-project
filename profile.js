// Profile page: shows the saved details (view only). Editing is done in update-profile.html
// Wrapped in a function so its variables never clash with other scripts.
// If anything fails, the reason is shown on the page and in the Console.
(function () {
  try {
    const USERS_KEY = 'uyirsanthai_users';
    const SESSION_KEY = 'uyirsanthai_current_user';

    function readList(key) {
      try { return JSON.parse(localStorage.getItem(key)) || []; }
      catch { return []; }
    }

    // Logout button on this page (previously wired up by customer-dashboard.js)
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
        window.location.replace('login.html');
      });
    }

    let session = null;
    try {
      session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
    } catch { session = null; }

    if (!session) {
      window.location.replace('login.html');      // not logged in
    } else {
      // Take the latest saved details from the users list (fall back to the session)
      const users = readList(USERS_KEY);
      const me = users.find(u => u.username.toLowerCase() === session.username.toLowerCase()) || session;
      const isVendor = me.role === 'vendor';

      document.getElementById('avatar').textContent = me.username.charAt(0).toUpperCase();
      document.getElementById('headName').textContent = me.username;
      document.getElementById('roleBadge').textContent = isVendor ? 'Vendor' : 'Customer';

      document.getElementById('vUsername').textContent = me.username;
      document.getElementById('vRole').textContent = isVendor ? 'Vendor' : 'Customer';
      document.getElementById('vEmail').textContent = me.email || 'Not added yet';
      document.getElementById('vPhone').textContent = me.phone || 'Not added yet';
      document.getElementById('vLocation').textContent = me.location || 'Not added yet';
      document.getElementById('vSince').textContent = me.createdAt
        ? new Date(me.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
        : '-';

      // Links that depend on the role
      document.getElementById('dashLink').href = isVendor ? 'vendor-dashboard.html' : 'customer-dashboard.html';
      if (isVendor) {
        document.querySelectorAll('[data-customer-only]').forEach(el => el.hidden = true);
      }

      // Success message after update-profile.html redirects back here
      const updated = new URLSearchParams(window.location.search).get('updated');
      if (updated) {
        const allowed = ['username', 'email', 'phone', 'location', 'password'];
        const items = updated.split(',').filter(x => allowed.includes(x));
        if (items.length) {
          const banner = document.getElementById('updatedMsg');
          banner.textContent = 'Profile updated: ' + items.join(', ') + '.';
          banner.hidden = false;
        }
      }
    }
  } catch (err) {
    console.error('profile.js error:', err);
    const banner = document.getElementById('updatedMsg');
    if (banner) {
      banner.textContent = 'Could not load your details: ' + err.message;
      banner.style.background = '#fbe4e4';
      banner.style.color = '#7a1b1b';
      banner.hidden = false;
    }
  }
})();