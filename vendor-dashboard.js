// Vendor dashboard: reads this vendor's animals and bookings from localStorage.
(function () {
  'use strict';
  if (!US.init('vendor-dashboard.html')) return;

  var el = US.el;
  var $ = function (id) { return document.getElementById(id); };
  $('vendorName').textContent = US.vendorName;

  function statusOf(a) { return a.status || 'Live'; }
  function badgeFor(s) { return s === 'Live' ? 'live' : s === 'Paused' ? 'paused' : 'sold'; }

  function renderRequests(pending) {
    var box = $('pendingList');
    box.textContent = '';
    pending.slice(0, 4).forEach(function (b) {
      var li = el('li', 'mini-item');
      li.append(
        el('strong', null, (b.customerName || b.customer) + ' wants ' + b.qty + ' × ' + b.animal),
        el('span', 'sub-text', 'Pickup ' + US.niceDate(b.pickup) + ' · Total ' + US.money(b.total) + ' · Advance ' + US.money(b.advance))
      );
      box.appendChild(li);
    });
    $('pendingEmpty').hidden = pending.length !== 0;
    $('pendingMore').hidden = pending.length === 0;
  }

  function buildRow(a) {
    var tr = el('tr');
    var st = statusOf(a);

    var animal = el('td');
    var cell = el('div', 'animal-cell');
    var img = el('img');
    img.src = US.safeImg(a.image); img.alt = ''; img.width = 48; img.height = 48; img.loading = 'lazy';
    var name = el('div');
    name.append(el('strong', null, a.name), el('span', 'sub-text', US.cap(a.category)));
    cell.append(img, name);
    animal.appendChild(cell);

    var price = el('td');
    price.append(US.money(a.price), el('span', 'sub-text', a.unit || 'per animal'));

    var status = el('td');
    status.appendChild(el('span', 'badge-status badge-' + badgeFor(st), st));

    var actions = el('td');
    var row = el('div', 'row-actions');
    var edit = US.link('Edit', 'add-animal.html?edit=' + encodeURIComponent(a.id), 'btn-sm btn-soft');
    row.appendChild(edit);

    if (st !== 'Sold out') {
      var toggle = el('button', 'btn-sm btn-soft', st === 'Live' ? 'Pause' : 'Make live');
      toggle.type = 'button';
      toggle.addEventListener('click', function () {
        try {
          US.updateAnimal(a.id, function (x) { x.status = statusOf(x) === 'Live' ? 'Paused' : 'Live'; });
          render();
        } catch (e) { US.toast('Could not update. Browser storage may be full.', 'error'); }
      });
      row.appendChild(toggle);
    }

    var del = el('button', 'btn-sm btn-no', 'Delete');
    del.type = 'button';
    del.addEventListener('click', function () {
      if (!window.confirm('Delete "' + a.name + '"? Customers will no longer see it.')) return;
      try { US.deleteAnimal(a.id); render(); US.toast('Listing deleted.'); }
      catch (e) { US.toast('Could not delete. Try again.', 'error'); }
    });
    row.appendChild(del);
    actions.appendChild(row);

    tr.append(animal, price, el('td', null, a.quantity != null ? a.quantity : '-'), el('td', null, a.location), status, actions);
    return tr;
  }

  function render() {
    var animals = US.myAnimals();
    var bookings = US.myBookings();
    var live = animals.filter(function (a) { return statusOf(a) === 'Live'; });
    var pending = bookings.filter(function (b) { return US.bookingStatus(b) === 'pending'; });
    var accepted = bookings.filter(function (b) { return US.bookingStatus(b) === 'accepted'; });
    var value = live.reduce(function (sum, a) {
      var v = Number(a.price) * Number(a.quantity);
      return sum + (isFinite(v) ? v : 0);
    }, 0);

    $('statLive').textContent = live.length;
    $('statPending').textContent = pending.length;
    $('statAccepted').textContent = accepted.length;
    $('statValue').textContent = US.money(value);
    $('listCount').textContent = animals.length + (animals.length === 1 ? ' listing' : ' listings');

    var frag = document.createDocumentFragment();
    animals.slice().reverse().forEach(function (a) { frag.appendChild(buildRow(a)); });
    $('listingTable').textContent = '';
    $('listingTable').appendChild(frag);
    $('listEmpty').hidden = animals.length !== 0;
    document.querySelector('.v-table').hidden = animals.length === 0;

    renderRequests(pending);
    US.refreshBadge();
  }

  // A customer books in another tab -> dashboard updates by itself
  window.addEventListener('storage', function (e) {
    if (e.key === US.KEYS.bookings || e.key === US.KEYS.animals) render();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });

  render();
})();