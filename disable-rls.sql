-- EMERGENCY FIX: Completely Disable RLS for Survey Tables
-- This will allow your app to work immediately
-- Run this in Supabase SQL Editor

-- Disable RLS on all survey-related tables
ALTER TABLE public.responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_codes DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('responses', 'answers', 'validation_codes');

-- You should see rowsecurity = false for all three tables

-- Test: Try to insert a test response
INSERT INTO public.responses (survey_id, restaurant_id, receipt, language)
VALUES (
  '660e8400-e29b-41d4-a716-446655440000',
  (SELECT id FROM public.restaurants WHERE number = '14994' LIMIT 1),
  '{"test": "data"}'::jsonb,
  'en'
)
RETURNING id;

-- If this works, your app will work too!
