-- allow products to exist without any pricing information

alter table public.products
  alter column cost_price drop not null,
  alter column cost_price drop default,
  alter column min_price drop not null,
  alter column min_price drop default,
  alter column max_price drop not null,
  alter column max_price drop default,
  alter column recommended_price drop not null,
  alter column recommended_price drop default;
