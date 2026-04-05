"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Recipe, RecipeContent, FridgeSuggestContent, FridgeSuggestion } from "@/types";

interface RecipeDisplayProps {
  recipe: Recipe;
}

export default function RecipeDisplay({ recipe }: RecipeDisplayProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [favorite, setFavorite] = useState(recipe.is_favorite);
  const [status, setStatus] = useState(recipe.status);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);

  const isFridgeSuggest = recipe.criteria?.source === "frigo";
  const content = recipe.content as RecipeContent | FridgeSuggestContent | null;

  useEffect(() => {
    if (status !== "pending" && status !== "processing") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/recettes/${recipe.id}`);
      if (!res.ok) return;
      const { recipe: updated } = await res.json();
      setStatus(updated.status);
      if (updated.status === "done" || updated.status === "error") {
        clearInterval(interval);
        router.refresh();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [status, recipe.id, router]);

  async function handleDelete() {
    if (!confirm("Supprimer cette recette ?")) return;
    setDeleting(true);
    await fetch(`/api/recettes/${recipe.id}`, { method: "DELETE" });
    router.push("/recettes");
  }

  function toggleSelect(index: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    await fetch("/api/recettes/save-suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceRecipeId: recipe.id,
        selectedIndices: Array.from(selected),
      }),
    });
    router.push("/recettes");
  }

  async function handleFavorite() {
    const res = await fetch(`/api/recettes/${recipe.id}/favorite`, { method: "PATCH" });
    const data = await res.json();
    setFavorite(data.is_favorite);
  }

  if (status === "pending" || status === "processing") {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center py-12">
        <img src="/logo.png" alt="Kooki" className="h-16 w-auto mx-auto mb-4 animate-pulse" />
        <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
          {status === "processing" ? "Claude cuisine vos suggestions…" : "Génération en cours…"}
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Actualisation automatique dans quelques secondes</p>
      </div>
    );
  }

  if (recipe.status === "error" || !content) {
    return (
      <div className="text-center py-20">
        <p className="text-xl font-semibold text-gray-900">La génération a échoué</p>
        <button
          onClick={handleDelete}
          className="mt-4 text-sm text-red-500 hover:underline"
        >
          Supprimer cette recette
        </button>
      </div>
    );
  }

  // Affichage suggestions frigo
  if (isFridgeSuggest && "suggestions" in content) {
    const { suggestions } = content as FridgeSuggestContent;
    const allSelected = selected.size === suggestions.length;
    return (
      <div>
        <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-orange-500">Suggestions depuis mon frigo</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Choisissez les recettes à ajouter dans Mes recettes</p>
          </div>
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <button
              onClick={() => setSelected(allSelected ? new Set() : new Set(suggestions.map((_, i) => i)))}
              className="text-sm text-orange-500 hover:underline font-medium whitespace-nowrap"
            >
              {allSelected ? "Tout désélectionner" : "Tout sélectionner"}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-sm text-red-500 hover:underline"
            >
              Supprimer
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {suggestions.map((s, i) => {
            const isSelected = selected.has(i);
            return (
              <div
                key={i}
                onClick={() => toggleSelect(i)}
                className={`rounded-2xl border-2 p-6 cursor-pointer transition-all ${
                  isSelected
                    ? "border-orange-400 bg-orange-50/40"
                    : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-1">
                  <h2 className="text-xl font-bold text-gray-900">{s.titre}</h2>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(i)}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-1 h-5 w-5 accent-orange-500 flex-shrink-0 cursor-pointer"
                  />
                </div>
                <p className="text-gray-500 mb-4">{s.description}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                    {(s.temps_preparation ?? 0) + (s.temps_cuisson ?? 0)} min
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                    {s.nombre_personnes} pers.
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full capitalize">
                    {s.difficulte}
                  </span>
                </div>
                {s.ingredients_manquants?.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
                    <p className="text-sm font-medium text-amber-800">
                      À acheter : {s.ingredients_manquants.join(", ")}
                    </p>
                  </div>
                )}
                <RecipeBody content={s} />
              </div>
            );
          })}
        </div>

        {/* Bouton de sauvegarde */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleSave}
            disabled={selected.size === 0 || saving}
            className="px-8 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-orange-500 hover:bg-orange-600 active:scale-95"
          >
            {saving
              ? "Enregistrement…"
              : selected.size === 0
              ? "Sélectionnez une recette"
              : `Ajouter à Mes recettes (${selected.size})`}
          </button>
        </div>
      </div>
    );
  }

  // Affichage recette standard
  const c = content as RecipeContent;
  const fridgeSaved = recipe.criteria?.source === "frigo_saved" ? (content as FridgeSuggestion) : null;
  return (
    <div>
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-6 flex items-start justify-between">
        <h1 className="text-xl md:text-2xl font-bold text-orange-500 flex-1">{c.titre}</h1>
        <div className="flex gap-2 ml-4 items-center">
          <button
            onClick={handleFavorite}
            className="hover:scale-110 transition-transform"
            title={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            {favorite ? (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-orange-400">
                <path d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-6 h-6 text-gray-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
              </svg>
            )}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-sm text-red-500 hover:underline"
          >
            Supprimer
          </button>
        </div>
      </div>

      {(fridgeSaved?.ingredients_manquants?.length ?? 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
          <p className="text-sm font-medium text-amber-800">
            À acheter : {fridgeSaved!.ingredients_manquants.join(", ")}
          </p>
        </div>
      )}

      <span className="inline-block bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-600 dark:text-gray-300 px-4 py-2 rounded-full text-sm font-medium mb-4">{c.description}</span>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full font-medium">
          {(c.temps_preparation ?? 0) + (c.temps_cuisson ?? 0)} min
        </span>
        <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full font-medium">
          {c.nombre_personnes} personnes
        </span>
        <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full font-medium capitalize">
          {c.difficulte}
        </span>
        <span className="text-sm bg-orange-50 text-orange-700 px-3 py-1 rounded-full font-medium">
          {recipe.criteria?.type_cuisine}
        </span>
      </div>

      <RecipeBody content={c} />
    </div>
  );
}

