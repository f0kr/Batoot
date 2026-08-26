# Batoot 🦆

A cute yellow duck to-do board. Same shape as its sibling project Bloom —
Next.js App Router, Prisma Postgres, Cloudflare R2, one shared password —
with a wall of taped-up photos on top.

## The photo wall

Four frames are taped around the app: one in the sidebar (`pin`) and three in
the strip above the columns (`wall-1…3`). Each ships with a duck drawing and
can be swapped for the user's own picture by clicking it.

Frames are sized in raw pixels and never grow with their contents, so a
swapped-in photo can't shove the board around. Uploads are held to the same
size:

| Slot     | Frame on screen | Picture must be |
| -------- | --------------- | --------------- |
| `pin`    | 190 × 152       | **380 × 304** |
| `wall-1` | 128 × 96        | **256 × 192** |
| `wall-2` | 128 × 96        | **256 × 192** |
| `wall-3` | 128 × 96        | **256 × 192** |

A picture at the exact size uploads as-is. Anything else is offered a centre
crop to that size (`cropToExact` in `src/lib/image.ts`) rather than being
stretched into the frame. "Back to the duck" deletes the row and the blob, and
the built-in drawing returns.

Slots live in `src/lib/photos.ts`; adding one means adding its key to
`PHOTO_SLOT_KEYS` in `src/lib/schemas.ts` too.

## Environment

`.env` holds Batoot's own values — nothing is shared with Bloom. Copy
`.env.example` if you need a fresh one.

| Key | What it is |
| --- | ---------- |
| `STORAGE_DATABASE_URL` | Postgres connection string (Vercel's Prisma integration injects this) |
| `DATABASE_URL` | Optional pooled override; runtime prefers it |
| `DIRECT_URL` | Optional unpooled override for migrations |
| `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Cloudflare R2 credentials |
| `R2_BUCKET` | Bucket name — use a Batoot-only bucket, e.g. `batoot-uploads` |
| `R2_PUBLIC_URL` | Public base URL of that bucket |
| `APP_PASSWORD` | The shared password for the whole app. Unset in production = 503 |

## Running it

```sh
npm install
npm run db:push     # creates Task + Photo
npx prisma db seed  # optional starter tasks
npm run dev
```

Housekeeping: `npm run typecheck`, and `npm run r2:sweep` to list (or
`-- --delete`) blobs no task or frame points at.
