import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

// GET /api/courses — liste les items de courses
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const { data, error } = await supabaseAdmin
    .from("shopping_list_items")
    .select("*")
    .eq("user_id", user.id)
    .order("checked", { ascending: true })
    .order("ordre", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ items: data });
}

// POST /api/courses — ajouter un item
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return Response.json({ error: "Non autorisé" }, { status: 401 });

  const { nom, quantite, categorie } = await req.json();

  if (!nom || nom.trim().length === 0) {
    return Response.json({ error: "Le nom de l'article est requis." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("shopping_list_items")
    .insert({ user_id: user.id, nom: nom.trim(), quantite, categorie })
    .select()
    .single();

  if (error) return Response.json({ error: error.message }, { status: 500 });

  return Response.json({ item: data }, { status: 201 });
}
