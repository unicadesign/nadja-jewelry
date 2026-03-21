-- ═══════════════════════════════════════════════
-- Add expenses field to orders table
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════

ALTER TABLE public.orders ADD COLUMN expenses jsonb DEFAULT '[]';
