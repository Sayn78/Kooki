import { db } from "@/lib/db";
import { shopping_list_items } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { serverError, unauthorized } from "@/lib/api";

// GET /api/courses — liste les items de courses
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const items = await db
      .select()
      .from(shopping_list_items)
      .where(eq(shopping_list_items.user_id, user.id))
      .orderBy(
        asc(shopping_list_items.checked),
        asc(shopping_list_items.ordre),
        asc(shopping_list_items.created_at),
      );

    return Response.json({ items });
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/courses — ajouter un item
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { nom, quantite, categorie } = await req.json();

  if (!nom || nom.trim().length === 0) {
    return Response.json({ error: "Le nom de l'article est requis." }, { status: 400 });
  }

  try {
    const [item] = await db
      .insert(shopping_list_items)
      .values({
        user_id: user.id,
        nom: nom.trim(),
        quantite: quantite || null,
        categorie: categorie || null,
      })
      .returning();

    return Response.json({ item }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
