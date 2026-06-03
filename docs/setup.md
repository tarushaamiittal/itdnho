# Setup — It Did Not Happen Overnight

This app is designed for **Next.js 14 + Supabase + Vercel**.

---

## 1) Supabase SQL (run as-is, no edits required)

Open **Supabase → SQL Editor** and run the full script below.

```sql
create extension if not exists pgcrypto;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'is_admin')::boolean, false);
$$;

create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  date_start date not null,
  date_end date null,
  title text not null,
  what_happened text not null,
  why_it_matters text not null,
  preamble_tags text[] not null default '{}',
  institution_tags text[] not null default '{}',
  category_tags text[] not null default '{}',
  sources jsonb not null default '[]'::jsonb,
  confidence text not null check (confidence in ('High', 'Medium', 'Developing')),
  status text not null check (status in ('Published', 'Updated', 'Retracted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint records_sources_is_array check (jsonb_typeof(sources) = 'array')
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  proposed_date date null,
  proposed_title text not null,
  proposed_summary text not null,
  source_urls text[] not null,
  attachment_urls text[] not null default '{}',
  submitter_email text null,
  ingest_type text not null check (ingest_type in ('human', 'auto')),
  status text not null default 'Submitted' check (
    status in (
      'Submitted',
      'Triage',
      'NeedsEvidence',
      'FactChecking',
      'Approved',
      'Rejected',
      'Duplicate',
      'Published'
    )
  ),
  reviewer_notes text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists records_set_updated_at on public.records;
create trigger records_set_updated_at
before update on public.records
for each row execute function public.set_updated_at();

drop trigger if exists submissions_set_updated_at on public.submissions;
create trigger submissions_set_updated_at
before update on public.submissions
for each row execute function public.set_updated_at();

alter table public.records enable row level security;
alter table public.submissions enable row level security;

drop policy if exists records_public_select on public.records;
create policy records_public_select
on public.records
for select
to anon, authenticated
using (true);

drop policy if exists records_admin_insert on public.records;
create policy records_admin_insert
on public.records
for insert
to authenticated
with check (public.is_admin());

drop policy if exists records_admin_update on public.records;
create policy records_admin_update
on public.records
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists submissions_public_insert on public.submissions;
create policy submissions_public_insert
on public.submissions
for insert
to anon, authenticated
with check (true);

drop policy if exists submissions_admin_select on public.submissions;
create policy submissions_admin_select
on public.submissions
for select
to authenticated
using (public.is_admin());

drop policy if exists submissions_admin_update on public.submissions;
create policy submissions_admin_update
on public.submissions
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

revoke delete on public.records from anon, authenticated;
revoke delete on public.submissions from anon, authenticated;
```

---

## 2) Create admin users

In Supabase Auth, create user(s), then set admin metadata:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"is_admin": true}'::jsonb
where email = 'admin@example.com';
```

---

## 3) Environment variables

Set in `.env.local` and Vercel Project Settings:

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
CRON_SECRET=...
```

---

## 4) Local run

```bash
npm install
npm run dev
```

If Supabase vars are missing, the app starts in **demo fallback mode**:
- timeline + record pages render from `data/democracy_records_seed_curated.json`
- admin/auth/write APIs are shown as unavailable instead of crashing

---

## 5) RSS ingestion (MVP)

- Feed list file: `data/feeds.json`
- Format:

```json
{
  "feeds": [
    {
      "name": "Source name",
      "url": "https://example.com/rss.xml",
      "why": "Why this source belongs in archival triage"
    }
  ]
}
```

(Backwards-compatible string URLs are still accepted.)

- Ingestion route: `GET/POST /api/ingest`
- Auth: send `x-cron-secret: <CRON_SECRET>` (or `Authorization: Bearer <CRON_SECRET>`)
- Behavior:
  - imports RSS items into **submissions only**
  - `ingest_type='auto'`
  - `status='Triage'`
  - dedupes by primary URL in `source_urls`
  - never writes to `records`

---

## 6) Vercel deployment

1. Push repo to GitHub.
2. Import in Vercel.
3. Add all environment variables.
4. Deploy.

Vercel Cron is configured in `vercel.json` to call `/api/ingest` on schedule.

---

## 7) Custom domain

1. Vercel → Project → Settings → Domains
2. Add domain and DNS records shown by Vercel
3. Wait for SSL
4. Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
5. Redeploy

---

## 8) Auto-publish column (run after initial schema)

```sql
ALTER TABLE public.submissions
ADD COLUMN IF NOT EXISTS publish_after timestamptz NULL;

COMMENT ON COLUMN public.submissions.publish_after IS
'When set, the record auto-publishes after this timestamp via /api/publish-pending.
Admin can cancel by changing status to Rejected before this time.';

CREATE INDEX IF NOT EXISTS submissions_publish_after_idx
ON public.submissions (publish_after)
WHERE status = ''PendingPublish'';
```
