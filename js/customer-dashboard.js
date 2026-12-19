const SESSION_KEY = 'uyirsanthai_current_user';
const BOOKINGS_KEY = 'uyirsanthai_bookings';   // bookings will be saved here by booking.html later
const SAVED_KEY = 'uyirsanthai_saved';         // saved animals (optional, later)

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
    } catch { return null; }
}

function readList(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
}

// ---------- Protect the page ----------
const user = getSession();
if (!user) {
    window.location.href = 'login.html';          // not logged in
} else if (user.role === 'vendor') {
    window.location.href = 'vendor-dashboard.html'; // wrong dashboard
}

if (user && user.role === 'customer') {
    // Welcome text
    document.getElementById('userName').textContent = user.username;
    document.getElementById('userLocation').textContent = user.location || 'your area';
    document.title = user.username + ' | UyirSanthai';

    // Bookings of this customer only
    const mine = readList(BOOKINGS_KEY).filter(b => b.customer === user.username);
    const upcoming = mine.filter(b => b.status !== 'completed' && b.status !== 'cancelled');
    const past = mine.filter(b => b.status === 'completed');

    document.getElementById('statUpcoming').textContent = upcoming.length;
    document.getElementById('statPast').textContent = past.length;
    document.getElementById('statSaved').textContent =
        readList(SAVED_KEY).filter(s => s.customer === user.username).length;

    // Booking list (latest 3) or empty message
    const list = document.getElementById('bookingList');
    const empty = document.getElementById('emptyBookings');
    empty.hidden = mine.length > 0;

    mine.slice(-3).reverse().forEach(b => {
        const card = document.createElement('article');
        card.className = 'booking';

        const title = document.createElement('h3');
        title.textContent = b.animal || 'Animal';

        const info = document.createElement('p');
        info.textContent = 'Pickup: ' + (b.pickup || 'to be confirmed') +
            (b.advance ? '  |  Advance paid: ₹ ' + b.advance : '');

        const status = document.createElement('span');
        const key = b.status === 'completed' ? 'done' : b.status === 'pending' ? 'pending' : '';
        status.className = 'status ' + key;
        status.textContent = b.status ? b.status.charAt(0).toUpperCase() + b.status.slice(1) : 'Confirmed';

        card.append(title, status, info);
        list.appendChild(card);
    });
}

// ---------- Logout ----------
function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    window.location.replace('login.html');
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', logout);

// Back button la dashboard thirumba vandhaalum, session illa na login ku anuppum
window.addEventListener('pageshow', (e) => {
    if (e.persisted && !getSession()) window.location.replace('login.html');
});