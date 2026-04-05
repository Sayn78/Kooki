import { createClient } from "@supabase/supabase-js";

// Client service role — bypasse RLS, uniquement côté serveur
// Utilisé pour les routes internes (n8n callback) et les opérations admin
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);
