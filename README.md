# CareerPilot AI

A student career companion with a working dashboard, five-step onboarding, profile management, career exploration, roadmap checklists, skills, projects, opportunities and mentoring.

## Run locally
Use Bun 1.x and a supported Node runtime:

```sh
bun install
bun run dev
bun run test -- --maxWorkers=2
```
The application uses React 19, TypeScript, TanStack Start, Tailwind CSS v4 and Lovable Cloud. TanStack Start replaces the standalone Express server requested in the original brief to remain compatible with Lovable hosting. Do not install another router.

## Onboarding and profiles
Sign in at `/auth`, then open `/onboarding`. Complete academic information, interests, strengths, preferences and capabilities. Required inputs are checked at each step and again on the server. Certifications are optional; students can enter “None yet”, “0” or “Still exploring” where appropriate. Signed-in draft answers save automatically after a short pause and on Continue; Save draft allows explicit retry. Resume the saved step after reload. `/profile` uses the same wizard to edit answers. Completion redirects to the existing dashboard, showing the student's actual name and education.

The `profiles` table is created automatically at signup. `student_profiles` stores the canonical onboarding answers, saved step and completion status; `career_journeys` stores career progress. All three tables use owner-only row-level security. No anonymous access is granted. Schema changes are applied through Lovable's database migration tools; existing migrations are in `drizzle/migrations`.

## Accounts
Email signup requires confirmation by default. Google and Lovable sign-in are enabled. Forgot password emails lead to the public `/reset-password` page. Email delivery and external social redirects depend on the hosted account configuration.

## Demo
Opening `/` signed out shows a clearly labelled illustrative Arjun profile. Arjun completed Class 10 and is interested in technology, mathematics and problem solving. Demo edits last only for the current visit; no demo profile is copied into a real student's account. Sign in to save privately. Demo opportunities have no fabricated application links or deadlines. Users can add their own opportunities with secure application URLs.

## AI and environment
Gemini guidance uses the installed `@lovable.dev/ai-gateway` SDK with `google/gemini-4-neon`, an available Gemini model. `LOVABLE_API_KEY` is provided as a server-only project secret. Never prefix it with `VITE_` or commit it. Generated request types are in `src/generated/ai-gateway`. Gateway errors preserve student work; signed-out guidance is explicitly illustrative, not an API success.

Cloud provisioning supplies the public browser variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_SUPABASE_PROJECT_ID`. Keep the generated public `.env` in deployment source. Server credentials are platform-managed and must never be printed or copied into source.

## Deployment
Publish from Lovable after checks. The project targets a Worker-compatible server runtime; do not use Node-only native packages or a standalone Express listener. For a Replit development environment, use the same install/dev commands and configure the platform-provided public environment variables and server secrets securely. Production hosting remains Lovable's managed runtime.

## Known scope
Career readiness is roadmap completion, not an aptitude assessment. Opportunities are demo/user-curated, not a verified live feed. Profile drafts require an account for cross-visit persistence. The latest development request prioritises onboarding and preserves the existing dashboard; no marketing redesign is included.
