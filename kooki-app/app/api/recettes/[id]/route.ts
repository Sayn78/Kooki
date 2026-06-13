import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { notFound, serverError, unauthorized } from "@/lib/api";

// GET /api/recettes/:id — détail d'une recette
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const [recipe] = await db
      .select()
      .from(recipes)
      .where(and(eq(recipes.id, id), eq(recipes.user_id, user.id)))
      .limit(1);

    if (!recipe) return notFound("Recette introuvable");
    return Response.json({ recipe });
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/recettes/:id
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    await db.delete(recipes).where(and(eq(recipes.id, id), eq(recipes.user_id, user.id)));
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
