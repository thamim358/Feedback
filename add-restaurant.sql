-- Add Additional Restaurant (Run this if you already have the database set up)
-- This adds restaurant number 12122 without dropping existing data

-- Check if the restaurant already exists, if not insert it
INSERT INTO public.restaurants (brand_id, number, name, tz)
SELECT 
  '550e8400-e29b-41d4-a716-446655440000'::uuid,
  '12122',
  'Main Street Location',
  'Asia/Riyadh'
WHERE NOT EXISTS (
  SELECT 1 FROM public.restaurants 
  WHERE number = '12122'
);

-- Verify both restaurants exist
SELECT number, name, is_active 
FROM public.restaurants 
ORDER BY number;

-- You should see:
-- 12122 | Main Street Location | true
-- 14994 | Khaldoun Mall Plaza  | true
