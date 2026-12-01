# Repository Guidelines

The Yappa admin dashboard: a React 19 single-page app built with Vite and Tailwind CSS 3. It is used only by accounts with the `ADMIN` role and talks to the Express API in `../server`.

## Project Structure & Module Organization

- `src/main.jsx` wires the providers (`BrowserRouter`, `ThemeProvider`, `AuthProvider`, toaster); `src/App.jsx` defines the routes.
- `src/pages/` has one file per screen: `Login`, `Overview`, `Report`, `User`, `AuditLog`, `Feature`, `Feedback`, `Settings`. `Feature` and `Feedback` are placeholders because the server has no endpoints for them.
- `src/components/` holds layout (`MainLayout`, `Sidebar`, `MobileNav`, `ProtectedRoute`) and shared UI. `components/ui/` has `Card`, `Badge`, `Select`, `Table`, `Pagination`, `PageHeader`, and state messages. `components/navItems.js` is the single navigation list used by the sidebar and the phone menu.
- `src/api/` has `axiosInstance.js` (in-memory access token, one shared refresh on 401), `auth.js`, and `admin.js` (stats, users, audit logs, reports).
- `src/contexts/` has `AuthProvider` and `ThemeProvider`; hooks are in `src/hooks/` (`useAuth`, `useTheme`, `useFetch`).
- `docs/images/` holds the layout wireframe used by the README.

## Commands

- `npm run dev` - Vite dev server on port 5174 (fixed; it fails if the port is taken)
- `npm run build` - production build in `dist/`
- `npm run lint` - ESLint
- There is no test framework. Run lint and a build for substantive changes.

Needs `VITE_BACKEND_URL` in `.env` (API origin, no `/api`). The server must list this app's origin in `ADMIN_URL`.

## Conventions

- Double quotes, semicolons, two-space indent, Tailwind utility classes. Components PascalCase, hooks `useX`.
- Dark mode is class-based (`darkMode: "class"`); write both light and `dark:` styles. Restart the dev server after changing `tailwind.config.js`.
- Layouts must work on phones: use `md:` breakpoints, and render tables with `Table`, `Tr` and `Td` so they become labelled cards on small screens.
- Fetch data with `useFetch` and the functions in `src/api/admin.js`. Show `LoadingState`, `ErrorState` and `EmptyState` from `components/ui/StateMessage.jsx`.
- Only a 401 or 403 from `/auth/refresh` signs the user out; do not clear the session on network errors or 5xx.
- The server enforces the `ADMIN` role. `ProtectedRoute` is only a convenience; never rely on it for security.
- To add a page: create it in `src/pages/`, add a route in `src/App.jsx`, add an entry to `components/navItems.js`, and add any new endpoint to `server/docs/API.md`.
- Never commit `.env`. Only `VITE_` variables reach the browser, so never put a secret in them.

## Commit messages

Use conventional prefixes: `feat:`, `fix:`, `perf:`, `refactor:`, `style:`, `docs:`, `chore:`. Keep each commit focused.
