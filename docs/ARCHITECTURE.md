# Architecture — Inkubify Phase 1

_Last updated: 2026-11-30_

## 1. System Overview

Inkubify is a Pakistan-only founder roadmap platform. Phase 1 covers splash/welcome screens, email+password sign-up and login with cross-tab email verification, password reset, and a 5-step founder profile wizard.

```
┌───────────────────────────┐        ┌──────────────────────────────┐
│  Nuxt 3 web app (apps/web)│        │  Supabase                    │
│                           │ Auth   │  • Auth (email+password)     │
│  pages / components /     ├───────►│  • Postgres + RLS            │
│  composables / stores     │        │  • Storage (avatars bucket)  │
│                           │        └──────────────▲───────────────┘
│                           │  REST + Bearer JWT    │ user JWT (RLS)
│                           ├──────────────────►┌───┴──────────────┐
└───────────────────────────┘                   │ FastAPI          │
                                                │ (apps/api)       │
                                                │ /api/v1/...      │
                                                └──────────────────┘
```

## 2. Folder Map

- `apps/web/` — Nuxt 3 frontend (TypeScript strict, Tailwind CSS, Pinia, VeeValidate + Zod, `@nuxtjs/supabase`).
- `apps/api/` — FastAPI backend (`/api/v1`), Pydantic v2 validation, JWT verification, profile & catalog services.
- `supabase/` — SQL migrations (`0001`–`0008`), skills catalog `seed.sql`, `config.toml`, email templates.
- `docs/` — Living project documentation (`PROGRESS.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `API.md`, `DATABASE.md`, `design/`).

## 3. Auth Flow

1. Sign-up (`full_name`, `email`, `password`), login (`email`, `password`), email verification, password reset, and password updates use Supabase Auth directly.
2. On `signUp`, user metadata (`full_name`, `country_code: 'PK'`) triggers Postgres `handle_new_user()` to insert into `public.profiles` with `username` and `phone_e164` nullable until Step 1 of onboarding. `signUp` also surfaces duplicate confirmed accounts (`identities: []`), email rate limits, and SMTP failures cleanly.
3. Email confirmation sends the user to `/auth/confirm`, which completes PKCE/OTP verification and notifies any open `/verify-email` tab via `utils/authSync.ts` (`BroadcastChannel` + `localStorage` fallback). The original tab hydrates `useSupabaseSession` / `useSupabaseUser` and redirects straight to `/onboarding/profile` (or `/dashboard`) so the user is not forced through a duplicate app tab.
4. For API requests, `useApi.ts` attaches `Authorization: Bearer <access_token>`, refreshing once on `401`.
5. FastAPI verifies the JWT (JWKS or HS256), validates `exp`, `aud == "authenticated"`, and `iss`, and scopes Supabase DB calls to the user's JWT so RLS remains active.

## 4. Profile Wizard Data Flow

- `/onboarding/profile` (`layouts/onboarding.vue`) and `/profile` (`layouts/default.vue`) lock the viewport shell (`overflow-hidden`) with `.bg-wave-backdrop` (`/brand/background2.png`), a fixed top-left `AppLogo`, and a scrollable `<main>` region using a responsive 12-column grid (`col-span-12 md:col-span-6 md:col-start-4` — 3 columns left, 6 center, 3 right).
- On entering `/onboarding/profile`, the profile store loads `GET /api/v1/profiles/me` and `catalog/skills`.
- The wizard contains Personal Information, Education & Background, Skills & Expertise, Business & Resources, and Review & Finish.
- Each step saves through `PATCH /api/v1/profiles/me`; catalog skills use `PUT /api/v1/profiles/me/skills`.
- Avatar upload remains in Supabase Storage (`avatars/{user_id}/avatar.<ext>`).
- Finish calls `POST /api/v1/profiles/me/onboarding/complete`, which re-validates required fields server-side and locks `username`.

### Profile completion calculation (`services/completion.py`)
- Personal information: 25 points (username, mobile number, date of birth, province, city).
- Education/background: 15 points (education, occupation, prior business experience).
- Skills/expertise: 20 points (catalog or custom skills, experience level, availability).
- Business interests: 40 points (business category, compatible model, primary goal, expected timeline).
- Financial/resource details, target audience, address, bio, and external links are optional and do not block completion.
- Age is calculated from date of birth; it is not stored separately.

## 5. Design Tokens and Component Inventory

- Brand tokens: `navy-900` (`#142535`), `navy-700` (`#23384B`), `snow-100` (`#F7F7F7`), `gold-500` (`#C19829`).
- Functional tokens: `danger`, `success`, `warning` (with RGB alpha CSS custom properties `--color-*-rgb`).
- Brand assets & logo: `components/brand/AppLogo.vue` (`sm | md | lg | splash`) rendering `/brand/Inkubify.png`; `/brand/Background.png` on split `/login` and `/signup` cards (`AuthSplitCard.vue`); `/brand/background2.png` (`.bg-wave-backdrop`) on all other screens.
- UI Kit (`components/ui/`): `BaseButton`, `BaseInput`, `BasePasswordInput`, `BasePhoneInput`, `BaseSelect`, `BaseTextarea`, `BaseCheckbox`, `BaseChipSelect`, `BaseStepper`, `BaseAvatarUpload`, `BaseToast`, `FormField`, `SearchableMultiSelect`.

## 6. Route Map and Guard Rules

Handled in `apps/web/middleware/guard.global.ts`:
- Signed out: `/`, `/welcome`, `/signup`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password`, `/auth/confirm`, `/terms`, `/privacy` (else `/login`).
- Signed in, email unverified: `/verify-email`, `/auth/confirm`, `/terms`, `/privacy` (else `/verify-email`).
- Signed in, onboarding incomplete: `/onboarding/profile`, `/auth/confirm`, `/reset-password`, `/terms`, `/privacy` (else `/onboarding/profile`).
- Signed in, onboarding completed: `/dashboard`, `/profile`, `/auth/confirm`, `/reset-password`, `/terms`, `/privacy` (else `/dashboard`).
- Dev-only `/_kit` allowed in `import.meta.dev` mode.

## 7. Environment and Local Development

See root `README.md` and `.env.example` files in root, `apps/web/`, and `apps/api/`.

## 8. Testing Approach

- Frontend unit tests: Vitest (`apps/web/tests/unit/`)
- Frontend E2E smoke test: Playwright (`apps/web/tests/e2e/`)
- Backend unit/API tests: Pytest (`apps/api/tests/`)
- Database RLS smoke check: `supabase/tests/rls_smoke.sql`

## 9. Known Limitations / Tech Debt

- Phase 1 captures founder information, skills, business interests, and available resources. A separate business profile (`/business/*`) remains reserved for Phase 2.
- Hosted Supabase project (`auzcprvfomcolgrshzba`) requires applying `supabase/migrations/0001`–`0008` + `supabase/seed.sql` and setting `SUPABASE_SERVICE_ROLE_KEY` in `apps/api/.env` for live username checks and profile writes.
- Reliable Gmail verification email delivery beyond Supabase's built-in 2/hour limit requires configuring Custom SMTP (e.g., Resend or Gmail App Password) and Redirect URLs (`http://localhost:3000/auth/confirm`) in the Supabase Dashboard.
