Read CLAUDE.md and design/docs/J-claude-code-brief.md, sections 0 to 3. Then read design/docs/G-technical.md, sections 1, 2 and 6.

Set up the project. Nothing visual beyond one test page.

1. Next.js 16 App Router, TypeScript strict, pnpm, the versions in document G pinned exactly.
2. Copy design/tokens/theme.css to styles/theme.css and import it after Tailwind. Copy the four .woff2 files and load them with next/font/local as --font-belleza, --font-brygada and --font-commissioner. Preload the first three only.
3. Folders as in document G, section 2, with the three Supabase client files in place.
4. lib/env.ts: read and check environment variables with Zod. A missing key names itself and says what will not work. The site still starts without payment keys.
5. ESLint, Prettier, Vitest, Playwright at 1440, 834 and 390, axe, GitHub Actions running all of them.
6. A lint rule or test that fails on raw hex colours, `shadow-`, and any `rounded-` other than `rounded-pill` inside components/.
7. PROGRESS.md with the phases as a checklist.

Done when: a page shows "Give your skin an hour" in Belleza on pearl, and CI is green.
