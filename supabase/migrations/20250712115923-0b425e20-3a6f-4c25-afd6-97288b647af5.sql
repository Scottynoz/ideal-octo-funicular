-- Fix critical RLS policy overpermission on subscribers table
DROP POLICY IF EXISTS "update_own_subscription" ON public.subscribers;

-- Create properly restricted update policy for subscribers
CREATE POLICY "update_own_subscription" ON public.subscribers
FOR UPDATE
USING (user_id = auth.uid() OR email = auth.email());

-- Clean up duplicate RLS policies on documents table
DROP POLICY IF EXISTS "Users can view their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can create their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can update their own documents" ON public.documents;
DROP POLICY IF EXISTS "Users can delete their own documents" ON public.documents;

-- Keep only the cleaner, standardized policies for documents
-- (The remaining policies use proper auth.uid() checks)

-- Add database constraints for subscription tiers
ALTER TABLE public.subscribers 
ADD CONSTRAINT valid_subscription_tier 
CHECK (subscription_tier IN ('free', 'starter', 'pro', 'premium') OR subscription_tier IS NULL);

-- Add constraint to ensure subscription_end is in the future when subscribed is true
ALTER TABLE public.subscribers 
ADD CONSTRAINT valid_subscription_end 
CHECK (
  (subscribed = false) OR 
  (subscribed = true AND subscription_end > now()) OR 
  (subscribed = true AND subscription_end IS NULL)
);

-- Add constraint for membership tiers in profiles
ALTER TABLE public.profiles 
ADD CONSTRAINT valid_membership_tier 
CHECK (membership_tier IN ('free', 'starter', 'pro', 'premium'));

-- Ensure user_id is not nullable in critical tables for proper RLS
ALTER TABLE public.documents 
ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE public.projects 
ALTER COLUMN user_id SET NOT NULL;