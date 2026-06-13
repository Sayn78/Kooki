import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { serverError } from "@/lib/api";

// POST /api/internal/recipe-result
// Callback N8N → met à jour le status et le contenu d'une recette
// Protégé par x-webhook-secret (pas de session utilisateur)

export async function POST(req: Request) {
  const secret = req.headers.get("x-webhook-secret");

  if (!secret || secret !== process.env.N8N_WEBHOOK_SECRET) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { recipeId, status, title, content } = await req.json();

  if (!recipeId || !status) {
    return Response.json({ error: "recipeId et status requis." }, { status: 400 });
  }

  const updates: Partial<typeof recipes.$inferInsert> = { status };
  if (title) updates.title = title;
  if (content) updates.content = content;

  try {
    await db.update(recipes).set(updates).where(eq(recipes.id, recipeId));
  } catch (e) {
    console.error("[recipe-result] DB error:", e);
    return serverError(e);
  }

  return Response.json({ ok: true });
}
