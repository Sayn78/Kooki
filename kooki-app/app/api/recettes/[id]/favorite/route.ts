import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { notFound, serverError, unauthorized } from "@/lib/api";

// PATCH /api/recettes/:id/favorite — toggle favori (atomique)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const [row] = await db
      .update(recipes)
      .set({ is_favorite: sql`NOT ${recipes.is_favorite}` })
      .where(and(eq(recipes.id, id), eq(recipes.user_id, user.id)))
      .returning({ is_favorite: recipes.is_favorite });

    if (!row) return notFound("Recette introuvable");
    return Response.json({ is_favorite: row.is_favorite });
  } catch (e) {
    return serverError(e);
  }
}
