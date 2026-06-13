import { after } from "next/server";
import { db } from "@/lib/db";
import { fridge_items, recipes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { serverError, unauthorized } from "@/lib/api";
import type { RecipeCriteria } from "@/types";

// POST /api/frigo/suggest — génère des suggestions de recettes depuis les ingrédients du frigo
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { nombre_suggestions = 3 } = (await req.json().catch(() => ({}))) as {
    nombre_suggestions?: number;
  };

  let recipeId: string;
  let fridgeItems: { nom: string; quantite: number | null; unite: string | null }[];

  try {
    // Récupérer tous les ingrédients du frigo de l'utilisateur
    fridgeItems = await db
      .select({ nom: fridge_items.nom, quantite: fridge_items.quantite, unite: fridge_items.unite })
      .from(fridge_items)
      .where(eq(fridge_items.user_id, user.id));

    if (fridgeItems.length === 0) {
      return Response.json(
        { error: "Votre frigo est vide. Ajoutez des ingrédients d'abord." },
        { status: 400 },
      );
    }

    const criteria: RecipeCriteria = {
      type_cuisine: "Depuis mon frigo",
      regime: "Aucun",
      temps_preparation: "30min",
      nombre_personnes: "3-4 personnes",
      difficulte: "facile",
      source: "frigo",
    };

    const [recipe] = await db
      .insert(recipes)
      .values({ user_id: user.id, criteria, title: "Suggestions depuis mon frigo…" })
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
        .set({ status: "error", title: "Suggestions indisponibles (démo)" })
        .where(eq(recipes.id, recipeId));
      return;
    }

    try {
      const res = await fetch(`${webhookUrl}/fridge-suggest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": webhookSecret,
        },
        body: JSON.stringify({ recipeId, ingredients: fridgeItems, nombre_suggestions }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`N8N ${res.status}`);
    } catch {
      await db
        .update(recipes)
        .set({ status: "error", title: "Suggestions indisponibles" })
        .where(eq(recipes.id, recipeId));
    }
  });

  return Response.json({ recipeId }, { status: 201 });
}
