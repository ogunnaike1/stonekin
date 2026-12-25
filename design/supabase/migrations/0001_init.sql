-- STONELABSKIN, first migration. A clinic and spa first, with a small shop beside it.
-- Money is always whole kobo (bigint). Times are timestamptz, shown in Africa/Lagos.
-- Nothing here holds a real price, claim or person: rows are added by the brand.

create extension if not exists btree_gist;
create extension if not exists pgcrypto;
create extension if not exists citext;

create type product_kind   as enum ('single', 'set', 'body', 'tool');
create type publish_state  as enum ('draft', 'live', 'archived');
create type order_state    as enum ('pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded');
create type payment_state  as enum ('started', 'succeeded', 'failed', 'refunded');
create type pay_provider   as enum ('paystack', 'flutterwave');
create type booking_state  as enum ('held', 'confirmed', 'done', 'no_show', 'cancelled');

-- ------------------------------------------------------------------ treatments
create table service_categories (          -- the nine kinds
  id uuid primary key default gen_random_uuid(), slug text not null unique, name text not null, line text not null, cover_path text, sort int not null default 100, is_spa boolean not null default false,
  depth smallint check (depth between 1 and 5),                    -- 1 the surface, 2 outer skin, 3 living skin, 4 deep skin, 5 muscle; null means every depth
  depth_checked_at timestamptz, depth_checked_by text              -- "How deep it works" shows only when the lead practitioner has approved every kind
);
create table services (
  id uuid primary key default gen_random_uuid(), category_id uuid not null references service_categories, slug text not null unique, name text not null, line text not null,
  minutes int not null check (minutes between 10 and 480), tidy_minutes int not null default 10,
  price_kobo bigint check (price_kobo > 0), deposit_kobo bigint check (deposit_kobo > 0),
  steps jsonb not null default '[]',              -- [{"title","minutes","note"}] drives the session drawn to scale
  good_for jsonb not null default '[]', not_for jsonb not null default '[]', prepare jsonb not null default '[]', aftercare jsonb not null default '[]',
  needs_check boolean not null default false,     -- a skin check comes first: visitors are offered that, staff book the treatment itself
  patch_test_hours int check (patch_test_hours > 0),
  resource text,                                  -- the machine or room it needs, when the clinic has only one of it
  state publish_state not null default 'draft', sort int not null default 100,
  constraint deposit_below_price check (deposit_kobo is null or price_kobo is null or deposit_kobo <= price_kobo),
  constraint patch_test_means_a_check check (patch_test_hours is null or needs_check)
);
create table practitioners (id uuid primary key default gen_random_uuid(), name text not null, role text, credentials text, photo_path text, active boolean not null default true);
create table practitioner_services (practitioner_id uuid references practitioners on delete cascade, service_id uuid references services on delete cascade, primary key (practitioner_id, service_id));
create table working_hours (practitioner_id uuid not null references practitioners on delete cascade, weekday int not null check (weekday between 1 and 7), opens time not null, closes time not null check (closes > opens), primary key (practitioner_id, weekday, opens));
create table time_off (id uuid primary key default gen_random_uuid(), practitioner_id uuid references practitioners on delete cascade, during tstzrange not null, reason text);   -- null practitioner closes the clinic

create sequence booking_no start 1001;
create table bookings (                    -- one visit: one person, one deposit, one private link, one or several treatments
  id uuid primary key default gen_random_uuid(), ref text not null unique default ('BKG-' || lpad(nextval('booking_no')::text, 6, '0')),
  manage_token text not null unique default encode(gen_random_bytes(16), 'hex'),
  state booking_state not null default 'held', hold_until timestamptz, first_name text, last_name text, email citext, phone text, remind_whatsapp boolean not null default true,
  created_at timestamptz not null default now(),
  constraint confirmed_has_contact check (state in ('held', 'cancelled') or (first_name is not null and phone is not null))
);
create table booking_items (               -- the treatments in the visit, one after another, each with the person who does it
  id uuid primary key default gen_random_uuid(), booking_id uuid not null references bookings on delete cascade, sort int not null, service_id uuid not null references services, practitioner_id uuid not null references practitioners,
  during tstzrange not null, resource text, live boolean not null default true,                 -- live while the visit is held or confirmed; the trigger below keeps it in step
  name text not null, minutes int not null, price_kobo bigint, deposit_kobo bigint,              -- copied, so an old visit never changes
  unique (booking_id, sort),
  constraint no_double_booking exclude using gist (practitioner_id with =, during with &&) where (live),
  constraint one_of_each_machine exclude using gist (resource with =, during with &&) where (live and resource is not null)
);
create function keep_items_in_step() returns trigger language plpgsql as $$ begin update booking_items set live = new.state in ('held', 'confirmed') where booking_id = new.id; return new; end $$;
create trigger booking_state_changed after update of state on bookings for each row when (old.state is distinct from new.state) execute function keep_items_in_step();
-- health answers live apart from the booking, so staff lists and exports never carry them
create table booking_health_notes (booking_id uuid primary key references bookings on delete cascade, note text not null, consent_at timestamptz not null, delete_after date not null);

