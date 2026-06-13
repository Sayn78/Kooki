import { db } from "@/lib/db";
import { fridge_items } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth/session";
import { serverError, unauthorized } from "@/lib/api";

// GET /api/frigo — liste les ingrédients du frigo
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const items = await db
      .select()
      .from(fridge_items)
      .where(eq(fridge_items.user_id, user.id))
      .orderBy(asc(fridge_items.categorie), asc(fridge_items.nom));

    return Response.json({ items });
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/frigo — ajouter un ingrédient
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const { nom, quantite, unite, categorie } = await req.json();

  if (!nom || nom.trim().length === 0) {
    return Response.json({ error: "Le nom de l'ingrédient est requis." }, { status: 400 });
  }

  const q = quantite === "" || quantite == null ? null : Number(quantite);

  try {
    const [item] = await db
      .insert(fridge_items)
      .values({
        user_id: user.id,
        nom: nom.trim(),
        quantite: Number.isFinite(q as number) ? (q as number) : null,
        unite: unite || null,
        categorie: categorie || null,
      })
      .returning();

    return Response.json({ item }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
