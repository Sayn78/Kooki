import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import Link from "next/link";
import RecipeDisplay from "@/components/RecipeDisplay";
import type { Recipe } from "@/types";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabaseAdmin
    .from("recipes")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!data) notFound();

  const recipe = data as Recipe;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href="/recettes" className="inline-block bg-white/90 backdrop-blur-sm text-orange-500 hover:underline text-sm px-3 py-1.5 rounded-lg">
          ← Mes recettes
        </Link>
      </div>
      <RecipeDisplay recipe={recipe} />
    </div>
  );
}