-- ------------------------------------------------------------------ the shop
create table products (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name          text not null,
  kind          product_kind not null default 'single',
  layer         smallint check (layer between 1 and 5),            -- 1 cleanse, 2 prepare, 3 treat, 4 seal, 5 protect; null for sets and tools
  type_line     text not null,                                     -- "Gel wash for face and neck"
  summary       text,                                              -- two sentences, no promises
  benefits      jsonb not null default '[]',
  directions    jsonb not null default '[]',
  ingredients   text,                                              -- full INCI list from the pack
  ingredients_checked_at timestamptz,                              -- the list shows only when this is set
  skin_types    text[] not null default '{}',
  skin_types_checked_at  timestamptz,                              -- the filter and the panel show only when this is set
  nafdac_no     text,
  state         publish_state not null default 'draft',
  sort          int not null default 100,
  seo_title     text, seo_description text,
  created_at    timestamptz not null default now(),
  constraint singles_have_a_layer check (kind <> 'single' or layer is not null),
  constraint live_needs_nafdac    check (state <> 'live' or kind = 'tool' or nafdac_no is not null)
);
create table product_variants (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid not null references products on delete cascade,
  sku            text not null unique,
  size_label     text not null,
  price_kobo     bigint not null check (price_kobo > 0),            -- a zero price can never be saved
  compare_at_kobo bigint,
  stock          int not null default 0 check (stock >= 0),
  is_default     boolean not null default false,
  constraint was_price_is_higher check (compare_at_kobo is null or compare_at_kobo > price_kobo)     -- so a discount badge can never read 0% or minus infinity
);
create unique index one_default_variant on product_variants (product_id) where is_default;
create table product_media (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references products on delete cascade,
  kind text not null check (kind in ('image', 'model', 'plate')), path text not null, alt text not null default '', width int, height int, sort int not null default 0
);
create table set_items (set_id uuid references products on delete cascade, product_id uuid references products, qty int not null default 1 check (qty > 0), primary key (set_id, product_id));

-- ------------------------------------------------------------------ delivery and discounts
create table delivery_zones (
  id uuid primary key default gen_random_uuid(), state text not null, area text not null default '',
  price_kobo bigint not null check (price_kobo >= 0), days_min int not null, days_max int not null check (days_max >= days_min), active boolean not null default true, unique (state, area)
);
create table discounts (
  code citext primary key, percent int check (percent between 1 and 90), amount_kobo bigint check (amount_kobo > 0), min_subtotal_kobo bigint not null default 0,
  starts_at timestamptz, ends_at timestamptz, max_uses int, uses int not null default 0, constraint one_kind check (num_nonnulls(percent, amount_kobo) = 1)
);

-- ------------------------------------------------------------------ orders
create sequence order_no start 1001;
create table orders (
  id uuid primary key default gen_random_uuid(), ref text not null unique default ('SLS-' || lpad(nextval('order_no')::text, 6, '0')),
  track_token text not null unique default encode(gen_random_bytes(16), 'hex'),                       -- the link in the email; the ref alone never opens an order
  state order_state not null default 'pending', user_id uuid,
  email citext not null, phone text not null, first_name text not null, last_name text not null,
  method text not null check (method in ('door', 'clinic', 'visit')), booking_id uuid references bookings, street text, landmark text, area text, region text,
  subtotal_kobo bigint not null, discount_kobo bigint not null default 0, delivery_kobo bigint not null default 0,
  total_kobo bigint not null generated always as (subtotal_kobo - discount_kobo + delivery_kobo) stored,
  discount_code citext references discounts, whatsapp_updates boolean not null default false, created_at timestamptz not null default now(), paid_at timestamptz,
  constraint door_needs_address check (method <> 'door' or (street is not null and region is not null)),
  constraint visit_needs_booking check (method <> 'visit' or booking_id is not null)
);
create table order_items (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references orders on delete cascade, variant_id uuid not null references product_variants,
  name text not null, size_label text not null, unit_kobo bigint not null, qty int not null check (qty between 1 and 9)      -- name and price are copied so old orders never change
);

