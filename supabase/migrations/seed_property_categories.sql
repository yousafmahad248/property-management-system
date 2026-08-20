-- Run in the Supabase SQL Editor after the initial schema migration.
-- Safe to run repeatedly: existing categories are not duplicated.

INSERT INTO public.categories (name)
VALUES
  ('Apartment'),
  ('House'),
  ('Studio'),
  ('Condo'),
  ('Commercial'),
  ('Townhouse')
ON CONFLICT (name) DO NOTHING;
