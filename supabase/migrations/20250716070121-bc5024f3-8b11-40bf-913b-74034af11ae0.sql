-- Fix remaining search_path security issues for all database functions
CREATE OR REPLACE FUNCTION public.update_modified_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(user_id uuid, max_requests integer, time_window interval)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
    current_request_count INTEGER;
BEGIN
    -- Example rate limit logic
    SELECT COUNT(*) INTO current_request_count
    FROM your_request_table
    WHERE user_id = check_rate_limit.user_id
      AND request_time > NOW() - time_window;
    
    RETURN current_request_count < max_requests;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(user_identifier text, action_type text, max_requests integer DEFAULT 10, time_window_minutes integer DEFAULT 60)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  request_count INTEGER;
BEGIN
  -- This is a placeholder for rate limiting logic
  -- In a real implementation, you'd use a proper rate limiting solution
  RETURN TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(p_user_id uuid, p_action text, p_limit integer, p_window interval DEFAULT '01:00:00'::interval)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_current_count INTEGER;
BEGIN
  -- 📊 Efficient rate limit check using a single CTE
  WITH recent_actions AS (
    SELECT COUNT(*) AS action_count
    FROM public.rate_limits
    WHERE user_id = p_user_id
      AND action_type = p_action
      AND created_at > NOW() - p_window
  )
  SELECT action_count INTO v_current_count FROM recent_actions;

  -- 🛑 Handle null and return result
  RETURN COALESCE(v_current_count, 0) < p_limit;

EXCEPTION WHEN OTHERS THEN
  -- 🚨 Log unexpected errors gracefully
  RAISE LOG 'Rate limit check failed: %', SQLERRM;
  RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Function body
  RETURN NULL;
END;
$$;