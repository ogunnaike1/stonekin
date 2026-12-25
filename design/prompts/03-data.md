Phase 3, the data. Give me a plan first and wait.

Read document G, sections 2 to 5 and 8, and design/supabase/migrations/0001_init.sql. The migration is written and tested. Do not redesign it. If you think something is wrong, say so before changing it.

1. Put it in supabase/migrations and apply it to a local Supabase.
2. Run design/supabase/tests/run.mjs, then port its 33 checks to Vitest against the local database.
3. Generate lib/db.types.ts and add the pnpm db:types script.
4. Storage: a public bucket for pictures, a private one for consent files and client photographs.
5. A seed for development only: nine kinds, a few treatments each, three practitioners with different skills and hours, one laser machine, five products. Every name starts with "Test". It refuses to run when the project is production.
6. Typed read functions in lib/data/: treatments, treatment, spa, results, products, product, site content. Tagged caching for those; none for free times, stock, bookings or orders.
7. Staff roles (staff, owner) checked on the server.

Prove it: signed out, I can read live treatments and products, I can ask for free times, and I get nothing from bookings, booking_items, orders, payments or health notes.
