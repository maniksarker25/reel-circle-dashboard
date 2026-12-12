# ReelCircle Admin Dashboard

Next.js 14 (App Router) + Ant Design + RTK Query admin panel for the ReelCircle API **v2**
(`backend-v2`, Node/Express). Admin-only: it never exposes mobile-app features.

## Run

```bash
cp .env.example .env.local        # set NEXT_PUBLIC_API_BASE_URL (e.g. http://localhost:7777)
npm ci
npm run dev                       # http://localhost:4000
npm run build && npm start        # production
```

The browser never calls the backend directly: `next.config.mjs` rewrites `/api/proxy/*` to
`${NEXT_PUBLIC_API_BASE_URL}/api/*`, so an HTTPS deployment works against a plain-HTTP backend
and CORS never applies.

## How the API layer works

- `src/redux/api/baseApi.ts` unwraps the v2 envelope `{ success, message, meta, data }` in one
  place: paginated lists become `{ items, meta, ...extras }` (extras = `counts` for
  verifications, `unreadCount` for notifications); everything else becomes the bare `data`.
  A 401 triggers one refresh (`POST /auth/refresh` with `{ refreshToken }`, rotated pair) and a
  replay; non-admin sessions are logged out.
- `src/utils/apiError.ts` reads v2 errors (`message`, `errorSources[{ path, message }]`).
- Every endpoint lives in `src/redux/features/*/…Api.ts`; shapes are in `src/types/` and follow
  `backend-v2/docs/FRONTEND_API_GUIDE.md` Part 4 (camelCase, `_id`, `page`/`limit`, `meta.total`).
- Ids in admin URLs are **profile ids** (`NormalUser._id`), the login account is `account._id`.

## v2 changes worth knowing (2026-12-10 migration)

- Roles are `admin` / `superAdmin`. Changing the admin password invalidates old tokens, so the
  profile page signs the admin out afterwards.
- Reports cover every content type (`/admin/reports`, filter `targetModel`); hide/remove/ban
  resolve all pending reports on that content. Trips and user profiles cannot be removed from a
  report, trips cannot be hidden.
- Posts and trips have no direct admin delete endpoint: moderation goes through reports (the old
  "Remove Post/Trip" buttons only changed local state and were removed).
- Verifications: `/admin/users/:id/verification` returns 404 when the user never submitted one.
- Notifications have no `type` filter and opening one does not mark it read (the UI calls
  `PATCH …/read`).
- Support tickets: server-side `status` filter (`open`, `in_progress`, `resolved`, `closed`);
  there is no single-ticket endpoint, so the detail page reads it from the newest 100 tickets.
- New: About Us CMS page, FAQ `isActive`, dashboard cards (active subscriptions, posts, upcoming
  trips, new posts activity), user "Account & Activity" card, trip members from
  `GET /admin/content/:tripId` (`item.members`).
- Ad CTR / campaign days are computed client-side (v2 removed them from the response).

- **App Version page** (`/app-version`, added 2026-12-12): per-platform minimum (force) and
  latest (optional) version, store link and messages, via `GET /admin/app-version` and
  `PATCH /admin/app-version/:platform`. Raising the minimum asks for confirmation.

## Known gaps

- Not yet clicked through against a running v2 server (typecheck + production build pass).
- `next@14.2.15` has a published security advisory: upgrade to the latest 14.2.x patch.
- ESLint is not configured (`next lint` asks to set it up).
- Support ticket detail can only open tickets among the newest 100 (backend has no
  `GET /admin/cms/support-tickets/:id`).
