# Yappa Admin

The admin dashboard for Yappa: review reports, browse users, read the audit log, and manage your own account settings. It is a React 19 + Vite + Tailwind 3 app that talks to the Express API in `../server`. Only accounts with the `ADMIN` role can use it.

![Wireframe of the admin dashboard on desktop and on a phone](docs/images/dashboard-layout.svg)

_The picture above is a layout wireframe, not a screenshot._

## Requirements

- Node.js 18 or newer
- The Yappa server running locally or at a deployed API URL
- An account with the `ADMIN` role. The first account ever created is made an admin automatically.

## Setup

```bash
npm install
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`.

```env
VITE_BACKEND_URL=http://localhost:6969
```

`VITE_BACKEND_URL` is the API origin without `/api`. Vite reads `.env` only at startup, so restart `npm run dev` after changing it. `.env` is git-ignored.

On the **server**, set `ADMIN_URL` to this app's origin so CORS allows it, then restart the server:

```env
ADMIN_URL=http://localhost:5174
```

## Run

```bash
npm run dev       # http://localhost:5174 (the client app uses 5173)
npm run build     # production build in dist/
npm run preview   # serve the production build
npm run lint      # ESLint
```

The dev server uses a fixed port (5174) and fails if it is taken, so it never collides with the client app.

## Pages

```mermaid
flowchart LR
  Login["/login"] -->|admin account| Shell
  subgraph Shell["Protected layout (sidebar on desktop, top bar and menu on phones)"]
    Overview["/overview<br/>stat cards"]
    Reports["/reports<br/>review reports"]
    Users["/users<br/>profile cards + modal"]
    Audit["/audit-logs<br/>security events"]
    Features["/features<br/>coming soon"]
    Feedbacks["/feedbacks<br/>coming soon"]
    Settings["/settings<br/>profile, theme, password, server"]
  end
```

| Page | What it does | Server endpoint |
| --- | --- | --- |
| Overview | Totals for users, new users, posts, comments, pending reports, and audit events | `GET /admin/stats` |
| Reports | Filter by status, see the reported post, comment or user with image thumbnails, then Resolve or Dismiss | `GET /reports`, `PATCH /reports/:id` |
| Users | Search users and browse them as profile cards (banner, avatar, info). Click a card for a detail modal, where you can make or remove an admin (not yourself) and mark an unverified user as verified | `GET /admin/users`, `PATCH /admin/users/:id/role`, `PATCH /admin/users/:id/verify` |
| Audit Logs | Page through sign-ins, password changes and other events, filtered by action | `GET /admin/audit-logs` |
| Features | Placeholder: the server has no feature-flag support yet | none |
| Feedbacks | Placeholder: the server does not collect feedback yet | none |
| Settings | Your profile and sign out, light/dark/system theme, change password, and server status and version | `PATCH /user/update-password`, `GET /health` |

### What Resolve and Dismiss do

Both only change the report's status and record who handled it and when (`409` if it was already handled). Neither deletes the reported content, bans a user, or notifies the reporter. You act on the content yourself, then mark the report.

## How sign-in works

```mermaid
sequenceDiagram
  participant You
  participant Admin as Admin app
  participant API as Server
  You->>Admin: Open the dashboard
  Admin->>API: POST /auth/refresh (cookie)
  alt valid cookie and ADMIN role
    API-->>Admin: user + accessToken
    Admin-->>You: Dashboard
  else 401 or 403
    Admin-->>You: Login page
  end
  You->>Admin: Email and password
  Admin->>API: POST /auth/login
  API-->>Admin: user + accessToken
  alt role is not ADMIN
    Admin->>API: POST /auth/logout
    Admin-->>You: "This account does not have admin access."
  end
```

- The access token lives in memory only; the refresh token is the server's HTTP-only cookie.
- On every page load the app tries the refresh cookie first. Only a 401 or 403 signs you out. Network errors and 5xx responses are retried, so a sleeping server does not end your session.
- The access token is refreshed every 10 minutes while the dashboard is open, and again automatically after a 401.
- Hiding pages from non-admins is only a convenience. The server enforces the `ADMIN` role on every admin endpoint.
- On `localhost` the client and admin apps share the same refresh cookie (cookies ignore ports), so signing out of one signs you out of the other. On production they sit on different domains and are independent.

## Responsive layout and theme

- **Desktop and tablet (md and up):** a sticky sidebar. It shows labels from the `lg` breakpoint and icons only below that.
- **Phones:** a top bar with a menu button opens a slide-in navigation drawer. Tables become stacked cards, with each value labelled by its column.
- **Theme:** Light, Dark, or System, saved in `localStorage` (`yappaAdminTheme`). Tailwind uses class-based dark mode (`darkMode: "class"` in `tailwind.config.js`), so **restart `npm run dev` after changing that config**. A stale dev server keeps the old behaviour and the theme buttons appear to do nothing.

## Source structure

```text
src/
├── api/          # axiosInstance.js (token + refresh), auth.js, admin.js
├── components/
│   ├── ui/       # Card, Badge, Select, Table, Pagination, PageHeader, state messages
│   ├── Sidebar.jsx, MobileNav.jsx, MainLayout.jsx, navItems.js
│   ├── ProtectedRoute.jsx, UserModal.jsx, UserStatus.jsx, ImageLightbox.jsx
├── contexts/     # AuthProvider, ThemeProvider (and their context objects)
├── hooks/        # useAuth, useTheme, useFetch
├── pages/        # Login, Overview, Report, User, AuditLog, Feature, Feedback, Settings
├── utils/        # format.js (dates, labels, truncation)
├── App.jsx       # Routes
└── main.jsx      # Providers and entry point
docs/images/      # Layout wireframe
```

### Adding a page

1. Create the page in `src/pages/`.
2. Add a `<Route>` inside the protected layout in `src/App.jsx`.
3. Add an entry to `src/components/navItems.js`. The desktop sidebar and the phone menu both read that list.
4. If it needs data, add a function to `src/api/admin.js` and an admin-only endpoint on the server, and document it in `server/docs/API.md`.

## Deployment

Deploy on Vercel (or any static host) with `VITE_BACKEND_URL` set to the production API origin, for example `https://your-api.onrender.com`. Set `ADMIN_URL` on the server to this app's exact origin, with `https://` and no trailing slash, and redeploy the server. A CORS error that names the admin origin means the server does not have that value yet. The `vercel.json` in this folder rewrites every path to `index.html`, so deep links such as `/reports` load the app.

## Conventions

- Match the existing files: double quotes, semicolons, two-space indent, Tailwind utility classes.
- Components are PascalCase and hooks start with `use`.
- Run `npm run lint` and `npm run build` before committing. There is no automated test setup.
