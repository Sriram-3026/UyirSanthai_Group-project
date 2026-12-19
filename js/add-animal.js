// Add or edit an animal. Saves into uyirsanthai_animals, the list the product page shows.
(function () {
  'use strict';
  if (!US.init('add-animal.html')) return;

  var $ = function (id) { return document.getElementById(id); };
  var el = US.el;
  var MAX_IMAGES = 3;
  var BIRDS = ['chicken', 'quail', 'duck'];

  var editId = new URLSearchParams(window.location.search).get('edit');
  var existing = null;
  var images = [];
  var unitTouched = false;

  var msg = $('formMsg');
  function say(text, type) { msg.textContent = text || ''; msg.className = 'form-msg' + (type ? ' ' + type : ''); }

  // ---------- Prefill ----------
  $('phone').value = US.user.phone || '';

  if (editId) {
    existing = US.myAnimals().filter(function (a) { return a.id === editId; })[0] || null;
    if (existing) {
      $('formTitle').textContent = 'Edit animal';
      $('submitBtn').textContent = 'Update animal';
      $('animalName').value = existing.name || '';
      $('category').value = existing.category || '';
      $('price').value = existing.price != null ? existing.price : '';
      $('unit').value = existing.unit || 'per animal';
      $('quantity').value = existing.quantity != null ? existing.quantity : '';
      $('minOrder').value = existing.min || 1;
      $('weight').value = existing.weight && existing.weight !== '-' ? existing.weight : '';
      $('phone').value = existing.phone || $('phone').value;
      $('location').value = existing.location || '';
      $('area').value = existing.area || '';
      $('description').value = existing.about || '';
      images = Array.isArray(existing.images) ? existing.images.slice() : (existing.image ? [existing.image] : []);
      unitTouched = true;
    } else {
      say('That listing was not found, so you can add a new one.', 'error');
      editId = null;
    }
  }

  // Birds are sold per bird, everything else per animal (until the vendor changes it)
  $('category').addEventListener('change', function () {
    if (!unitTouched) $('unit').value = BIRDS.indexOf(this.value) !== -1 ? 'per bird' : 'per animal';
  });
  $('unit').addEventListener('change', function () { unitTouched = true; });

  // ---------- Photos: resized in the browser so localStorage does not fill up ----------
  function resize(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('Could not read ' + file.name)); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error('Could not open ' + file.name)); };
        img.onload = function () {
          var scale = Math.min(1, 900 / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          var ctx = c.getContext('2d');
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.75));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderThumbs() {
    var box = $('thumbs');
    box.textContent = '';
    images.forEach(function (src, i) {
      var t = el('div', 'thumb');
      var im = el('img'); im.src = src; im.alt = 'Photo ' + (i + 1);
      var rm = el('button', 'thumb-x', '×');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove photo ' + (i + 1));
      rm.addEventListener('click', function () { images.splice(i, 1); renderThumbs(); });
      t.append(im, rm);
      box.appendChild(t);
    });
    $('imgHint').textContent = images.length + ' of ' + MAX_IMAGES + ' photos. The first photo is shown on the product page.';
  }

  $('animalImage').addEventListener('change', function () {
    var input = this;
    var files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    say('');
    var room = MAX_IMAGES - images.length;
    if (files.length > room) { say('You can add only ' + MAX_IMAGES + ' photos in total.', 'error'); files = files.slice(0, Math.max(room, 0)); }

    var good = files.filter(function (f) {
      var ok = ['image/jpeg', 'image/png', 'image/webp'].indexOf(f.type) !== -1 && f.size <= 10 * 1024 * 1024;
      if (!ok) say('Use JPG, PNG or WEBP photos under 10 MB.', 'error');
      return ok;
    });

    Promise.all(good.map(resize)).then(function (list) {
      images = images.concat(list);
      renderThumbs();
    }).catch(function (err) { say(err.message, 'error'); });
  });

  renderThumbs();

  // ---------- Save ----------
  $('listingForm').addEventListener('submit', function (e) {
    e.preventDefault();
    say('');

    var name = $('animalName').value.trim();
    var category = $('category').value;
    var price = Number($('price').value);
    var quantity = Number($('quantity').value);
    var minOrder = Number($('minOrder').value);
    var location = $('location').value.trim();
    var area = $('area').value.trim();
    var phone = $('phone').value.trim();

    var problem = null, field = null;
    if (!name) { problem = 'Enter the animal name.'; field = 'animalName'; }
    else if (!category) { problem = 'Choose a category.'; field = 'category'; }
    else if (!isFinite(price) || price <= 0) { problem = 'Enter a valid price.'; field = 'price'; }
    else if (!Number.isInteger(quantity) || quantity < 1) { problem = 'Quantity must be a whole number, 1 or more.'; field = 'quantity'; }
    else if (!Number.isInteger(minOrder) || minOrder < 1 || minOrder > quantity) { problem = 'Minimum order must be between 1 and the quantity available.'; field = 'minOrder'; }
    else if (!location) { problem = 'Enter the district.'; field = 'location'; }
    else if (phone.replace(/\D/g, '').length < 10) { problem = 'Enter a phone number with at least 10 digits.'; field = 'phone'; }
    if (problem) { say(problem, 'error'); $(field).focus(); return; }

    var status = existing ? (existing.status || 'Live') : 'Live';
    if (status === 'Sold out') status = 'Live';          // restocked

    var record = {
      id: existing ? existing.id : 'an-' + Date.now().toString(36),
      category: category,
      name: name,
      weight: $('weight').value.trim() || '-',
      location: location,
      area: area,
      price: price,
      unit: $('unit').value,
      min: minOrder,
      max: quantity,
      quantity: quantity,
      vendor: US.vendorName,
      vendorId: US.uid,
      vendorPlace: area ? area + ', ' + location : location,
      phone: phone,
      about: $('description').value.trim(),
      image: images[0] || '',
      images: images,
      status: status,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    };

    var all = US.list(US.KEYS.animals);
    var idx = -1;
    all.forEach(function (a, i) { if (a && existing && a.id === existing.id) idx = i; });
    if (idx >= 0) all[idx] = record; else all.push(record);

    $('submitBtn').disabled = true;
    try {
      US.save(US.KEYS.animals, all);
    } catch (err) {
      say('Could not save. Browser storage is full: remove a photo or delete an old listing.', 'error');
      $('submitBtn').disabled = false;
      return;
    }
    US.setFlash(idx >= 0 ? 'Animal updated.' : 'Animal added. Customers can see it on the product page now.');
    window.location.href = 'vendor-dashboard.html';
  });
})();