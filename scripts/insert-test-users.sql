-- Insert test users for admin and guest accounts
INSERT INTO public.users (id, username, email) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'admin', 'admin@gamehub.com'),
  ('00000000-0000-0000-0000-000000000002', 'guest', 'guest@gamehub.com')
ON CONFLICT (username) DO NOTHING;
