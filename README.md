# ⚡ Admin Portal — Certificate Management System

A separate, password-protected admin panel for managing certificate applications.

## 📁 Project Structure

```
admin/
├── backend/          # Node + Express API
│   ├── server.js
│   ├── .env          ← ⚠️ Add your Mongo URI here
│   └── package.json
└── frontend/         # React + Tailwind v4 + Framer Motion
    ├── src/
    │   ├── pages/    LoginPage.jsx, Dashboard.jsx
    │   ├── components/ StatsBar.jsx, ApplicationTable.jsx
    │   ├── context/  AuthContext.jsx
    │   └── api.js
    └── vite.config.js
```

## ⚙️ Setup

### 1. Backend
```bash
cd backend
# Edit .env — set your MONGO_URI and change ADMIN_PASSWORD
npm run dev     # development (auto-restarts)
npm start       # production
```

### 2. Frontend
```bash
cd frontend
npm run dev     # http://localhost:5173
npm run build   # production build → dist/
```

## 🔐 .env (backend)
```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/yourdb
JWT_SECRET=change_this_to_something_long_and_random
ADMIN_PASSWORD=your_secure_password
PORT=5000
```

## 🚀 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/login` | Get JWT token |
| GET | `/api/applications?status=&search=` | List all applications |
| PUT | `/api/approve/:id` | Approve single |
| PUT | `/api/reject/:id` | Reject single |
| PUT | `/api/bulk-approve` | Approve selected (body: `{ids:[]}`) |
| PUT | `/api/bulk-reject` | Reject selected |
| PUT | `/api/auto-approve` | Approve **all** pending |
| DELETE | `/api/applications/:id` | Delete record |

## 🎨 Features
- 🔐 JWT-protected login (8hr session)
- 📊 Live stats: Total / Pending / Approved / Rejected
- 🔍 Real-time search (name, email, course)
- 🎯 Filter tabs (All / Pending / Approved / Rejected)
- ✅ Single approve / reject per row
- 🔥 Bulk select + bulk approve / reject
- ⚡ Auto-approve all pending (one click)
- 🗑️ Delete entries
- 🎞️ Framer Motion animations throughout
- 🌙 Dark glassmorphism UI

## 🚀 Deployment

**Frontend → Vercel**
```bash
cd frontend && npm run build
# Deploy dist/ on Vercel
```

**Backend → Render / Railway**
- Set environment variables from `.env`
- Start command: `npm start`