-- ------------------------------------------------------------------ payments
create table payments (
  id uuid primary key default gen_random_uuid(), order_id uuid references orders, booking_id uuid references bookings, provider pay_provider not null, provider_ref text not null unique,
  amount_kobo bigint not null check (amount_kobo > 0), state payment_state not null default 'started',
  needs_attention text,                              -- 'paid_twice', 'oversold' or 'slot_gone': money came in but a person must decide what happens next
  raw jsonb, created_at timestamptz not null default now(), settled_at timestamptz,
  constraint pays_for_one_thing check (num_nonnulls(order_id, booking_id) = 1)
);
create table webhook_events (provider pay_provider not null, event_key text not null, received_at timestamptz not null default now(), body jsonb not null, primary key (provider, event_key));

-- ------------------------------------------------------------------ people and content
create table reviews (
  id uuid primary key default gen_random_uuid(), order_item_id uuid unique references order_items, booking_id uuid unique references bookings, rating int not null check (rating between 1 and 5),
  body text not null, display_name text not null, place text, approved_at timestamptz, created_at timestamptz not null default now(),
  constraint review_is_verified check (num_nonnulls(order_item_id, booking_id) = 1)               -- no purchase or visit, no review
);
create table wishlists (user_id uuid not null, product_id uuid not null references products on delete cascade, added_at timestamptz not null default now(), primary key (user_id, product_id));
create table back_in_stock (variant_id uuid references product_variants on delete cascade, phone text, email citext, created_at timestamptz not null default now(), check (num_nonnulls(phone, email) >= 1));
create table subscribers (email citext primary key, consent_at timestamptz not null default now(), unsubscribe_token text not null unique default encode(gen_random_bytes(16), 'hex'), unsubscribed_at timestamptz);
create table gallery (
  id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('clinic', 'spa', 'treatment', 'product', 'material', 'result')), path text not null, before_path text, alt text not null, caption text,
  service_id uuid references services, sessions int, taken_before date, taken_after date, consent_file text, sort int not null default 100,
  constraint results_need_proof check (kind <> 'result' or (before_path is not null and consent_file is not null and service_id is not null and sessions is not null and taken_before is not null and taken_after is not null))
);
create table faqs (id uuid primary key default gen_random_uuid(), topic text not null, question text not null, answer text not null, sort int not null default 100);
create table site_content (key text primary key, value jsonb not null, updated_at timestamptz not null default now());        -- announcement, story, practitioner, hours, contact, socials, policies, booking_rules {"notice_hours": n}

