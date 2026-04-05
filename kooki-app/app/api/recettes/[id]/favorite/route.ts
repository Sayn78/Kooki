import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// PATCH /api/recettes/:id/favorite — toggle favori
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  // Lire la valeur actuelle
  const { data: current } = await supabaseAdmin
    .from("recipes")
    .select("is_favorite")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!current) return Response.json({ error: "Recette introuvable" }, { status: 404 });

  const { error } = await supabaseAdmin
    .from("recipes")
    .update({ is_favorite: !current.is_favorite })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ is_favorite: !current.is_favorite });
}
