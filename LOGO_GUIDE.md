# Logo Replacement Guide — EURL Moftah Pneus

This platform uses **separate logo files** for each placement so you can customize light-background logos, dark-background logos, and the browser tab icon independently.

---

## 📁 Where Each Logo Lives

| Placement | File Path | Background | Recommended Style |
|---|---|---|---|
| **Client Header (Navbar)** | `frontend/src/assets/logos/logo-header.png` | White (`#FFFFFF`) | Dark/Original logo, transparent PNG |
| **Client Footer** | `frontend/src/assets/logos/logo-footer.png` | Dark (`#111827`) | White / Light-colored logo, transparent PNG |
| **Admin Login Page** | `frontend/src/assets/logos/logo-login.png` | Dark Gradient | White / Light-colored logo, transparent PNG |
| **Admin Dashboard Sidebar** | `frontend/src/assets/logos/logo-admin.png` | Dark (`#111827`) | White / Light-colored or compact icon logo |
| **Browser Tab Icon (Favicon)** | `frontend/public/logo.png` | Browser Tab | Square icon (`512x512` PNG) |

---

## 🔄 How to Replace Any Logo

1. Prepare your logo image in **`.png`** format with a **transparent background**.
2. **Crop tightly** around your logo edges (remove extra empty space above/below the logo).
   > **Tip:** Extra empty space inside a square `1024x1024` image makes the logo look smaller in headers. Cropping tight makes it fill the header cleanly!
3. Rename your file to match the exact target filename in the table above (for example, `logo-header.png`).
4. Copy and **overwrite** the file inside the folder:
   ```
   EURL_Moftah_Pneus/
   └── frontend/
       ├── public/
       │   └── logo.png                     ← Browser tab favicon
       └── src/
           └── assets/
               └── logos/
                   ├── logo-header.png      ← Client Navbar (Header)
                   ├── logo-footer.png      ← Client Footer
                   ├── logo-login.png       ← Admin Login Page
                   └── logo-admin.png       ← Admin Dashboard Sidebar
   ```
5. No code changes are required! Vite automatically reloads the updated image in development (`npm run dev`), and bundles it when building for production (`npm run build`).

---

## 📐 Adjusting Logo Sizes (Optional)

If you want to make a logo bigger or smaller later, open the corresponding file and change the Tailwind height class (`h-*`):

- **Client Header:** `frontend/src/components/common/Navbar.jsx`  
  Change `h-20 sm:h-24` on the `<img>` tag (e.g., `h-24 sm:h-28` to make it larger).
- **Admin Login Page:** `frontend/src/pages/admin/LoginPage.jsx`  
  Change `h-32 sm:h-36` on the `<img>` tag.
- **Client Footer:** `frontend/src/components/common/Footer.jsx`  
  Change `h-16 sm:h-20` on the `<img>` tag.
- **Admin Sidebar:** `frontend/src/layouts/AdminLayout.jsx`  
  Change `h-12` (desktop) or `h-10` (mobile).

---

## 🗺️ Updating Shop Location, Map, Hours & Owner Email

You do **not** need to edit code to change the footer location, Google Maps link, opening/closing hours, or owner email/phone:

1. Log in to `/admin/login`.
2. Open **Site Settings** (`Paramètres du site`) from the sidebar.
3. Update:
   - **Working days, Opening time, and Closing time**
   - **Owner Email** and **Owner Phone**
   - **Displayed Address** and **Google Maps Link** *(paste your exact location link from Google Maps)*
4. Click **Save** — the public footer updates immediately.
