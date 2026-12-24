# Progress — Inkubify Phase 1 (Sign-up & Founder Profile)

_Last updated: 2026-11-30_

## Current status
**Phase:** 1 — Sign-up, authentication, and founder profile  
**Current milestone:** Phase 1 complete locally (UI polish, cross-tab verification, 3-6-3 responsive profile grid, and `preferred_language` removal)  
**Repository:** `AsmaJavaid0/Inkubify`, working tree holds uncommitted Phase 1 updates ready for commit and hosted Supabase sync  
**Database status:** Migrations `0001`–`0007` plus new `0008_remove_preferred_language.sql` and `supabase/seed.sql` must be applied/synced in the hosted Supabase project.  
**Verification status:** All automated backend (`pytest`: 17 passed, `ruff`: clean) and frontend (`vitest`: 18 passed, `nuxt typecheck`: 0 errors, `eslint`: 0 errors, `nuxt build`: succeeded) checks pass after the latest edits.

## Completed in this session
- [x] Polished split-panel `/login` and `/signup` UI (`AuthSplitCard.vue`, `LoginForm.vue`, `SignUpForm.vue`) with `/brand/Background.png`, transparent `/brand/Inkubify.png` (`AppLogo.vue`), golden borders/icons, enlarged card height without clipping, and red error alerts/toasts.
- [x] Added cross-tab verification sync (`utils/authSync.ts`) so clicking an email confirmation link triggers session hydration and profile-creation redirection in the original `/verify-email` tab instead of opening a duplicate onboarding view in the email tab.
- [x] Guarded duplicate-account signups (`identities: []`) and mapped Supabase email quota (`over_email_send_rate_limit`) and SMTP failures to clear error messages (`useAuthActions.ts`, `errors.ts`).
- [x] Applied `/brand/background2.png` (`.bg-wave-backdrop`) with top-left `AppLogo` across all non-login/signup pages (`auth.vue`, `onboarding.vue`, `default.vue`, `welcome.vue`, `index.vue`) and unified `verify-email` / `confirm` onto `layouts/auth.vue`.
- [x] Made the background and header static (`overflow-hidden` viewport shell + `overflow-y-auto` main scroll area) on profile/dashboard screens and removed the top `Save & continue later` header button from `layouts/onboarding.vue`.
- [x] Updated `/onboarding/profile` and `/profile` to a responsive 12-column grid (`3` left, `6` center, `3` right on `md+`) and aligned internal form step grids (`StepPersonal`, `StepBackground`, `StepSkills`, `StepGoals`, `StepReview`).
- [x] Removed `preferred_language` from onboarding UI, Pinia store, Zod/Pydantic schemas, completion scoring, tests, and docs, and added `supabase/migrations/0008_remove_preferred_language.sql`.
- [x] Verified backend (`pytest`, `ruff`) and frontend (`vitest`, `typecheck`, `lint`, `build`) suites cleanly.

## Remaining work
1. Apply migrations `0001`–`0008` and `supabase/seed.sql` in the hosted Supabase project (`auzcprvfomcolgrshzba`); run `supabase/tests/rls_smoke.sql`.
2. Configure **Custom SMTP** (e.g., Resend or Gmail App Password) and allowlist `http://localhost:3000/auth/confirm` in the Supabase Dashboard so Gmail verification emails bypass Supabase's 2/hour built-in default quota.
3. Confirm `SUPABASE_SERVICE_ROLE_KEY` remains configured only in `apps/api/.env` and never committed or exposed to the browser.
4. Run an end-to-end manual check against hosted Supabase (sign up -> cross-tab email verify -> Step 1–5 profile save -> reload -> onboarding completion).

## Scope notes
- Phase 1 business categories remain E-commerce and Technology-based only (`B2B`/`D2C`/`Dropshipping` and `B2B`/`B2C`).
- Login uses Supabase `email + password`; `username` and `phone_e164` are collected in Onboarding Step 1 and `username` locks on completion.
- `preferred_language` has been removed from Phase 1; age is derived from `date_of_birth`.
- Separate business profile, roadmap generation, milestones, reminders, payments, and social login remain outside Phase 1.

## Session log
### 2026-11-29 — Auth UI polish, cross-tab verification, layout grid & `preferred_language` removal
- Updated `AuthSplitCard.vue`, `LoginForm.vue`, `SignUpForm.vue`, `BaseToast.vue`, and Tailwind functional color RGB variables (`main.css`, `tailwind.config.ts`) for `/brand/Background.png`, transparent `Inkubify.png`, larger non-clipping auth card (`700px × 940px`), and red error messages.
- Implemented cross-tab verification synchronization (`utils/authSync.ts`) across `/verify-email` and `/auth/confirm`, plus duplicate-signup (`identities: []`) and email rate-limit/SMTP error handling (`useAuthActions.ts`, `errors.ts`).
- Unified all non-login/signup layouts onto `/brand/background2.png` (`.bg-wave-backdrop`) inside `layouts/auth.vue`, `layouts/onboarding.vue`, `layouts/default.vue`, `welcome.vue`, and `index.vue` with top-left `AppLogo`.
- Removed the top `Save & continue later` button from `layouts/onboarding.vue`, pinned the background/header cleanly while scrolling cards, and converted `/onboarding/profile` and `/profile` to a 3-6-3 centered 12-column responsive grid.
- Removed `preferred_language` across frontend, backend, tests, and docs, and added `supabase/migrations/0008_remove_preferred_language.sql`.

### 2026-11-28 — Email-only auth & onboarding collection of username and mobile number
- Removed `username`, `phone`, and `country` from `SignUpForm.vue` and `signUpSchema`.
- Switched `LoginForm.vue`, `loginSchema`, and `useAuthActions.signIn` to standard Supabase `email + password` login, and removed `/api/v1/auth/login`.
- Updated `0002_profiles.sql`, `0004_rls_policies.sql`, and `0005_new_user_trigger.sql` directly so `username` and `phone_e164` are nullable at sign-up and collected/validated in Step 1.
- Built split-panel sliding authentication card (`AuthSplitCard.vue`) on `/login` and `/signup`.

### 2026-11-27 — Founder profile and username login (superseded by 2026-11-28/29 updates)
- Added migration `0007_founder_profile_expansion.sql` expanding `public.profiles` with address, skills metadata, business interests, and financial/resource fields.
