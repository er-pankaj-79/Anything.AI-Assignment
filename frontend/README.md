# TaskFlow — Next.js Frontend

A production-grade Next.js 14 frontend for the TaskFlow REST API. Built with TypeScript, Tailwind CSS, and App Router.

---

## Tech Stack

- **Next.js 14** — App Router, Server/Client components
- **TypeScript** — Full type safety
- **Tailwind CSS** — Utility-first styling
- **Axios** — HTTP client with auto token refresh interceptor
- **js-cookie** — Secure token storage
- **react-hot-toast** — Toast notifications
- **lucide-react** — Icon library

---

## Features

- ✅ Login & Registration with JWT
- ✅ Auto token refresh on 401
- ✅ Protected routes (redirect to /auth if no token)
- ✅ Task CRUD — create, edit, delete, filter, search, paginate
- ✅ Role-based UI (admin sees Users + Analytics nav items)
- ✅ Admin: User management (toggle role/status)
- ✅ Admin: Dashboard analytics with progress bars
- ✅ Profile page with account details
- ✅ Responsive — works on mobile and desktop
- ✅ Error messages from API displayed inline

---

## Setup

```bash
# Install dependencies
npm install

# Copy env file
cp .env.local.example .env.local
# Edit NEXT_PUBLIC_API_URL if your backend runs on a different port

# Start development server
npm run dev
```

Open **http://localhost:3000**

Make sure the backend is running on **http://localhost:5000**

---

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx          # Root layout, fonts, Toaster
│   ├── globals.css         # Design system, Tailwind base
│   ├── page.tsx            # Root redirect (/ → /auth or /dashboard)
│   ├── auth/
│   │   └── page.tsx        # Login + Register
│   └── dashboard/
│       ├── layout.tsx      # Sidebar + Topbar layout
│       ├── page.tsx        # Tasks list (main dashboard)
│       ├── profile/
│       │   └── page.tsx    # User profile
│       └── admin/
│           ├── page.tsx    # User management (admin only)
│           └── stats/
│               └── page.tsx # Analytics (admin only)
├── components/
│   └── tasks/
│       ├── TaskCard.tsx    # Individual task card
│       └── TaskModal.tsx   # Create/edit task modal
├── lib/
│   └── api.ts              # Axios instance + auth interceptors
├── types/
│   └── index.ts            # TypeScript interfaces
├── .env.local.example
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

---

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```
