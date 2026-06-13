import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { notFound, serverError, unauthorized } from "@/lib/api";
import type { FridgeSuggestContent } from "@/types";

// POST /api/recettes/save-suggestions — sauvegarde les suggestions frigo sélectionnées comme recettes individuelles
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { sourceRecipeId, selectedIndices } = (await req.json()) as {
    sourceRecipeId: string;
    selectedIndices: number[];
  };

  if (!sourceRecipeId || !Array.isArray(selectedIndices) || selectedIndices.length === 0) {
    return Response.json({ error: "Paramètres invalides" }, { status: 400 });
  }

  try {
    // Récupérer la row source en vérifiant qu'elle appartient à l'utilisateur
    const [source] = await db
      .select({
        id: recipes.id,
        criteria: recipes.criteria,
        content: recipes.content,
        status: recipes.status,
      })
      .from(recipes)
      .where(and(eq(recipes.id, sourceRecipeId), eq(recipes.user_id, user.id)))
      .limit(1);

    if (!source) return notFound("Suggestions introuvables");

    if (source.status !== "done" || source.criteria?.source !== "frigo") {
      return Response.json({ error: "Source invalide" }, { status: 400 });
    }

    const { suggestions } = source.content as FridgeSuggestContent;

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

    const created = await db.insert(recipes).values(rows).returning({ id: recipes.id });

    // Supprimer la row de suggestions source
    await db.delete(recipes).where(eq(recipes.id, sourceRecipeId));

    return Response.json({ recipeIds: created.map((r) => r.id) }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
