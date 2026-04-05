import { supabaseAdmin } from "@/lib/supabase/admin";

// POST /api/internal/recipe-result
// Callback N8N → met à jour le status et le contenu d'une recette
// Protégé par x-webhook-secret (pas de JWT utilisateur)

export async function POST(req: Request) {
  const secret = req.headers.get("x-webhook-secret");

  if (!secret || secret !== process.env.N8N_WEBHOOK_SECRET) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { recipeId, status, title, content } = await req.json();

  if (!recipeId || !status) {
    return Response.json({ error: "recipeId et status requis." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { status };

  if (title) updates.title = title;
  if (content) updates.content = content;

  const { error } = await supabaseAdmin
    .from("recipes")
    .update(updates)
    .eq("id", recipeId);

  if (error) {
    console.error("[recipe-result] DB error:", error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true });
}
