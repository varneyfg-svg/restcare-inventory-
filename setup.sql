-- Rest Care Inventory: schema + seed data
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists items (
  id serial primary key,
  name text not null,
  category text not null,
  unit text not null,
  par_level int not null,
  reorder_threshold int not null,
  supplier text not null
);

create table if not exists counts (
  id serial primary key,
  item_id int not null references items(id),
  quantity int not null,
  counted_by text not null,
  note text,
  counted_at timestamptz not null default now()
);

create table if not exists reorders (
  id serial primary key,
  item_id int not null references items(id),
  quantity int not null,
  priority text not null default 'medium',
  status text not null default 'suggested',
  ordered_at timestamptz,
  received_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists summaries (
  id serial primary key,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists alerts (
  id serial primary key,
  kind text not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- Item catalog (~15 supply items from the 5A design; medication module is out of MVP scope)
insert into items (name, category, unit, par_level, reorder_threshold, supplier) values
('Nitrile gloves (M)',      'PPE',       'box of 100',       10, 4, 'Amazon'),
('Nitrile gloves (L)',      'PPE',       'box of 100',        8, 3, 'Amazon'),
('Adult briefs (M)',        'Incontinence', 'pack of 20',    12, 5, 'Amazon'),
('Adult briefs (L)',        'Incontinence', 'pack of 20',    10, 4, 'Amazon'),
('Disposable bed pads',     'Incontinence', 'pack of 25',     8, 3, 'Amazon'),
('Personal wipes',          'Hygiene',   'pack of 48',       10, 4, 'Costco'),
('Body wash',               'Hygiene',   'bottle',            6, 2, 'Costco'),
('Hand sanitizer',          'Hygiene',   'bottle 12 oz',      8, 3, 'Costco'),
('Paper towels',            'Cleaning',  'roll',             16, 6, 'Costco'),
('Disinfectant spray',      'Cleaning',  'can',               6, 2, 'Costco'),
('Laundry detergent',       'Cleaning',  'jug',               4, 2, 'Costco'),
('Trash bags 13 gal',       'Cleaning',  'box of 45',         5, 2, 'Costco'),
('Acetaminophen (OTC)',     'OTC',       'bottle of 100',     4, 2, 'Pharmacy'),
('Antacid tablets (OTC)',   'OTC',       'bottle of 72',      3, 1, 'Pharmacy'),
('Bandage assortment',      'First aid', 'box',               4, 2, 'Pharmacy');

-- Two weeks of sample counts so the app has history to show on first load.
-- (Your instructor can see real data flowing; replace with real counts as you use it.)
insert into counts (item_id, quantity, counted_by, note, counted_at)
select id, par_level, 'Setup', null, now() - interval '14 days' from items;

insert into counts (item_id, quantity, counted_by, note, counted_at) values
(1, 3,  'Setup', 'going fast this week', now() - interval '7 days'),
(2, 6,  'Setup', null, now() - interval '7 days'),
(3, 4,  'Setup', 'almost out of mediums', now() - interval '7 days'),
(4, 8,  'Setup', null, now() - interval '7 days'),
(5, 5,  'Setup', null, now() - interval '7 days'),
(6, 7,  'Setup', null, now() - interval '7 days'),
(7, 5,  'Setup', null, now() - interval '7 days'),
(8, 6,  'Setup', null, now() - interval '7 days'),
(9, 10, 'Setup', null, now() - interval '7 days'),
(10, 4, 'Setup', null, now() - interval '7 days'),
(11, 3, 'Setup', null, now() - interval '7 days'),
(12, 4, 'Setup', null, now() - interval '7 days'),
(13, 3, 'Setup', null, now() - interval '7 days'),
(14, 2, 'Setup', null, now() - interval '7 days'),
(15, 3, 'Setup', null, now() - interval '7 days');
