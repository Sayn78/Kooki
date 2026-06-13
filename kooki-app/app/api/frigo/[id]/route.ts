import { db } from "@/lib/db";
import { fridge_items } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { notFound, serverError, unauthorized } from "@/lib/api";

// PATCH /api/frigo/:id — mettre à jour un ingrédient
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await req.json();
  const updates: Partial<typeof fridge_items.$inferInsert> = {};
  if ("nom" in body) updates.nom = String(body.nom).trim();
  if ("quantite" in body) {
    const q = body.quantite === "" || body.quantite == null ? null : Number(body.quantite);
    updates.quantite = Number.isFinite(q as number) ? (q as number) : null;
  }
  if ("unite" in body) updates.unite = body.unite || null;
  if ("categorie" in body) updates.categorie = body.categorie || null;

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: "Aucune modification." }, { status: 400 });
  }

  try {
    const [item] = await db
      .update(fridge_items)
      .set(updates)
      .where(and(eq(fridge_items.id, id), eq(fridge_items.user_id, user.id)))
      .returning();

    if (!item) return notFound("Ingrédient introuvable");
    return Response.json({ item });
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/frigo/:id
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    await db
      .delete(fridge_items)
      .where(and(eq(fridge_items.id, id), eq(fridge_items.user_id, user.id)));

    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
