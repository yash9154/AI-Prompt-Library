# 🤖 AI Prompt Library

A full-stack web application for creating, organizing, searching, and managing reusable AI prompts. Built with React, TypeScript, Node.js, Express, and MongoDB.

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-blue?logo=tailwindcss)
![Node.js](https://img.shields.io/badge/Node.js-20+-green?logo=nodedotjs)
![MongoDB](https://img.shields.io/badge/MongoDB-8-green?logo=mongodb)

## ✨ Features

### Core Functionality
- **CRUD Operations** — Create, read, update, and delete prompts with form validation
- **Dashboard** — Overview with stats cards (total prompts, favorites, categories count, recently added)
- **Search & Filter** — Debounced search by title/content, filter by category, favorites toggle
- **Sort** — Newest, Oldest, A→Z, Z→A with pinned prompts always on top
- **Categories** — 10 fixed categories: Coding, Marketing, Content Writing, Email, Resume, SQL, Design, Social Media, Productivity, Others

### Prompt Actions
- ⭐ **Favorite/Unfavorite** — Toggle with optimistic UI update
- 📌 **Pin to Top** — Pinned prompts float above all sort orders
- 📋 **Copy to Clipboard** — One-click copy with toast notification
- 📄 **Duplicate** — Clone with "(copy)" appended to title
- 🗑️ **Delete** — Confirmation dialog before deletion

### Advanced Features
- 🔄 **Drag & Drop Reordering** — Reorder prompt cards with `@dnd-kit`
- 📥 **Import / Export** — Import/export prompts as JSON files with validation
- 🌗 **Dark/Light Theme** — Toggle persisted across reloads, no flash on load
- ⌨️ **Keyboard Shortcuts** — `Ctrl+K` to focus search, `Esc` to close modals
- 📱 **Fully Responsive** — Mobile (drawer sidebar), tablet (2-col), desktop (3-col)
- ♿ **Accessible** — Focus trapping in modals, ARIA attributes, keyboard navigation

### Architecture
- **State Management** — Context API + `useReducer` for global state
- **LocalStorage** — Immediate source of truth for instant UI
- **API Sync** — Fire-and-forget backend calls with error toasts on failure
- **Performance** — `React.memo`, `useMemo`, `useCallback`, debounced search

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS v4 |
| State | Context API + useReducer |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Icons | Lucide React |
| HTTP | Axios |
| Toasts | react-hot-toast |

## 📁 Project Structure

```
/client                          # React frontend
  /src
    /components
      /dashboard                 # StatsCards, RecentPrompts
      /prompt-card               # PromptCard, PromptCardActions, DragHandle
      /modals                    # AddEditPromptModal, PromptDetailsModal, DeleteConfirmDialog
      /layout                   # Sidebar, Navbar, ThemeToggle
      /search                   # SearchBar, CategoryFilter, SortDropdown, FavoritesToggle
      /shared                   # Button, Input, Badge, Toast, Spinner
    /context                     # PromptContext, ThemeContext
    /hooks                       # usePrompts, useDebounce, useLocalStorage, useKeyboardShortcuts
    /services                    # api.ts (Axios), storage.ts (LocalStorage)
    /types                       # TypeScript interfaces and types
    /utils                       # exportImport.ts, validation.ts
    App.tsx                      # Main app component
    main.tsx                     # Entry point
/server                          # Express backend
  /src
    /config/db.ts                # MongoDB connection
    /models/Prompt.ts            # Mongoose schema
    /controllers/promptController.ts  # CRUD handlers
    /routes/prompts.ts           # API routes
    server.ts                    # Express app entry
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MongoDB Atlas account (free tier) or local MongoDB instance

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/ai-prompt-library.git
cd ai-prompt-library
```

### 2. Set up the backend
```bash
cd server
npm install

# Create .env file from template
cp .env.example .env
# Edit .env and add your MongoDB connection string
```

**`.env` file:**
```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/prompt-library
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

```bash
# Start the backend server
npm run dev
```

### 3. Set up the frontend
```bash
cd ../client
npm install

# (Optional) Create .env file for custom API URL
cp .env.example .env
```

**`.env` file (optional):**
```
VITE_API_URL=http://localhost:5000/api
```

```bash
# Start the frontend dev server
npm run dev
```

### 4. Open in browser
Navigate to `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/prompts` | Create a new prompt |
| `GET` | `/api/prompts` | List all prompts (supports `?category=`, `?favorite=true`, `?search=`) |
| `GET` | `/api/prompts/:id` | Get a single prompt |
| `PUT` | `/api/prompts/:id` | Update a prompt |
| `DELETE` | `/api/prompts/:id` | Delete a prompt |

### Response Codes
- `201` — Created successfully
- `200` — Success
- `400` — Validation error (missing fields, invalid category)
- `404` — Prompt not found
- `500` — Server error

## 🌐 Deployment

### Frontend (Vercel / Netlify)

1. Push code to GitHub
2. Connect repo to Vercel/Netlify
3. Set build settings:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Root directory:** `client`
4. Add environment variable:
   - `VITE_API_URL` = `https://your-backend-url.onrender.com/api`

This repository supports a single-repo Vercel deployment: the React frontend is built from `client/` and serverless API functions live under `api/`.

Vercel recommended settings:
- Build: automatic via `client/package.json` using `@vercel/static-build`
- Output directory: `client/dist`
- Ensure `MONGODB_URI` is set in Vercel Project Settings

After deployment the app will be available at `https://<your-project>.vercel.app` and the serverless API at `https://<your-project>.vercel.app/api/prompts`.

### Backend (Render / Railway)

1. Connect repo to Render/Railway
2. Set build settings:
   - **Build command:** `npm install && npm run build`
   - **Start command:** `npm start`
   - **Root directory:** `server`
3. Add environment variables:
   - `MONGODB_URI` = your MongoDB connection string
   - `PORT` = `5000` (or auto-assigned)
   - `CLIENT_ORIGIN` = `https://your-frontend-url.vercel.app`

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Focus search bar |
| `Esc` | Close any open modal |

## 🔧 Scripts

### Client
| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | TypeScript check + production build |
| `npm run preview` | Preview production build |

### Server
| Script | Description |
|--------|-------------|
| `npm run dev` | Start with ts-node-dev (hot reload) |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled JavaScript |

## 📝 Known Limitations

- LocalStorage is the primary data source; the backend is synced in the background (fire-and-forget)
- If the backend is unreachable, the app works fully offline using LocalStorage
- Drag & drop order persists to LocalStorage immediately but syncs to the backend asynchronously
- Import validates JSON structure but does not deduplicate by content (only by ID)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
