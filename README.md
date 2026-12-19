# UyirSanthai (உயிர் சந்தை)

> Buy goats and other farm animals directly from the farmer. No brokers, no commission.

UyirSanthai is a web platform that connects **customers** with **farmers (vendors)**. Customers browse real animal listings, send a booking request with a small advance, and collect the animal from the farm. Vendors list their animals and accept or decline booking requests.

This is a group project built with plain HTML, CSS and JavaScript.

---

## Features

### For customers
- Browse animal listings with photos, weight and health details
- Send a booking request (quantity, pickup date)
- 20% advance calculated automatically
- Track booking status: **Pending**, **Accepted** or **Declined**
- Filter bookings by status and remove pending requests
- Update profile (username, phone, Gmail, location) and change password

### For vendors
- Vendor dashboard
- Add and manage animal listings
- View booking requests and accept or decline them

### General
- Role-based login (customer / vendor)
- Fully responsive layout (mobile, tablet, desktop)
- Mobile navigation menu
- Accessible markup (ARIA labels, focus styles, reduced-motion support)

---

## How booking works

1. **Choose a goat**: filter by breed, price and distance
2. **Check the details**: photos, video, weight and health certificate
3. **Pay 20% advance**: the goat is reserved for you
4. **Collect at the farm**: pick a time slot and pay the balance there

---

## Tech stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (Flexbox, Grid, CSS variables) |
| Logic | Vanilla JavaScript (ES5/ES6) |
| Storage | Browser `localStorage` / `sessionStorage` |
| Fonts | Google Fonts: Baloo Thambi 2, Mukta Malar |

---

## Project structure

```
UyirSanthai_Group-project/
├── index.html
├── login.html
├── registration.html
├── customer-dashboard.html
├── vendor-dashboard.html
├── product.html
├── add-animal.html
├── vendor-bookings.html
├── my-bookings.html
├── profile.html
├── update-profile.html
├── css/
│   ├── style.css
│   ├── product.css
│   ├── my-bookings.css
│   └── profile.css
├── js/
│   ├── menu.js
│   ├── my-bookings.js
│   └── update-profile.js
└── images/
    └── Home.jpg
```

> Update this tree to match the actual files in the repo.

---

## Getting started

### Run locally

1. Clone the repository
   ```bash
   git clone https://github.com/Sriram-3026/UyirSanthai_Group-project.git
   ```
2. Go into the folder
   ```bash
   cd UyirSanthai_Group-project
   ```
3. Open `index.html` in your browser, or use a local server (recommended):
   - **VS Code**: install the *Live Server* extension, right-click `index.html`, then **Open with Live Server**
   - **Python**:
     ```bash
     python -m http.server 5500
     ```
     then open `http://localhost:5500`

No build step and no dependencies to install.

---

## How data is stored

There is no backend yet. All data is saved in the browser:

| Key | Purpose |
|---|---|
| `uyirsanthai_current_user` | Logged-in user session (`sessionStorage` / `localStorage`) |
| `uyirsanthai_bookings` | All booking requests and their status |
| `uyirsanthai_animals` | Animal listings added by vendors |

Because of this, data is private to each browser and is cleared if the browser storage is cleared.

---

## Pages overview

| Page | Who can use it | Purpose |
|---|---|---|
| `index.html` | Everyone | Landing page |
| `login.html` / `registration.html` | Everyone | Sign in / create account |
| `customer-dashboard.html` | Customer | Customer home |
| `product.html` | Customer, vendor | Browse animals |
| `my-bookings.html` | Customer | Track and manage bookings |
| `vendor-dashboard.html` | Vendor | Vendor home |
| `add-animal.html` | Vendor | Add a new listing |
| `vendor-bookings.html` | Vendor | Accept or decline requests |
| `profile.html` / `update-profile.html` | Logged-in users | View and edit profile |

---

## Future improvements

- Real backend and database (Node.js / Firebase)
- Online advance payment integration
- Distance-based search using maps
- Vet certificate upload and verification
- SMS / email notifications for booking updates
- Tamil language toggle

---

## Team

| Name | Role |
|---|---|
| Sriram | Developer |
| Jeevarathinam | Developer |
| Gokul | Developer |
| Surya | Developer |
| Marphy | Developer |
| Sona | Developer |

---

## License

This project is built for learning purposes. Add a license here if you plan to publish it (for example, MIT).

---

© 2026 UyirSanthai. All animals are straight from the farm to your family.