-- ------------------------------------------------------------------ rules in functions
-- Prices are read here, on the server, from the database. The browser sends ids and quantities, never amounts.
create function create_order(p_items jsonb, p_contact jsonb, p_delivery jsonb, p_code citext default null) returns orders language plpgsql security definer set search_path = public, extensions as $$
declare o orders; sub bigint; ship bigint := 0; off bigint := 0; d discounts; bad text; visit uuid;
begin
  select string_agg(coalesce(p.name, 'an item'), ', ') into bad from jsonb_to_recordset(p_items) as i(variant_id uuid, qty int)
    left join product_variants v on v.id = i.variant_id left join products p on p.id = v.product_id where v.id is null or p.state <> 'live' or i.qty < 1 or v.stock < i.qty;
  if bad is not null then raise exception 'OUT_OF_STOCK: %', bad using errcode = 'P0001'; end if;
  select sum(v.price_kobo * i.qty) into sub from jsonb_to_recordset(p_items) as i(variant_id uuid, qty int) join product_variants v on v.id = i.variant_id;
  if sub is null then raise exception 'EMPTY_BAG' using errcode = 'P0001'; end if;
  if p_delivery->>'method' = 'door' then
    select z.price_kobo into ship from delivery_zones z where z.active and z.state = p_delivery->>'region' and z.area in (coalesce(p_delivery->>'area', ''), '') order by (z.area <> '') desc limit 1;
    if ship is null then raise exception 'NO_DELIVERY: %', p_delivery->>'region' using errcode = 'P0001'; end if;
  end if;
  if p_delivery->>'method' = 'visit' then        -- the visit is named by its private link, never by its number
    select b.id into visit from bookings b join booking_items i on i.booking_id = b.id where b.manage_token = p_delivery->>'visit' and b.state = 'confirmed' and lower(i.during) > now() limit 1;
    if visit is null then raise exception 'NO_VISIT' using errcode = 'P0001'; end if;
  end if;
  if p_code is not null then
    select * into d from discounts where code = p_code and coalesce(starts_at, now()) <= now() and coalesce(ends_at, now()) >= now() and (max_uses is null or uses < max_uses) and min_subtotal_kobo <= sub;
    if not found then raise exception 'BAD_CODE' using errcode = 'P0001'; end if;
    off := least(sub, coalesce(d.amount_kobo, sub * d.percent / 100));
  end if;
  insert into orders (email, phone, first_name, last_name, whatsapp_updates, method, booking_id, street, landmark, area, region, subtotal_kobo, discount_kobo, delivery_kobo, discount_code)
  values (p_contact->>'email', p_contact->>'phone', p_contact->>'first_name', p_contact->>'last_name', coalesce((p_contact->>'whatsapp')::boolean, false), p_delivery->>'method', visit, p_delivery->>'street', p_delivery->>'landmark', p_delivery->>'area', p_delivery->>'region', sub, off, ship, p_code) returning * into o;
  insert into order_items (order_id, variant_id, name, size_label, unit_kobo, qty) select o.id, v.id, p.name, v.size_label, v.price_kobo, i.qty from jsonb_to_recordset(p_items) as i(variant_id uuid, qty int) join product_variants v on v.id = i.variant_id join products p on p.id = v.product_id;
  return o;
end $$;

-- Who does what, if a visit with these treatments started at p_start. One row for each treatment that fits, one after another, with tidy-up time between them.
-- Fewer rows than treatments means it does not fit: somebody is away, busy, or gone home, or the one machine is in use. Every other booking function asks this one, so they can never disagree.
create function plan_visit(p_services uuid[], p_start timestamptz) returns table (ord int, service_id uuid, practitioner_id uuid, during tstzrange, ends timestamptz, resource text) language sql stable security definer set search_path = public, extensions as $$
  with want as (
    select u.ord::int as ord, s.id, s.minutes, s.tidy_minutes, s.resource,
           p_start + make_interval(mins => coalesce(sum(s.minutes + s.tidy_minutes) over (order by u.ord rows between unbounded preceding and 1 preceding), 0)::int) as at
    from unnest(p_services) with ordinality u(id, ord) join services s on s.id = u.id and s.state = 'live'
  ), timed as (
    select w.*, tstzrange(w.at, w.at + make_interval(mins => w.minutes + w.tidy_minutes)) as span, w.at at time zone 'Africa/Lagos' as here from want w
  ), busy as (
    select i.practitioner_id, i.resource, i.during from booking_items i join bookings k on k.id = i.booking_id where i.live and (k.state = 'confirmed' or k.hold_until > now())
  )
  select t.ord, t.id, who.id, t.span, t.at + make_interval(mins => t.minutes), t.resource
  from timed t cross join lateral (
    select p.id from practitioner_services ps join practitioners p on p.id = ps.practitioner_id and p.active
    join working_hours h on h.practitioner_id = p.id and h.weekday = extract(isodow from t.here)
    where ps.service_id = t.id and t.here::time >= h.opens and t.here + make_interval(mins => t.minutes) <= t.here::date + h.closes
      and not exists (select 1 from busy b where b.practitioner_id = p.id and b.during && t.span)
      and not exists (select 1 from time_off f where (f.practitioner_id is null or f.practitioner_id = p.id) and f.during && t.span)
    order by (select count(*) from practitioner_services x where x.practitioner_id = p.id and x.service_id = any (p_services)) desc, p.id limit 1     -- the same person for the whole visit, where that is possible
  ) who
  where t.resource is null or not exists (select 1 from busy b where b.resource = t.resource and b.during && t.span);
$$;

