// Mobile menu toggle
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
}

// Home page search: send animal type and area to the animals page
const searchForm = document.getElementById('searchForm');
if (searchForm) {
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('type').value;
    const area = document.getElementById('area').value.trim();
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (area) params.set('area', area);
    window.location.href = 'pages/animals.html?' + params.toString();
  });
}