function RecipeBody({ content }: { content: RecipeContent }) {
  return (
    <div className="space-y-6">
      {/* Ingrédients */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-bold text-gray-900 mb-4">Ingrédients</h2>
        <ul className="space-y-2">
          {content.ingredients?.map((ing, i) => (
            <li key={i} className="flex items-center gap-2 text-gray-700">
              <span className="w-2 h-2 bg-orange-400 rounded-full flex-shrink-0" />
              <span className="font-medium">{ing.nom}</span>
              {ing.quantite && (
                <span className="text-gray-400">
                  — {ing.quantite} {ing.unite}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Étapes */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-bold text-gray-900 mb-4">Préparation</h2>
        <ol className="space-y-4">
          {content.etapes?.map((step) => (
            <li key={step.numero} className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold text-sm">
                {step.numero}
              </span>
              <p className="text-gray-700 pt-1">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Conseils */}
      {content.conseils?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <h2 className="font-bold text-amber-900 mb-3">Conseils</h2>
          <ul className="space-y-2">
            {content.conseils.map((tip, i) => (
              <li key={i} className="text-amber-800 text-sm flex gap-2">
                <span>—</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Valeurs nutritionnelles */}
      {content.valeurs_nutritionnelles && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-bold text-gray-900 mb-4">Valeurs nutritionnelles</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { label: "Calories", value: `${content.valeurs_nutritionnelles.calories} kcal` },
              { label: "Protéines", value: `${content.valeurs_nutritionnelles.proteines} g` },
              { label: "Glucides", value: `${content.valeurs_nutritionnelles.glucides} g` },
              { label: "Lipides", value: `${content.valeurs_nutritionnelles.lipides} g` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                <p className="font-bold text-gray-900">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
