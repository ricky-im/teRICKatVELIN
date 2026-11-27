# Forever & Always — Romantic Keepsake & Bioluminescent Night Garden 🌷✨

An interactive romantic keepsake web application featuring an animated **Bioluminescent Bibble Tulip Night Garden**, a multi-photo & video **Memory Lane** (supporting both **Big Milestones** and **Sweet Ordinary Moments**), a **Live Moments Camera Booth**, a **Polaroid Snaps Archive**, and a PIN-protected **Memory Studio** powered by a persistent client-side **IndexedDB** engine.

---

## ✨ Features

- **Animated Blooming Bibble Tulip Garden Hero**: 4-stage blooming tulip animation (stems grow → leaves unfurl → closed buds emerge → petals unfurl into glowing tulip cups with stamens, halo waves, rising fairy sparkles, and interactive canvas fireflies).
- **Our Memory Lane (Big Milestones & Sweet Ordinary Days)**:
  - Filter by **All Moments**, **⭐️ Big Moments**, or **☕️ Sweet Ordinary** moments, plus tag pills and live search.
  - Multi-photo and video (`.mp4`, `.webm`, `.mov`) support with an interactive fullscreen **Lightbox Modal**.
- **Live Moments Camera Booth (`#camera`)**:
  - Live webcam/mobile camera viewfinder with front/back camera toggle, color filters (`Rose`, `Warm`, `Natural`, `Vintage`, `B&W`), keepsake frames (`Polaroid`, `Blush`, `Film`, `Classic`), mood emoji stamps, and fallback device gallery upload.
- **Captured Snaps Polaroid Wall (`#snaps`)**:
  - Polaroid gallery with emoji filtering, sort order toggle, one-click caption copy, and **Downloadable Polaroid Keepsake Card** (`.jpg` rendered with vintage date stamp and handwritten caption).
- **PIN-Protected Memory Studio & Persistent Database (`#admin`)**:
  - Powered by **IndexedDB** (`romantic_db`) for persistent storage across browser restarts without `localStorage` size limits.
  - Create, edit, and curate memories with multiple photos/videos, tags, mood emojis, and locations.
  - **Soft-Delete Trash & Recovery Center** with floating **Undo** toast and one-click restore.
  - Full **Export Database (`.json`)** and **Restore Backup** support.

---

## 🛠️ Prerequisites

Make sure you have the following installed on your machine:

