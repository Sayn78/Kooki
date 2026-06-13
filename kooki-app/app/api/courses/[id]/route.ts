import { db } from "@/lib/db";
import { shopping_list_items } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { notFound, serverError, unauthorized } from "@/lib/api";

// PATCH /api/courses/:id — modifier un item (cocher, renommer, etc.)
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await req.json();
  const updates: Partial<typeof shopping_list_items.$inferInsert> = {};
  if ("nom" in body) updates.nom = String(body.nom).trim();
  if ("quantite" in body) updates.quantite = body.quantite ?? null;
  if ("categorie" in body) updates.categorie = body.categorie || null;
  if ("checked" in body) updates.checked = Boolean(body.checked);
  if ("ordre" in body) updates.ordre = Number(body.ordre) || 0;

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: "Aucune modification." }, { status: 400 });
  }

  try {
    const [item] = await db
      .update(shopping_list_items)
      .set(updates)
      .where(and(eq(shopping_list_items.id, id), eq(shopping_list_items.user_id, user.id)))
      .returning();

    if (!item) return notFound("Article introuvable");
    return Response.json({ item });
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/courses/:id
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    await db
      .delete(shopping_list_items)
      .where(and(eq(shopping_list_items.id, id), eq(shopping_list_items.user_id, user.id)));

    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
