# Parking BM (Parking-Slot-Project)

A static HTML/CSS/JavaScript parking reservation demo with a driver login page, a mostly static driver dashboard/parking layout, and an admin dashboard backed by Firebase Firestore and Firebase Storage (compat SDK). It is **not** a React/Tailwind/Vite app and has no build step.

## Files

| File | Purpose |
| --- | --- |
| `login.html` | Driver entry page. Creates/logs in the browser-local demo account. Links to admin login. |
| `dashboard.html` | Driver dashboard. Mostly static demo content (`Welcome back, John!`, sample stats/charts); the **Parking Layout** button opens the layout page. |
| `parking-layout.html` | Static parking level layout demo (Levels 1-4, slot legend, sample slots). |
| `admin-login.html` | Admin password page. |
| `admin.html` | Admin dashboard: reads Firestore `bookedSlots`, shows booking stats/table, filters/sorts, and deletes bookings. |
| `auth.js` | Driver page guard and logout button. |
| `firebase-config.js` | Firebase compat setup (Firestore + Storage) and helper functions for booked slots and GCash receipts. |
| `parking.css` | Styles. |
| `pictures/` | Image assets. |

## Running locally

There is no `index.html` and no build step, so open `login.html` explicitly (not the folder root). Serve the folder with any static server; this also avoids `file://` quirks with browser storage.

```bash
cd Parking-Slot-Project
python -m http.server 8000
```

Then open `http://localhost:8000/login.html`. A VS Code Live Server on the folder works too. The HTML pages load Firebase compat scripts from the gstatic CDN, so an internet connection is needed. The Firebase project values are currently hardcoded in `firebase-config.js`; replace them with your own Firebase project config if you want to use your own Firestore/Storage backend.

## Demo accounts

### Driver account (browser-local only)

There is no seeded driver account. The first time you submit the form on `login.html`, the app creates a single account in `localStorage` under `parkingbm.userAccount` storing the email and plaintext password. After that, sign-in only succeeds with that same email and password. A session is saved under `parkingbm.userSession`, and `auth.js` redirects protected pages to `login.html` when no session exists. The **Confirm password** field is not validated by the demo auth script.

To reset the driver account, clear the site's local storage in your browser.

### Admin account

Open `admin-login.html` and enter the hardcoded demo password:

- Password: `Admin123`

On success the page sets `sessionStorage.adminAuth = "true"` and redirects to `admin.html`; `admin.html` shows an alert and redirects back to `admin-login.html` if that flag is missing.

## What works

- **Driver login/session:** email + password login, single browser-local account, page guard, and logout button.
- **Dashboard and parking layout:** visual demo pages with sample data; buttons such as **Search & Reserve** and **My Profile** are placeholders, and there is no complete live reservation/checkout flow wired from the driver pages.
- **Admin dashboard:** checks the admin session, loads the Firestore `bookedSlots` collection in real time, displays total booked/available (out of 250 slots), occupancy rate, total revenue, and a booking table with floor filter, sort, Active/Expired status, and delete. Requires your Firestore rules to allow reading and deleting `bookedSlots`; if access fails it shows an error/no bookings state.
- **Firebase helpers (`firebase-config.js`):** `getBookedSlotsFromFirebase()`, `uploadGCashReceipt(slotId, receiptFile)` (uploads to Storage under `gcash-receipts/`), and `saveBookedSlotToFirebase(...)` (writes a booking document to `bookedSlots/{slotId}`). These helpers exist for reuse, but the current static pages do not expose a full booking or payment-verification flow.

## Security and demo limitations

- Authentication is demo-only: the driver password is stored in plaintext in `localStorage`, and the admin password is hardcoded in `admin-login.html`. Neither uses Firebase Authentication, and both can be bypassed by anyone who reads the page source or manipulates browser storage.
- The Firebase client config is public client-side configuration; no Firestore/Storage security rules are included in this repo. Add proper rules and Firebase Auth before any real deployment.
- Driver pages are mostly static mockups; only the admin listing/delete path talks to Firestore.
- Change the hardcoded admin password in `admin-login.html` if you demonstrate the admin page to others, and move authentication server-side for anything beyond a class demo.