- **[Node.js](https://nodejs.org/)** (version **18.0.0** or higher recommended)
- **npm** (version **9+** — comes bundled with Node.js)

Verify your installation in the terminal:

```bash
node -v
npm -v
```

---

## 🚀 Step-by-Step: Install, Build & Run

### Step 1: Open the Project Directory

Open your terminal and navigate to the project root folder:

```bash
cd "/Users/ricky/Source Code/Romantic"
```

### Step 2: Install Dependencies

Install all required packages (`react`, `framer-motion`, `lucide-react`, `canvas-confetti`, `tailwindcss`, `vite`, `typescript`, etc.):

```bash
npm install
```

### Step 3: Run the Development Server

Start the Vite development server with hot-module reloading (HMR):

```bash
npm run dev
```

- **Local Browser**: Open **[http://localhost:5173](http://localhost:5173)** in Chrome, Safari, or Edge.
- **iPhone / iPad on Same Wi-Fi**: Because Vite is configured with `host: true`, the terminal will also print a **Network URL** (e.g., `http://192.168.x.x:5173`). Open that URL on your phone or iPad to test mobile & tablet layouts directly.

### Step 4: Build for Production

Compile TypeScript (`tsc`) and bundle the optimized production assets into the `dist/` folder:

```bash
npm run build
```

When complete, the production-ready static files will be generated inside `dist/`.

### Step 5: Preview the Production Build Locally

To test the production build locally before deploying:

```bash
npm run preview
```

Then open the preview URL shown in your terminal (default: **[http://localhost:4173](http://localhost:4173)**).

---

## 🔐 How to Use the Memory Studio & Database

1. Click **Studio** in the floating bottom navigation bar (or visit `http://localhost:5173/#admin`).
2. Enter the Studio Passcode:
   - **Default PIN**: `0000`
3. Once unlocked, you can:
   - **Add or Edit Milestones**: Choose between **⭐️ Big Moment (Featured)** or **☕️ Ordinary Moment (Sweet)**, upload multiple photos/videos from your device or paste URLs, and save directly to IndexedDB.
   - **Change PIN & Relationship Start Date**: Click the **Settings** button in the top-right of the Studio header to update your secret PIN or adjust the relationship start date used for the *"Days in Love"* counter.
   - **Backup & Restore**: Click **Export Database (.json)** to download a complete backup of all memories, photos, videos, and snaps, or **Restore Backup** to import a `.json` backup file.
   - **Trash & Recovery Center**: Scroll to the bottom of the Studio page to restore soft-deleted memories/snaps or permanently erase them.

---

## 🌸 Standalone Flower Showcases & High-Resolution Assets

In addition to the main React web application, the repository includes standalone HTML/CSS/JS flower showcases and high-resolution website hero flower assets:

### 1. High-Resolution Flower Assets Showcase (`poc-flower/`)
Contains studio-quality night-garden hero assets for **Bibble Tulip**, **100 Rose Bouquet**, **Baby's Breath**, **Stargazer Lily**, and **Imperial Peony**:
- **Interactive Showcase**: Open `poc-flower/index.html` directly in any browser (or serve via a static server).
  - Use the bottom dock or keys `1`–`5` to switch flowers, key `6` for the **All 5 Grid** view, and key `R` to replay the bloom reveal.
- **Direct Standalone Pages**:
  - `poc-flower/bibble-tulip.html`
  - `poc-flower/100-rose-bouquet.html`
  - `poc-flower/baby-breath.html`
  - `poc-flower/lily.html`
  - `poc-flower/peony.html`
- **Public Website Asset Paths** (available in `public/flowers/` and `poc-flower/assets/`):
  - `/flowers/bibble-tulip.jpg`
  - `/flowers/100-rose-bouquet.jpg`
  - `/flowers/baby-breath.jpg`
  - `/flowers/lily.jpg`
  - `/flowers/peony.jpg`

### 2. Standalone CSS & Canvas Tulip Prototypes
- `flower-animation/index.html`: Pure CSS + Canvas 4-stage blooming Bibble Tulip animation.
- `claude-flower-animation/index.html`: Procedural 2D Canvas blooming Bibble Tulip animation with theme switcher.

---

## 📁 Project Structure

```text
Romantic/
├── index.html                  # Main app HTML entry point
├── package.json                # Scripts and dependencies
├── tailwind.config.js          # Custom fonts, colors, and animations
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite dev server & build config (port 5173)
├── public/
│   └── flowers/                # High-res flower hero assets for the website
│       ├── bibble-tulip.jpg
│       ├── 100-rose-bouquet.jpg
│       ├── baby-breath.jpg
│       ├── lily.jpg
│       └── peony.jpg
├── poc-flower/                 # Standalone showcase for the 5 flower hero assets
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── assets/
├── flower-animation/           # Standalone CSS/Canvas blooming Bibble Tulip prototype
└── src/
    ├── main.tsx                # React DOM mount
    ├── App.tsx                 # Route sync (#home, #camera, #snaps, #admin) & Undo toast
    ├── index.css               # Global Night-Garden theme & polaroid glass styles
    ├── components/
    │   ├── BibbleTulipGarden.tsx  # Full-screen animated Bibble Tulip hero component
    │   ├── BibbleTulipGarden.css  # Scoped 4-stage tulip blooming keyframes
    │   ├── FloatingPetals.tsx     # Ambient floating petals overlay
    │   ├── LightboxModal.tsx      # Fullscreen photo & video lightbox player
    │   ├── MemoryCard.tsx         # Big milestone & ordinary moment cards
    │   └── Navbar.tsx             # Top glass header & floating bottom navigation dock
    ├── context/
    │   └── KeepsakeContext.tsx    # App state & IndexedDB synchronization
    ├── data/
    │   └── mockData.ts            # Default Big & Ordinary milestone moments
    ├── pages/
    │   ├── Home.tsx               # Tulip hero + stats dock + Memory Lane feed
    │   ├── CameraPage.tsx         # Live camera photo booth & snap reviewer
    │   ├── SnapsGallery.tsx       # Captured snaps polaroid wall & card downloader
    │   └── AdminStudio.tsx        # PIN-protected Memory Studio & DB backup/recovery
    ├── services/
    │   └── db.ts                  # IndexedDB persistent storage engine (romantic_db)
    ├── types/
    │   └── index.ts               # TypeScript interfaces
    └── utils/
        ├── imageCompressor.ts     # Image compression & video frame capture
        ├── mediaHelper.ts         # Multi-photo & video upload processor
        └── sound.ts               # Web Audio API camera shutter & chime effects
```
