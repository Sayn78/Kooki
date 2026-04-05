"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CUISINE_TYPES,
  DIET_TYPES,
  PREP_TIMES,
  SERVING_SIZES,
  DIFFICULTY_LEVELS,
  INGREDIENT_TYPES,
} from "@/types";
import { FlowButton } from "@/components/ui/flow-button";

export default function RecipeCriteria() {
  const router = useRouter();

  const [typeCuisine, setTypeCuisine] = useState<string>(CUISINE_TYPES[0]);
  const [regime, setRegime] = useState<string>(DIET_TYPES[0]);
  const [tempsPrep, setTempsPrep] = useState<string>(PREP_TIMES[1]);
  const [nbPersonnes, setNbPersonnes] = useState<string>(SERVING_SIZES[1]);
  const [difficulte, setDifficulte] = useState<string>(DIFFICULTY_LEVELS[0]);
  const [ingredientPrincipal, setIngredientPrincipal] = useState<string>(INGREDIENT_TYPES[0]);
  const [autreIngredient, setAutreIngredient] = useState("");
  const [loading, setLoading] = useState(false);
  const [recipeId, setRecipeId] = useState<string | null>(null);
  const [pollStatus, setPollStatus] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Poll le status de la recette jusqu'à done/error
  useEffect(() => {
    if (!recipeId) return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/recettes/${recipeId}`);
      if (!res.ok) {
        clearInterval(interval);
        setError("Impossible de récupérer la recette.");
        setLoading(false);
        return;
      }
      const { recipe } = await res.json();
      setPollStatus(recipe.status);

      if (recipe.status === "done") {
        clearInterval(interval);
        router.push(`/recettes/${recipeId}`);
      } else if (recipe.status === "error") {
        clearInterval(interval);
        setError("La génération a échoué. Veuillez réessayer.");
        setLoading(false);
        setRecipeId(null);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [recipeId, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/recettes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type_cuisine: typeCuisine,
        regime,
        temps_preparation: tempsPrep,
        nombre_personnes: nbPersonnes,
        difficulte,
        ingredient_principal: ingredientPrincipal === "Aucun"
          ? undefined
          : ingredientPrincipal === "Autre"
            ? (autreIngredient.trim() || undefined)
            : ingredientPrincipal,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur lors de la génération.");
      setLoading(false);
      return;
    }

    const { recipeId: id } = await res.json();
    setRecipeId(id);
    setPollStatus("pending");
  }

  const statusLabel: Record<string, string> = {
    pending: "Envoi de la demande…",
    processing: "Claude cuisine votre recette…",
  };

  const btnBase = "px-4 py-2 rounded-xl text-sm font-medium transition-colors border";
  const btnActive = "bg-orange-500 text-white border-orange-500";
  const btnInactive = "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-orange-400";

  const btnLargeBase = "flex-1 py-3 rounded-xl text-sm font-semibold transition-colors border";

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
      {loading ? (
        <div className="text-center py-12">
          <img src="/logo.png" alt="Kooki" className="h-16 w-auto mx-auto mb-4 animate-pulse" />
          <p className="text-lg font-medium text-gray-900 dark:text-gray-100">
            {pollStatus ? statusLabel[pollStatus] ?? "Génération en cours…" : "Envoi…"}
          </p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Cela peut prendre 15 à 30 secondes</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Ingrédient principal */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Ingrédient principal
            </label>
            <div className="flex flex-wrap gap-2">
              {INGREDIENT_TYPES.map((ing) => (
                <button
                  key={ing}
                  type="button"
                  onClick={() => setIngredientPrincipal(ing)}
                  className={`${btnBase} ${ingredientPrincipal === ing ? btnActive : btnInactive}`}
                >
                  {ing}
                </button>
              ))}
            </div>
            {ingredientPrincipal === "Autre" && (
              <input
                className="mt-3 w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                placeholder="Précisez l'ingrédient…"
                value={autreIngredient}
                onChange={(e) => setAutreIngredient(e.target.value)}
                autoFocus
              />
            )}
          </div>

          {/* Type de cuisine */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Type de cuisine
            </label>
            <div className="flex flex-wrap gap-2">
              {CUISINE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setTypeCuisine(type)}
                  className={`${btnBase} ${typeCuisine === type ? btnActive : btnInactive}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Régime alimentaire */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Régime alimentaire
            </label>
            <div className="flex flex-wrap gap-2">
              {DIET_TYPES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRegime(d)}
                  className={`${btnBase} ${regime === d ? btnActive : btnInactive}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Temps de préparation */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Temps de préparation
            </label>
            <div className="flex gap-3">
              {PREP_TIMES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTempsPrep(t)}
                  className={`${btnLargeBase} ${tempsPrep === t ? btnActive : btnInactive}`}
                >
                  {t === "15min" ? "15 min" : t === "30min" ? "30 min" : "1h+"}
                </button>
              ))}
            </div>
          </div>

          {/* Nombre de personnes */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Nombre de personnes
            </label>
            <div className="flex gap-3">
              {SERVING_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNbPersonnes(s)}
                  className={`${btnLargeBase} ${nbPersonnes === s ? btnActive : btnInactive}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulté */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Difficulté</label>
            <div className="flex gap-3">
              {DIFFICULTY_LEVELS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulte(d)}
                  className={`${btnLargeBase} capitalize ${difficulte === d ? btnActive : btnInactive}`}
                >
                  {d === "facile" ? "Facile" : d === "moyen" ? "Moyen" : "Chef"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-4 py-3 rounded-xl">{error}</p>
          )}

          <FlowButton
            type="submit"
            text="Générer ma recette"
            className="w-full justify-center"
          />
        </form>
      )}
    </div>
  );
}
