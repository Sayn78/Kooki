import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { FridgeSuggestContent } from "@/types";

// POST /api/recettes/save-suggestions — sauvegarde les suggestions frigo sélectionnées comme recettes individuelles
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const { sourceRecipeId, selectedIndices } = (await req.json()) as {
    sourceRecipeId: string;
    selectedIndices: number[];
  };

  if (!sourceRecipeId || !Array.isArray(selectedIndices) || selectedIndices.length === 0) {
    return Response.json({ error: "Paramètres invalides" }, { status: 400 });
  }

  // Récupérer la row source en vérifiant qu'elle appartient à l'utilisateur
  const { data: source, error: fetchError } = await supabaseAdmin
    .from("recipes")
    .select("id, user_id, criteria, content, status")
    .eq("id", sourceRecipeId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !source) {
    return Response.json({ error: "Suggestions introuvables" }, { status: 404 });
  }

  if (source.status !== "done" || source.criteria?.source !== "frigo") {
    return Response.json({ error: "Source invalide" }, { status: 400 });
  }

  const { suggestions } = source.content as FridgeSuggestContent;

  // Filtrer les indices valides
  const validIndices = selectedIndices.filter((i) => i >= 0 && i < suggestions.length);
  if (validIndices.length === 0) {
    return Response.json({ error: "Aucune suggestion valide sélectionnée" }, { status: 400 });
  }

  // Créer une row individuelle par suggestion sélectionnée
  const rows = validIndices.map((i) => ({
    user_id: user.id,
    title: suggestions[i].titre,
    status: "done" as const,
    criteria: { ...source.criteria, source: "frigo_saved" as const },
    content: suggestions[i],
  }));

  const { data: created, error: insertError } = await supabaseAdmin
    .from("recipes")
    .insert(rows)
    .select("id");

  if (insertError) return Response.json({ error: insertError.message }, { status: 500 });

  // Supprimer la row de suggestions source
  await supabaseAdmin.from("recipes").delete().eq("id", sourceRecipeId);

  return Response.json({ recipeIds: created.map((r) => r.id) }, { status: 201 });
}
