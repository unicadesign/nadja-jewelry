-- Add guest_token column for linking guest orders after signup
-- Run in Supabase SQL Editor

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS guest_token text;
