INSERT INTO categories (name, icon) VALUES
  ('Makanan', 'food'),
  ('Transportasi', 'transport'),
  ('Belanja', 'shopping'),
  ('Hiburan', 'entertainment'),
  ('Kesehatan', 'health'),
  ('Tagihan', 'bills'),
  ('Pendidikan', 'education'),
  ('Lainnya', 'other')
ON CONFLICT (name) DO NOTHING;
