# UtilityHub - Complete MERN Stack Utility Platform

UtilityHub is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) utility platform providing **53 everyday tools** across **Image Tools (12)**, **PDF Tools (12)**, **QR Code Tools (11)**, and **Developer Tools (18)**—all powered by local open-source JavaScript libraries and browser APIs with **zero paid or external APIs**.

---

## Features Overview

- **12 Image Tools** (HTML5 Canvas client-side + optional Sharp server-side): Image Compressor, Resizer, Cropper, JPG to PNG, PNG to JPG, Image to WebP, WebP to PNG, Rotator, Watermark Tool, Passport Photo Maker, Background Color Changer (edge-connected color tolerance replacement), and Metadata Viewer.
- **12 PDF Tools** (`pdf-lib`, `pdfjs-dist`, `JSZip`): Merge PDF, Split PDF (ZIP export), Compress PDF (structural object-stream optimization), Rotate PDF Pages, Delete PDF Pages, Extract PDF Pages, Images to PDF, PDF to Images (ZIP export), Add PDF Watermark, PDF Page Counter, Rearrange PDF Pages, and a transparent library compatibility notice for Protect PDF with Password.
- **11 QR Code Tools** (`qrcode`): URL, Text, Wi-Fi, WhatsApp, Email, Phone Number, Contact/vCard 3.0, Custom QR Design, QR Color Customization, PNG Download, and Vector SVG Download—with customizable colors, size, margin, and error correction levels (L/M/Q/H).
- **18 Developer Tools** (100% local JS): JSON Formatter, JSON Validator, JSON Minifier, Base64 Encoder/Decoder, URL Encoder/Decoder, UUID v4 Generator, Secure Password Generator, HTML/CSS/JS Minifiers, Case Converter, Word Counter, Regex Tester, Timestamp Converter, Color Code Converter (HEX/RGB/HSL), and Line-by-Line Text Diff Checker.
- **Authentication & Dashboards**: JWT authentication (HTTP-only cookie + Bearer fallback), bcrypt password hashing, User Dashboard (profile, favourites, recent tools, usage history, theme preferences), and Admin Dashboard with real backend RBAC (`requireAdmin` middleware) for analytics, user management, tool enable/disable toggles, site settings, and contact inbox.
- **Monetisation-Ready & SEO**: Clean `AdSlot` component (hidden for Pro users or when disabled in Admin), Pricing page with Free vs. Pro limits, dynamic page titles/meta/OG/canonical/JSON-LD, `robots.txt`, and `sitemap.xml`.

---

## Project Structure

```text
UtilityHub/
├── package.json              # Root convenience scripts
├── .gitignore
├── README.md
├── server/                   # Express + MongoDB + Sharp + pdf-lib API
│   ├── .env.example
│   ├── package.json
│   ├── uploads/.gitkeep
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/           # env.js, db.js, plans.js, toolsCatalog.js
│       ├── controllers/      # auth, user, admin, tool, image, pdf, contact
│       ├── middleware/       # auth (JWT + RBAC), upload (Multer), rateLimiter, errorHandler
│       ├── models/           # User, ToolUsage, ToolSetting, SiteSetting, ContactMessage
│       ├── routes/           # Modular REST API routes
│       ├── services/         # Sharp imageService & pdf-lib pdfService
│       └── utils/            # generateToken, sanitize, seed
└── client/                   # React 18 + Vite + Tailwind CSS (JavaScript)
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── public/               # robots.txt, sitemap.xml, favicon.svg
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── components/       # common/, layout/, tools/
        ├── context/          # AuthContext, ThemeContext, ToastContext
        ├── data/             # toolsRegistry.js (all 53 tools + SEO + FAQs)
        ├── hooks/            # useSEO.js, useToolUsage.js
        ├── pages/            # All 16+ pages
        ├── services/         # api.js (Axios client)
        └── utils/            # imageProcessor, pdfProcessor, qrProcessor, devProcessor
```

---

## Running Locally on Windows (Step-by-Step)

### Prerequisites
1. **Node.js 18+ (LTS)** — Download from [nodejs.org](https://nodejs.org/). Verify in PowerShell:
   ```powershell
   node -v
   npm -v
   ```
2. **MongoDB Community Server** (running locally on port `27017`) OR a free **MongoDB Atlas** connection string.
   - If using local MongoDB on Windows, ensure the `MongoDB` Windows Service is running (`Services` -> `MongoDB Server` -> Running).

### 1. Extract and Open the Project
Extract `UtilityHub.zip` to a folder (for example, `C:\Projects\UtilityHub`) and open **PowerShell** inside that folder:
```powershell
cd C:\Projects\UtilityHub
```

### 2. Configure Environment Variables
Create `.env` files from the provided examples:
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```
Open `server\.env` and review:
- `MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/utilityhub`)
- `JWT_SECRET` (set any long random string, 32+ characters)
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (used for the initial admin account seed)

### 3. Install Dependencies
Install root, backend, and frontend packages:
```powershell
npm install
npm run install:all
```

### 4. Seed Default Admin & Tool Settings
Populate the 53 tool settings, site settings, and default admin account in MongoDB:
```powershell
npm run seed
```
Default seeded admin credentials (from `server\.env.example`):
- **Email:** `admin@utilityhub.local`
- **Password:** `ChangeMe123!`

### 5. Start Both Servers
Run backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:
```powershell
npm run dev
```
Or run them in two separate PowerShell terminals:
```powershell
# Terminal 1 (Backend)
cd server
npm run dev

# Terminal 2 (Frontend)
cd client
npm run dev
```
Open **http://localhost:5173** in your browser.

### 6. Production Build (Frontend)
```powershell
npm run build:client
```
The optimized static bundle is generated in `client/dist/`.

---

## Security & Privacy Notes
- Passwords are always hashed with `bcryptjs` (12 salt rounds); plaintext passwords are never stored.
- Admin routes (`/api/admin/*`) strictly enforce both JWT authentication (`protect`) and role verification (`requireAdmin`) on the server.
- Uploaded files for Sharp / server-side PDF endpoints use Multer `memoryStorage` with MIME and file-size validation—files are never saved permanently to disk.
- Rate limiting (`express-rate-limit`), HTTP security headers (`helmet`), CORS origin allowlisting, and NoSQL operator sanitization are enabled by default.
