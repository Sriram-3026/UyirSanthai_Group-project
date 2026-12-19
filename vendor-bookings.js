// Vendor booking requests: Accept / Decline writes the new status to localStorage,
// and the customer's My bookings page shows it.
(function () {
  'use strict';
  if (!US.init('vendor-bookings.html')) return;

  var el = US.el;
  var $ = function (id) { return document.getElementById(id); };
  var LABEL = { pending: 'Pending', accepted: 'Accepted', declined: 'Declined' };
  var filter = 'all';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.v-tab'));

  function answer(b, status) {
    if (status === 'declined' && !window.confirm('Decline this request from ' + (b.customerName || b.customer) + '?')) return;
    var r = US.updateBookingStatus(b.id, status);
    if (!r.ok) { US.toast(r.error, 'error'); render(); return; }
    US.toast(status === 'accepted' ? 'Request accepted. The customer can see it now.' : 'Request declined.');
    render();
  }

  function buildRow(b) {
    var st = US.bookingStatus(b);
    var tr = el('tr');

    var cust = el('td');
    cust.append(el('strong', null, b.customerName || b.customer));
    if (b.customerPhone) cust.appendChild(el('span', 'sub-text', b.customerPhone));

    var animal = el('td');
    animal.append(el('strong', null, b.animal), el('span', 'sub-text', 'ID ' + b.id));

    var total = el('td');
    total.append(US.money(b.total), el('span', 'sub-text', 'Advance ' + US.money(b.advance)));

    var status = el('td');
    status.appendChild(el('span', 'badge-status badge-' + st, LABEL[st]));

    var actions = el('td');
    var row = el('div', 'row-actions');
    if (st === 'pending') {
      var ok = el('button', 'btn-sm btn-ok', 'Accept');
      ok.type = 'button';
      ok.addEventListener('click', function () { answer(b, 'accepted'); });
      var no = el('button', 'btn-sm btn-no', 'Decline');
      no.type = 'button';
      no.addEventListener('click', function () { answer(b, 'declined'); });
      row.append(ok, no);
    } else if (st === 'accepted' && b.customerPhone) {
      row.appendChild(US.link('Call customer', 'tel:' + String(b.customerPhone).replace(/[^\d+]/g, ''), 'btn-sm btn-soft'));
    } else {
      row.appendChild(document.createTextNode('-'));
    }
    actions.appendChild(row);

    tr.append(cust, animal, el('td', null, b.qty), el('td', null, US.niceDate(b.pickup)), total,
      el('td', null, US.niceDate(b.createdAt)), status, actions);
    return tr;
  }

  function render() {
    var all = US.myBookings();
    var counts = { pending: 0, accepted: 0, declined: 0 };
    all.forEach(function (b) { counts[US.bookingStatus(b)]++; });
    $('cTotal').textContent = all.length;
    $('cPending').textContent = counts.pending;
    $('cAccepted').textContent = counts.accepted;
    $('cDeclined').textContent = counts.declined;

    var shown = all.filter(function (b) { return filter === 'all' || US.bookingStatus(b) === filter; });
    var frag = document.createDocumentFragment();
    shown.forEach(function (b) { frag.appendChild(buildRow(b)); });
    $('reqBody').textContent = '';
    $('reqBody').appendChild(frag);

    $('reqTable').hidden = shown.length === 0;
    $('reqEmpty').hidden = shown.length !== 0;
    $('reqEmptyText').textContent = all.length === 0
      ? 'No booking requests yet. They will appear here when customers book your animals.'
      : 'No ' + filter + ' requests.';
    US.refreshBadge();
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      filter = t.dataset.filter;
      tabs.forEach(function (x) { x.setAttribute('aria-pressed', String(x === t)); });
      render();
    });
  });

  // A customer books in another tab -> list updates by itself
  window.addEventListener('storage', function (e) { if (e.key === US.KEYS.bookings) render(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });

  render();
})();