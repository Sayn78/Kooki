import { after } from "next/server";
import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { serverError, unauthorized } from "@/lib/api";
import type { RecipeCriteria } from "@/types";

// GET /api/recettes — liste les recettes de l'utilisateur
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const list = await db
      .select({
        id: recipes.id,
        title: recipes.title,
        status: recipes.status,
        criteria: recipes.criteria,
        is_favorite: recipes.is_favorite,
        created_at: recipes.created_at,
      })
      .from(recipes)
      .where(eq(recipes.user_id, user.id))
      .orderBy(desc(recipes.created_at));

    return Response.json({ recipes: list });
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/recettes — lance la génération d'une recette
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await req.json();
  const { type_cuisine, regime, temps_preparation, nombre_personnes, difficulte, ingredient_principal } = body;

  if (!type_cuisine || !regime || !temps_preparation || !nombre_personnes || !difficulte) {
    return Response.json({ error: "Tous les critères sont requis." }, { status: 400 });
  }

  const criteria: RecipeCriteria = {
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

  let recipeId: string;
  try {
    const [recipe] = await db
      .insert(recipes)
      .values({ user_id: user.id, criteria, title: "Génération en cours…" })
      .returning({ id: recipes.id });
    recipeId = recipe.id;
  } catch (e) {
    return serverError(e);
  }

  // Déclencher N8N après la réponse (after() garde la fonction active sur Vercel)
  after(async () => {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    const webhookSecret = process.env.N8N_WEBHOOK_SECRET;

    if (!webhookUrl || !webhookSecret) {
      await db
        .update(recipes)
        .set({ status: "error", title: "Génération indisponible (démo)" })
        .where(eq(recipes.id, recipeId));
      return;
    }

    try {
      const res = await fetch(`${webhookUrl}/recipe-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": webhookSecret,
        },
        body: JSON.stringify({ recipeId, criteria }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`N8N ${res.status}`);
    } catch {
      await db
        .update(recipes)
        .set({ status: "error", title: "Génération indisponible" })
        .where(eq(recipes.id, recipeId));
    }
  });

  return Response.json({ recipeId }, { status: 201 });
}
