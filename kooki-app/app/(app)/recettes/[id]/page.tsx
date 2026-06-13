import { notFound } from "next/navigation";
import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { recipes } from "@/lib/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import RecipeDisplay from "@/components/RecipeDisplay";
import type { Recipe } from "@/types";

export const dynamic = "force-dynamic";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) notFound();

  const [data] = await db
    .select()
    .from(recipes)
    .where(and(eq(recipes.id, id), eq(recipes.user_id, user.id)))
    .limit(1);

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
