-- Trigger to handle new user creation
-- Automatically creates a user_profile when a new user signs up via Supabase Auth
-- This bypasses RLS issues on the client-side essentially by running as a system trigger

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  domains text[];
BEGIN
  -- Safe extraction of research_domains from metadata
  BEGIN
    SELECT ARRAY(
      SELECT jsonb_array_elements_text(NEW.raw_user_meta_data->'research_domains')
    ) INTO domains;
  EXCEPTION WHEN OTHERS THEN
    domains := '{}';
  END;

  INSERT INTO public.user_profiles (
    id,
    display_name,
    research_domains,
    tier
  )
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'display_name',
    COALESCE(domains, '{}'),
    'community'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-create the trigger if it exists to ensure it's up to date
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
