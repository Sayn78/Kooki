import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// GET /api/recettes — liste les recettes de l'utilisateur
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("recipes")
    .select("id, title, status, criteria, is_favorite, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ recipes: data });
}

// POST /api/recettes — lance la génération d'une recette
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const body = await req.json();
  const { type_cuisine, regime, temps_preparation, nombre_personnes, difficulte, ingredient_principal } = body;

  if (!type_cuisine || !regime || !temps_preparation || !nombre_personnes || !difficulte) {
    return Response.json({ error: "Tous les critères sont requis." }, { status: 400 });
  }

  const criteria: Record<string, string> = {
    type_cuisine,
    regime,
    temps_preparation,
    nombre_personnes,
    difficulte,
    source: "criteria",
  };

  if (ingredient_principal) {
    criteria.ingredient_principal = ingredient_principal;
  }

  // Créer la ligne recipes avec status=pending
  const { data: recipe, error } = await supabaseAdmin
    .from("recipes")
    .insert({ user_id: user.id, criteria, title: "Génération en cours…" })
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
        .update({ status: "error", title: "Génération indisponible (démo)" })
        .eq("id", recipe.id);
      return;
    }

    try {
      const res = await fetch(`${webhookUrl}/recipe-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": webhookSecret,
        },
        body: JSON.stringify({ recipeId: recipe.id, criteria }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`N8N ${res.status}`);
    } catch {
      await supabaseAdmin
        .from("recipes")
        .update({ status: "error", title: "Génération indisponible" })
        .eq("id", recipe.id);
    }
  });

  return Response.json({ recipeId: recipe.id }, { status: 201 });
}
