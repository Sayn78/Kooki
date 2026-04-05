-- Kooki — Custom Access Token Hook (Supabase Auth)
-- Injecte subscription_status dans le JWT à chaque nouvelle session.
-- Permet de vérifier l'abonnement côté serveur sans requête DB supplémentaire.
--
-- À exécuter dans le SQL Editor Supabase, puis activer dans :
--   Dashboard → Authentication → Hooks → Custom Access Token Hook

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
DECLARE
  claims           JSONB;
  v_sub_status     TEXT;
BEGIN
  -- Lire subscription_status depuis le profil public
  SELECT subscription_status
  INTO v_sub_status
  FROM public.profiles
  WHERE id = (event->>'user_id')::uuid;

  claims := event->'claims';

  -- Injecter dans app_metadata seulement si le profil existe
  IF v_sub_status IS NOT NULL THEN
    claims := jsonb_set(claims, '{app_metadata}',
      COALESCE(claims->'app_metadata', '{}'::jsonb)
        || jsonb_build_object('subscription_status', v_sub_status)
    );
  END IF;

  RETURN jsonb_set(event, '{claims}', claims);
END;
$$;

-- Permissions requises par Supabase Auth
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
GRANT SELECT ON TABLE public.profiles TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;
