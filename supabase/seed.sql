-- sample categories + products for local/first-run testing

insert into public.categories (name, slug) values
  ('Cleansers', 'cleansers'),
  ('Toners', 'toners'),
  ('Serums', 'serums'),
  ('Moisturizers', 'moisturizers'),
  ('Sunscreen', 'sunscreen')
on conflict (slug) do nothing;

insert into public.products (
  name, sku, brand, category_id, description,
  cost_price, min_price, max_price, recommended_price, promo_price, status
)
select
  p.name, p.sku, p.brand, c.id, p.description,
  p.cost_price, p.min_price, p.max_price, p.recommended_price, p.promo_price, 'active'
from (values
  ('Hydrating Facial Cleanser', 'CS-CLN-001', 'CeraVe', 'cleansers',
   'Gentle daily cleanser with hyaluronic acid and ceramides.',
   850.00, 1200.00, 1600.00, 1450.00, null),
  ('Niacinamide 10% + Zinc 1%', 'CS-SER-001', 'The Ordinary', 'serums',
   'Blemish-fighting serum with 10% niacinamide.',
   420.00, 700.00, 1000.00, 850.00, 790.00),
  ('Vitamin C Brightening Serum', 'CS-SER-002', 'L''Oréal', 'serums',
   '15% pure vitamin C for radiance and even tone.',
   1100.00, 1600.00, 2200.00, 1900.00, null),
  ('Moisturizing Lotion PM', 'CS-MOI-001', 'CeraVe', 'moisturizers',
   'Lightweight night lotion with niacinamide.',
   950.00, 1400.00, 1800.00, 1650.00, null),
  ('Mineral Sunscreen SPF 50', 'CS-SUN-001', 'La Roche-Posay', 'sunscreen',
   '100% mineral broad-spectrum SPF 50, invisible finish.',
   1300.00, 1900.00, 2500.00, 2200.00, 2050.00),
  ('Exfoliating Toner 2% BHA', 'CS-TON-001', 'Paula''s Choice', 'toners',
   'Pore-clearing liquid exfoliant with salicylic acid.',
   1250.00, 1800.00, 2400.00, 2100.00, null)
) as p (name, sku, brand, slug, description, cost_price, min_price, max_price, recommended_price, promo_price)
join public.categories c on c.slug = p.slug
on conflict (sku) do nothing;

-- Promote your first account to supervisor after signing up:
--   update public.profiles set role = 'supervisor' where email = 'you@example.com';
