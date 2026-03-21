-- ═══════════════════════════════════════════════
-- Add admin role to profiles
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════

-- 1. Add is_admin column
ALTER TABLE public.profiles ADD COLUMN is_admin boolean DEFAULT false;

-- 2. Set your account as admin (REPLACE with your actual email)
UPDATE public.profiles SET is_admin = true WHERE email = 'YOUR_EMAIL_HERE';

-- 3. Allow admin users to read all profiles (for admin user list)
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
  );
