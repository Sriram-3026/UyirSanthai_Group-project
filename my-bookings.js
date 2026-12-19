// My bookings: reads uyirsanthai_bookings from localStorage and shows the status the vendor set.
(function () {
    'use strict';

    var SESSION_KEY = 'uyirsanthai_current_user';
    var BOOKINGS_KEY = 'uyirsanthai_bookings';

    var $ = function (id) { return document.getElementById(id); };
    var money = function (n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); };

    function readJSON(key, fallback) {
        try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
        catch (e) { return fallback; }
    }

    function niceDate(s) {
        var d = new Date(String(s).length === 10 ? s + 'T00:00:00' : s);
        return isNaN(d) ? '-' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    // ---------- Logged-in user and header menu ----------
    var user = null;
    try { user = JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY)); }
    catch (e) { user = null; }

    var nav = $('nav'), menuBtn = $('menuBtn');

    function link(text, href, cls) {
        var a = document.createElement('a');
        a.href = href; a.textContent = text;
        if (cls) a.className = cls;
        return a;
    }

    if (user) {
        nav.textContent = '';
        if (user.role === 'vendor') {
            nav.append(link('Dashboard', 'vendor-dashboard.html'), link('Products', 'product.html'),
                link('Add animal', 'add-animal.html'), link('Booking requests', 'vendor-bookings.html'), link('Profile', 'profile.html'));
        } else {
            nav.append(link('Dashboard', 'customer-dashboard.html'), link('Products', 'product.html'),
                link('My bookings', 'my-bookings.html', 'active'), link('Profile', 'profile.html'));
            nav.querySelector('.active').setAttribute('aria-current', 'page');
        }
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

    // ---------- Who can see this page ----------
    var blocked = $('bkBlocked'), main = $('bkMain');

    if (!user) {
        blocked.append('Please ', link('login', 'login.html'), ' as a customer to see your bookings.');
        blocked.hidden = false;
        return;
    }
    if (user.role === 'vendor') {
        blocked.append('This page is for customers. Vendors can see requests in ', link('Booking requests', 'vendor-bookings.html'), '.');
        blocked.hidden = false;
        return;
    }
    main.hidden = false;

    // ---------- Status ----------
    var LABEL = { pending: 'Pending', accepted: 'Accepted', declined: 'Declined' };
    var NOTE = {
        pending: 'Waiting for the vendor to respond to your request.',
        accepted: 'The vendor accepted your request.',
        declined: 'The vendor could not accept this request.'
    };

    // Anything the vendor has not accepted or declined is treated as pending
    function statusOf(b) {
        var s = String(b.status || 'pending').toLowerCase();
        if (s === 'accepted' || s === 'accept' || s === 'confirmed' || s === 'approved') return 'accepted';
        if (s === 'declined' || s === 'rejected' || s === 'reject' || s === 'cancelled') return 'declined';
        return 'pending';
    }

    // ---------- Data ----------
    function myBookings() {
        var all = readJSON(BOOKINGS_KEY, []);
        if (!Array.isArray(all)) all = [];
        return all.filter(function (b) { return b && b.customer === user.username; })
            .sort(function (x, y) { return String(y.createdAt).localeCompare(String(x.createdAt)); });
    }

    function removeBooking(id) {
        var all = readJSON(BOOKINGS_KEY, []);
        if (!Array.isArray(all)) return;
        var next = all.filter(function (b) {
            return !(b && b.id === id && b.customer === user.username);
        });
        try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next)); }
        catch (e) { /* storage full or blocked */ }
        render();
    }

    // ---------- Render ----------
    var listEl = $('bkList');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.bk-tab'));
    var filter = 'all';

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }

    function fact(label, value) {
        var d = el('div');
        d.append(el('dt', null, label), el('dd', null, value));
        return d;
    }

    function buildCard(b) {
        var st = statusOf(b);
        var card = el('article', 'booking-card status-' + st);

        var head = el('div', 'bk-head');
        var left = el('div');
        left.append(el('h3', null, b.animal || 'Animal'), el('p', 'bk-id', 'Booking ID: ' + b.id));
        head.append(left, el('span', 'badge-status badge-' + st, LABEL[st]));

        var grid = el('dl', 'bk-grid');
        grid.append(
            fact('Quantity', b.qty),
            fact('Pickup date', niceDate(b.pickup)),
            fact('Total', money(b.total)),
            fact('Advance (20%)', money(b.advance)),
            fact('Vendor', b.vendor || '-'),
            fact('Requested on', niceDate(b.createdAt))
        );

        card.append(head, grid, el('p', 'bk-note', NOTE[st]));

        // Remove button only for pending bookings
        if (st === 'pending') {
            var actions = el('div', 'bk-actions');
            var rm = el('button', 'btn btn-danger', 'Remove');
            rm.type = 'button';
            rm.addEventListener('click', function () {
                if (window.confirm('Remove this booking request?')) removeBooking(b.id);
            });
            actions.appendChild(rm);
            card.appendChild(actions);
        }
        return card;
    }

    function render() {
        var all = myBookings();
        var counts = { all: all.length, pending: 0, accepted: 0, declined: 0 };
        all.forEach(function (b) { counts[statusOf(b)]++; });
        $('cAll').textContent = counts.all;
        $('cPending').textContent = counts.pending;
        $('cAccepted').textContent = counts.accepted;
        $('cDeclined').textContent = counts.declined;

        var shown = all.filter(function (b) { return filter === 'all' || statusOf(b) === filter; });

        var frag = document.createDocumentFragment();
        shown.forEach(function (b) { frag.appendChild(buildCard(b)); });
        listEl.textContent = '';
        listEl.appendChild(frag);

        var empty = $('bkEmpty');
        empty.hidden = shown.length !== 0;
        $('bkEmptyText').textContent = all.length === 0
            ? 'You have no bookings yet.'
            : 'No ' + filter + ' bookings.';
    }

    tabs.forEach(function (t) {
        t.addEventListener('click', function () {
            filter = t.dataset.filter;
            tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
            render();
        });
    });

    // Vendor accepts in another tab -> this page updates by itself
    window.addEventListener('storage', function (e) {
        if (e.key === BOOKINGS_KEY) render();
    });
    // Coming back to this tab also refreshes
    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) render();
    });

    render();
})();