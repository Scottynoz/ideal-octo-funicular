-- Fix critical RLS policy overpermission on subscribers table (if not already fixed)
DROP POLICY IF EXISTS "update_own_subscription" ON public.subscribers;

-- Create properly restricted update policy for subscribers
CREATE POLICY "update_own_subscription" ON public.subscribers
FOR UPDATE
USING (user_id = auth.uid() OR email = auth.email());

-- Clean up any duplicate RLS policies on documents table
DROP POLICY IF EXISTS "Users can view their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can create their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can update their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can delete their own documents" ON public.documents;

-- Ensure user_id is not nullable in critical tables for proper RLS
ALTER TABLE public.documents 
ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE public.projects 
ALTER COLUMN user_id SET NOT NULL;