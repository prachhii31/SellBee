# SellBee: an OLX-style classifieds marketplace

Built with **Next.js 16 (App Router)**, **MongoDB + Mongoose**, **Ant Design 6**, Tailwind CSS 4, Zod and JWT auth.

## Features

- Sign up / log in (bcrypt password hashing, JWT in an httpOnly cookie)
- Post, edit, delete, mark-as-sold and republish ads with up to 8 photos
- Home page with categories and latest ads
- Search by keyword, category, city, price range and condition, with sorting and pagination (all in the URL, so results can be shared)
- Ad detail page with photo gallery, seller card, tap-to-call and view counter
- Wishlist (heart any ad)
- "My ads" dashboard
- Protected pages via `proxy.ts`, plus a real auth check in every API route

## Getting started

```bash
npm install
cp .env.example .env.local   # then set MONGODB_URI and JWT_SECRET
npm run seed                 # inserts the default categories
npm run dev                  # http://localhost:3000
```

You need a MongoDB instance: run one locally, or use a free MongoDB Atlas cluster.

## Folder structure

```
app/                         Routing only: pages, layouts, API route handlers
  (main)/                    Pages with header + footer
    page.tsx                 Home
    search/                  Search + filters
    ads/[id]/                Ad details  (+ edit/)
    post/  my-ads/  wishlist/
  (auth)/                    Centered auth pages: login/, register/
  api/                       REST API (thin: validate → call service → respond)
    auth/  ads/  categories/  wishlist/  upload/  uploads/[name]/
  layout.tsx                 Root layout: Ant Design registry + providers

features/                    Each domain owns its model, validation, logic and UI
  auth/      user.model · auth.schema · auth.service · auth.types · hooks/ · components/
  ads/       ad.model · ads.schema · ads.service · ads.types · hooks/ · components/
  categories/ category.model · categories.service · categories.types · components/
  wishlist/  wishlist.model · wishlist.service · hooks/ · components/

components/                  Shared, feature-agnostic UI
  layout/  header, footer
  ui/      link-button, user-avatar, page-header, page-container, skeletons, icons
  providers.tsx              antd theme, App, Auth + Wishlist context

hooks/                       Shared client hooks
  use-fetch.ts   GET an API route → { data, loading, error, refetch, setData }
  use-action.ts  run a mutation → { run, pending } with success/error toasts

lib/                         Infrastructure
  db.ts           cached Mongoose connection
  session.ts      JWT cookie: createSession / deleteSession / getSessionUserId
  api-handler.ts  apiHandler(): auth + Zod validation + JSON responses for routes
  response.ts     ok() / fail() / handleError() + HttpError
  paginate.ts     paginate(Model, { filter, sort, page, pageSize, populate })
  validation.ts   objectIdSchema, isObjectId, pageSchema, optionalNumber
  api.ts          typed fetch wrapper for Client Components
  storage.ts      image storage (local disk, swappable)
  utils.ts        price/date formatting, serialize()

config/constants.ts          App-wide constants and default categories
scripts/seed-categories.ts   `npm run seed`
proxy.ts                     Redirects signed-out users away from private pages
```

**Conventions**

- `*.model.ts`: Mongoose schema and model
- `*.schema.ts`: Zod validation, shared by the API and the forms' types
- `*.service.ts`: server-only business logic; the only place that talks to the DB
- Route handlers stay thin and never contain business logic
- Server Components call services directly; Client Components go through `lib/api.ts`

## Reusable building blocks

**API route** (auth, validation, errors and the response shape are handled for you):

```ts
export const POST = apiHandler({ auth: true, body: createAdSchema, status: 201 }, ({ userId, body }) =>
  createAd(userId, body),
);
```

**Load data in a Client Component:**

```tsx
const { data, loading, error, refetch, setData } = useFetch<AdDTO[]>("/api/ads/mine");
```

**Run a mutation with toasts and a loading state:**

```tsx
const del = useAction((id: string) => api.delete(`/api/ads/${id}`), { success: "Deleted" });
<Button loading={del.pending} onClick={() => del.run(ad._id)}>Delete</Button>
```

**Paginated list in a service:**

```ts
return paginate<AdDoc, AdDTO>(Ad, { filter, sort: { createdAt: -1 }, page, pageSize: 12, populate });
```

**UI:** `<LinkButton href="/post" type="primary">` (a button that navigates), `<UserAvatar name src />`,
`<PageHeader title extra />`, `<PageContainer>`.

## Notes

- **Image uploads** are saved to `./uploads` and served by `/api/uploads/[name]`. That works on a VPS but not on serverless hosts (e.g. Vercel). For those, replace `saveImage`/`readImage` in `lib/storage.ts` with S3, Cloudinary or Vercel Blob.
- **`cacheComponents` is off** in `next.config.ts`. Ant Design's CSS-in-JS calls `Date.now()` and `Math.random()` while rendering, and Cache Components can't prerender that. Data pages use `await connection()` to render at request time.
- Keep `@ant-design/cssinjs` on the same version that `antd` depends on (`npm ls @ant-design/cssinjs` should show a single version). Otherwise server-rendered styles silently disappear.
