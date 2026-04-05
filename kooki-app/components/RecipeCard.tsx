"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Recipe, RecipeContent } from "@/types";

interface RecipeCardProps {
  recipe: Recipe;
  onDelete?: (id: string) => void;
}

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  processing: "Génération…",
  done: "",
  error: "Erreur",
};

export default function RecipeCard({ recipe, onDelete }: RecipeCardProps) {
  const content = recipe.content as RecipeContent | null;
  const isDone = recipe.status === "done";
  const isError = recipe.status === "error";
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Supprimer cette recette ?")) return;
    setDeleting(true);
    await fetch(`/api/recettes/${recipe.id}`, { method: "DELETE" });
    if (onDelete) {
      onDelete(recipe.id);
    } else {
      router.refresh();
    }
  }

  return (
    <div className={`relative bg-white dark:bg-gray-800 rounded-2xl border transition-all ${
      isDone
        ? "border-gray-200 dark:border-gray-700 hover:border-orange-300 dark:hover:border-orange-500 hover:shadow-md"
        : "border-gray-200 dark:border-gray-700"
    }`}>
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="absolute top-4 right-4 p-1.5 text-gray-300 dark:text-gray-600 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 z-10"
        title="Supprimer"
      >
        <Trash2 size={15} />
      </button>

      <Link
        href={isDone ? `/recettes/${recipe.id}` : "#"}
        className={`block p-6 ${isDone ? "cursor-pointer" : "cursor-default"}`}
      >
        <div className="flex items-start justify-between mb-3 pr-6">
          <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">
            {recipe.criteria?.type_cuisine ?? "Recette"}
          </span>
          <div className="flex items-center gap-2">
            {recipe.is_favorite && (
              <span className="text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-2 py-1 rounded-full font-medium">
                Favori
              </span>
            )}
            {recipe.criteria?.source === "frigo" && (
              <span className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 px-2 py-1 rounded-full font-medium">
                Frigo
              </span>
            )}
          </div>
        </div>

        <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-1 line-clamp-2">
          {isDone && content ? content.titre : recipe.title}
        </h3>

        {!isDone && (
          <p className="text-sm text-orange-500 font-medium">{STATUS_LABELS[recipe.status]}</p>
        )}
        {isError && (
          <p className="text-sm text-red-500 dark:text-red-400">La génération a échoué</p>
        )}

        {isDone && content && (
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">
              {(content.temps_preparation ?? 0) + (content.temps_cuisson ?? 0)} min
            </span>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">
              {content.nombre_personnes} pers.
            </span>
            <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full capitalize">
              {content.difficulte}
            </span>
          </div>
        )}

        <p className="text-xs text-gray-400 dark:text-gray-500 mt-3">
          {new Date(recipe.created_at).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </Link>
    </div>
  );
}
