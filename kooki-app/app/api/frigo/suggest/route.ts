import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// POST /api/frigo/suggest — génère des suggestions de recettes depuis les ingrédients du frigo
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const { nombre_suggestions = 3 } = (await req.json().catch(() => ({}))) as {
    nombre_suggestions?: number;
  };

  // Récupérer tous les ingrédients du frigo de l'utilisateur
  const { data: fridgeItems, error: fridgeError } = await supabaseAdmin
    .from("fridge_items")
    .select("nom, quantite, unite")
    .eq("user_id", user.id);

  if (fridgeError) return Response.json({ error: fridgeError.message }, { status: 500 });

  if (!fridgeItems || fridgeItems.length === 0) {
    return Response.json(
      { error: "Votre frigo est vide. Ajoutez des ingrédients d'abord." },
      { status: 400 }
    );
  }

  const criteria = {
    type_cuisine: "Depuis mon frigo",
    regime: "Aucun",
    temps_preparation: "30min",
    nombre_personnes: "3-4 personnes",
    difficulte: "facile",
    source: "frigo" as const,
  };

  // Créer la ligne recipes avec status=pending
  const { data: recipe, error } = await supabaseAdmin
    .from("recipes")
    .insert({
      user_id: user.id,
      criteria,
      title: "Suggestions depuis mon frigo…",
    })
    .select("id")
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });

  // Déclencher N8N après la réponse (after() garde la fonction active sur Vercel)
  after(async () => {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

    if (!webhookUrl || !webhookSecret) {
      await supabaseAdmin
        .from("recipes")
        .update({ status: "error", title: "Suggestions indisponibles (démo)" })
        .eq("id", recipe.id);
      return;
    }

    try {
      const res = await fetch(`${webhookUrl}/fridge-suggest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": webhookSecret,
        },
        body: JSON.stringify({ recipeId: recipe.id, ingredients: fridgeItems, nombre_suggestions }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`N8N ${res.status}`);
    } catch {
      await supabaseAdmin
        .from("recipes")
        .update({ status: "error", title: "Suggestions indisponibles" })
        .eq("id", recipe.id);
    }
  });

  return Response.json({ recipeId: recipe.id }, { status: 201 });
}