-- Free start times for a visit on one Lagos day: one treatment, or up to five in a row.
create function free_slots(p_services uuid[], p_day date, p_step int default 15) returns table (starts timestamptz, ends timestamptz) language sql stable security definer set search_path = public, extensions as $$
  select t.at, v.until
  from (select min(h.opens) as o, max(h.closes) as c from working_hours h join practitioner_services ps on ps.practitioner_id = h.practitioner_id and ps.service_id = p_services[1] where h.weekday = extract(isodow from p_day)) d
  cross join lateral generate_series((p_day + d.o) at time zone 'Africa/Lagos', (p_day + d.c) at time zone 'Africa/Lagos', make_interval(mins => p_step)) as t(at)
  cross join lateral (select count(*) as n, max(x.ends) as until from plan_visit(p_services, t.at) x) v
  where cardinality(p_services) between 1 and 5 and t.at > now() + interval '1 hour' and v.n = cardinality(p_services)
  order by t.at;
$$;

-- Holds the visit for ten minutes. Two people pressing at once cannot both win: the exclusion constraint decides, not the page.
create function hold_slot(p_services uuid[], p_start timestamptz, p_by_staff boolean default false) returns bookings language plpgsql security definer set search_path = public, extensions as $$
declare b bookings; first_check text;
begin
  if not p_by_staff then
    select string_agg(name, ', ') into first_check from services where id = any (p_services) and needs_check;
    if first_check is not null then raise exception 'CHECK_FIRST: %', first_check using errcode = 'P0001'; end if;
  end if;
  delete from bookings b0 where b0.state = 'held' and b0.hold_until <= now() and not exists (select 1 from payments p where p.booking_id = b0.id);
  update bookings set state = 'cancelled' where state = 'held' and hold_until <= now();                       -- a payment had begun, so the row is kept
  if not exists (select 1 from free_slots(p_services, (p_start at time zone 'Africa/Lagos')::date, 5) f where f.starts = p_start) then raise exception 'SLOT_TAKEN' using errcode = 'P0001'; end if;
  insert into bookings (hold_until) values (now() + interval '10 minutes') returning * into b;
  insert into booking_items (booking_id, sort, service_id, practitioner_id, during, resource, name, minutes, price_kobo, deposit_kobo)
  select b.id, v.ord, v.service_id, v.practitioner_id, v.during, v.resource, s.name, s.minutes, s.price_kobo, s.deposit_kobo from plan_visit(p_services, p_start) v join services s on s.id = v.service_id;
  return b;
exception when exclusion_violation then raise exception 'SLOT_TAKEN' using errcode = 'P0001';
end $$;

-- What to charge today for a visit. The server asks here; the browser never sends an amount.
create function deposit_due(p_booking uuid) returns bigint language sql stable security definer set search_path = public as $$ select coalesce(sum(deposit_kobo), 0)::bigint from booking_items where booking_id = p_booking $$;

-- The private link moves or cancels a visit, up to the notice the clinic asks for (site_content, booking_rules, notice_hours). After that it says to call.
create function check_notice(p_booking uuid) returns void language plpgsql stable security definer set search_path = public as $$
declare h numeric := (select (value->>'notice_hours')::numeric from site_content where key = 'booking_rules');
begin if (select min(lower(during)) from booking_items where booking_id = p_booking) < now() + make_interval(mins => (coalesce(h, 24) * 60)::int) then raise exception 'TOO_LATE' using errcode = 'P0001'; end if; end $$;
create function move_visit(p_token text, p_start timestamptz) returns bookings language plpgsql security definer set search_path = public, extensions as $$
declare b bookings; list uuid[];
begin
  select * into b from bookings where manage_token = p_token and state = 'confirmed' for update; if not found then raise exception 'NO_VISIT' using errcode = 'P0001'; end if;
  perform check_notice(b.id); select array_agg(service_id order by sort) into list from booking_items where booking_id = b.id;
  update booking_items set live = false where booking_id = b.id;                                              -- so the visit does not stand in its own way
  if p_start <= now() + interval '1 hour' or (select count(*) from plan_visit(list, p_start)) < cardinality(list) then raise exception 'SLOT_TAKEN' using errcode = 'P0001'; end if;     -- undoes the line above
  update booking_items i set during = v.during, practitioner_id = v.practitioner_id, live = true from plan_visit(list, p_start) v where i.booking_id = b.id and i.sort = v.ord;
  return b;
