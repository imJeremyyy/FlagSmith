# Flagsmith

# 🚩 Flagsmith

A clean, browser-based flag designer. Build geographic-style flags from shapes, text, and your own images, then export them as PNG or SVG. Guests can start designing immediately; signing in unlocks unlimited cloud-saved flags.

Built with **Vite**, **vanilla JavaScript (ES modules)**, and **Supabase**.

---

## Features

**Design tools**
- Shapes: rectangle, circle, triangle, star, cross, crescent
- Text with a font menu that opens on hover (8 fonts)
- Image import (PNG, JPEG, SVG, and other browser-readable formats)
- Move, resize from all 8 handles (corners and edges), and rotate with a dedicated handle (hold **Shift** to snap to 15°)
- Fill, outline, outline width, opacity, exact X/Y/size/rotation fields
- Layer list with duplicate, reorder, and delete
- 8 starter presets: horizontal bands, vertical bands, Nordic cross, saltire, disc, triangle hoist, canton stripes, crescent and star
- 5 aspect ratios: 3:2, 2:1, 5:3, 4:3, 1:1
- Quick color palette and background color
- Undo / redo

**Projects and accounts**
- **Guest mode:** up to 3 flags, stored in the browser, with import and export fully available
- **Signed-in mode:** unlimited flags, saved automatically to Supabase
- Guest flags are moved into your account the first time you sign in

**Export and import**
- Instant downloads: PNG (1×, 2×, 4×), SVG, or a project `.json`
- Re-import any project `.json` to continue editing

---

## Tech stack

| Area      | Choice                                   |
| --------- | ---------------------------------------- |
| Build     | Vite 5                                   |
| Language  | JavaScript (ES modules), no framework    |
| Rendering | Inline SVG                               |
| Backend   | Supabase (Auth + Postgres + RLS)         |
| Storage   | `localStorage` for guests, Postgres for accounts |

---

## Getting started

### Prerequisites
- Node.js 18 or newer
- A free [Supabase](https://supabase.com) project (optional for guest-only use)

### 1. Install

```bash
npm install
```

### 2. Set up Supabase

1. Open your project in the Supabase dashboard.
2. Go to **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it. This creates the `flags` table with Row Level Security so users can only access their own rows.
3. Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.

### 3. Configure environment variables

Edit `.env` in the project root:

```env
VITE_SUPABASE_URL="your-project-url"
VITE_SUPABASE_ANON_KEY="your-anon-key"
```

> Use only the **anon** key. Never place the `service_role` key in this app, because everything in a Vite frontend is visible to the browser.

`.env` is git-ignored. `.env.example` documents the expected variables.

### 4. Run

```bash
npm run dev
```

Open the localhost URL printed in the terminal (usually `http://localhost:5173`).

If the keys are missing or still contain the placeholder text, the app runs in guest mode and the sign-in dialog explains that Supabase is not configured.

---

## Scripts

| Command           | Description                      |
| ----------------- | -------------------------------- |
| `npm run dev`     | Start the dev server             |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Project structure

```
flagsmith/
├── index.html                 # Markup only
├── .env / .env.example        # Supabase configuration
├── supabase/
│   └── schema.sql             # Table + Row Level Security policies
└── src/
    ├── main.js                # App boot and event wiring
    ├── styles/main.css        # Theme (light/dark) and layout
    ├── lib/
    │   ├── supabase.js        # Supabase client + "configured" check
    │   ├── storage.js         # Safe localStorage wrapper
    │   └── utils.js           # DOM helpers, escaping, toast
    ├── state/
    │   └── store.js           # Shared state and a tiny event bus
    ├── services/
    │   ├── auth.js            # Sign up / sign in / sign out / session
    │   └── projects.js        # Load, save, create, delete (local or cloud)
    ├── editor/
    │   ├── constants.js       # Ratios, fonts, colors, limits
    │   ├── shapes.js          # Shape geometry and SVG output
    │   ├── render.js          # Canvas rendering and selection handles
    │   ├── layers.js          # Add, duplicate, reorder, delete
    │   ├── presets.js         # Starter flag layouts
    │   ├── history.js         # Undo / redo
    │   └── interactions.js    # Move, resize, rotate pointer logic
    ├── tools/
    │   ├── export.js          # PNG / SVG / JSON export
    │   └── importers.js       # Image and project import (sanitized)
    └── ui/
        ├── panels.js          # Properties, layers, projects, palette
        ├── toolbar.js         # Toolbar, font menu, shortcuts
        └── auth-modal.js      # Sign in / create account dialog
```

---

## How it works

- **Rendering:** each layer is a unit-sized SVG shape scaled and rotated by its own transform. The same SVG string powers the editor, SVG export, and PNG export (drawn onto a canvas).
- **State:** a single shared object plus a small event bus (`render`, `save`, `auth`, `needAuth`) keeps modules decoupled without a framework.
- **Persistence:** saves are debounced. Guests write to `localStorage` (`flagsmith:guest`); signed-in users upsert to the `flags` table.
- **Guest limit:** enforced when creating or importing a flag. At 3 flags, the sign-up dialog opens.

### Database

| Column       | Type          | Notes                               |
| ------------ | ------------- | ----------------------------------- |
| `id`         | `uuid`        | Primary key, generated client-side  |
| `user_id`    | `uuid`        | Defaults to `auth.uid()`            |
| `name`       | `text`        | Flag name                           |
| `data`       | `jsonb`       | `{ ratio, bg, layers }`             |
| `updated_at` | `timestamptz` | Used to sort the project list       |

Row Level Security policies restrict select, insert, update, and delete to the owning user.

---

## Keyboard shortcuts

| Shortcut                     | Action             |
| ---------------------------- | ------------------ |
| `Ctrl/Cmd + Z`               | Undo               |
| `Ctrl/Cmd + Shift + Z` / `Y` | Redo               |
| `Delete` / `Backspace`       | Delete selected layer |
| `Shift` while rotating       | Snap to 15° steps  |

---

## Security notes

- Row Level Security is enabled; the anon key alone cannot read other users' flags.
- Imported project files are sanitized: colors, numbers, fonts, and image data URLs are validated, and all text is escaped before rendering.
- Keep `.env` out of version control and never ship the `service_role` key.

---

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| "Supabase keys are not set" | Fill in `.env` and restart `npm run dev` (Vite reads env files at startup). |
| Sign-up says to check your email | Email confirmation is on in Supabase. Confirm the email, then sign in, or disable it under **Authentication → Providers → Email**. |
| "Cloud save failed" | Make sure `supabase/schema.sql` was run and you are signed in. |
| "Browser storage is full" | Guest storage is limited. Remove large imported images or old flags, or sign in. |

---

## Roadmap ideas

- Port to React + TypeScript
- Shareable public links for flags
- More shapes (rays, chevrons, stripes with patterns)
- Snap-to-grid and alignment guides

---

## License

GITHUB
© Jeremy 2026
### STILL IN ALPHA PRODUCTION
v0.31