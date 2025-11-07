-- Fix Row Level Security Policy for Responses Table
-- This allows anonymous users to create survey responses

-- IMPORTANT: First, DISABLE RLS temporarily to allow all operations
ALTER TABLE public.responses DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_codes DISABLE ROW LEVEL SECURITY;

-- Drop all existing policies
DROP POLICY IF EXISTS "Public can create responses" ON public.responses;
DROP POLICY IF EXISTS "Allow anonymous response creation" ON public.responses;
DROP POLICY IF EXISTS "Public can update own responses" ON public.responses;
DROP POLICY IF EXISTS "Allow response updates" ON public.responses;
DROP POLICY IF EXISTS "Staff can read all responses" ON public.responses;

DROP POLICY IF EXISTS "Public can create answers" ON public.answers;
DROP POLICY IF EXISTS "Staff can read all answers" ON public.answers;

DROP POLICY IF EXISTS "Public can create validation codes" ON public.validation_codes;
DROP POLICY IF EXISTS "Public can read validation codes" ON public.validation_codes;

-- Re-enable RLS
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_codes ENABLE ROW LEVEL SECURITY;

-- Create new permissive policies for responses
CREATE POLICY "Enable insert for anonymous users"
  ON public.responses
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Enable update for anonymous users"
  ON public.responses
  FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable select for staff"
  ON public.responses
  FOR SELECT
  TO authenticated
  USING (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
    )
  );

-- Create new permissive policies for answers
CREATE POLICY "Enable insert for anonymous users"
  ON public.answers
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Enable select for staff"
  ON public.answers
  FOR SELECT
  TO authenticated
  USING (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
    )
  );

-- Create new permissive policies for validation_codes
CREATE POLICY "Enable insert for anonymous users"
  ON public.validation_codes
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Enable select for anonymous users"
  ON public.validation_codes
  FOR SELECT
  TO public
  USING (true);

-- Verify the policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd
FROM pg_policies
WHERE tablename IN ('responses', 'answers', 'validation_codes')
ORDER BY tablename, cmd;