exception when exclusion_violation then raise exception 'SLOT_TAKEN' using errcode = 'P0001';
end $$;
create function cancel_visit(p_token text) returns bookings language plpgsql security definer set search_path = public, extensions as $$
declare b bookings;
begin
  select * into b from bookings where manage_token = p_token and state = 'confirmed' for update; if not found then raise exception 'NO_VISIT' using errcode = 'P0001'; end if;
  perform check_notice(b.id); update bookings set state = 'cancelled' where id = b.id returning * into b; return b;
end $$;

-- Called by the webhook and by the return page. Safe to call many times: only the first success does anything.
create function settle_payment(p_ref text, p_amount bigint, p_raw jsonb) returns payments language plpgsql security definer set search_path = public, extensions as $$
declare p payments; flag text;
begin
  select * into p from payments where provider_ref = p_ref for update;
  if not found then raise exception 'UNKNOWN_PAYMENT' using errcode = 'P0001'; end if;
  if p.state = 'succeeded' then return p; end if;
  if p_amount <> p.amount_kobo then raise exception 'WRONG_AMOUNT' using errcode = 'P0001'; end if;
  if p.order_id is not null then
    update orders set state = 'paid', paid_at = now() where id = p.order_id and state = 'pending';
    if not found then flag := 'paid_twice';
    else
      if exists (select 1 from order_items i join product_variants v on v.id = i.variant_id where i.order_id = p.order_id and v.stock < i.qty) then flag := 'oversold'; end if;
      update product_variants v set stock = greatest(v.stock - i.qty, 0) from order_items i where i.order_id = p.order_id and i.variant_id = v.id;
      update discounts d set uses = uses + 1 from orders o where o.id = p.order_id and d.code = o.discount_code;
    end if;
  else
    begin      -- the money may land after the ten-minute hold ran out: keep the slot if nobody else has it
      update bookings set state = 'confirmed', hold_until = null where id = p.booking_id and state in ('held', 'cancelled');
      if not found then flag := 'paid_twice'; end if;
    exception when exclusion_violation then flag := 'slot_gone'; end;
  end if;
  update payments set state = 'succeeded', settled_at = now(), raw = p_raw, needs_attention = flag where id = p.id returning * into p;
  return p;
end $$;

-- ------------------------------------------------------------------ who may read what
do $$ declare t text; begin foreach t in array array['products','product_variants','product_media','set_items','delivery_zones','discounts','orders','order_items','service_categories','services','practitioners','practitioner_services','working_hours','time_off','bookings','booking_items','booking_health_notes','payments','webhook_events','reviews','wishlists','back_in_stock','subscribers','gallery','faqs','site_content'] loop execute format('alter table %I enable row level security', t); end loop; end $$;
create policy "live products"      on products           for select using (state = 'live');
create policy "live variants"      on product_variants   for select using (exists (select 1 from products p where p.id = product_id and p.state = 'live'));
create policy "live media"         on product_media      for select using (exists (select 1 from products p where p.id = product_id and p.state = 'live'));
create policy "set contents"       on set_items          for select using (true);
create policy "delivery prices"    on delivery_zones     for select using (active);
create policy "categories"         on service_categories for select using (true);
create policy "live services"      on services           for select using (state = 'live');
create policy "active team"        on practitioners      for select using (active);
create policy "approved reviews"   on reviews            for select using (approved_at is not null);
create policy "gallery"            on gallery            for select using (true);
create policy "faqs"               on faqs               for select using (true);
create policy "site content"       on site_content       for select using (true);
-- orders, bookings, payments, health notes, discounts, subscribers: no public policy at all. Only server code with the service key reaches them.
-- free_slots gives times only, never names. It is the one booking function a visitor may call.
revoke execute on function create_order, plan_visit, hold_slot, deposit_due, check_notice, move_visit, cancel_visit, settle_payment from public;
do $$ begin      -- Supabase also grants new functions to these two roles by default
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke execute on function create_order, plan_visit, hold_slot, deposit_due, check_notice, move_visit, cancel_visit, settle_payment from anon, authenticated;
    grant execute on function create_order, plan_visit, hold_slot, deposit_due, check_notice, move_visit, cancel_visit, settle_payment to service_role;
  end if;
end $$;
