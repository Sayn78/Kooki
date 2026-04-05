"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";
import type { Recipe } from "@/types";
import { FlowButton } from "@/components/ui/flow-button";
import { createClient } from "@/lib/supabase/client";

export default function RecettesPage() {
  const [list, setList] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterFavorites, setFilterFavorites] = useState(false);
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("recipes")
        .select("id, title, status, criteria, is_favorite, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      setList((data ?? []) as Recipe[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = list
    .filter((r) => {
      if (search.trim() && !r.title?.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterFavorites && !r.is_favorite) return false;
      return true;
    })
    .sort((a, b) => {
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? db - da : da - db;
    });

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Mes recettes</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{list.length} recette{list.length !== 1 ? "s" : ""} générée{list.length !== 1 ? "s" : ""}</p>
        </div>
        <FlowButton
          href="/dashboard"
          text="+ Nouvelle recette"
          className="self-start sm:self-auto"
        />
      </div>

      {/* Barre de recherche + filtres */}
      {!loading && list.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <input
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
            placeholder="Rechercher une recette…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setFilterFavorites((v) => !v)}
              className={`px-3 py-2 rounded-xl text-sm font-medium border transition-colors ${
                filterFavorites
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-orange-400"
              }`}
            >
              ★ Favoris
            </button>
            <button
              onClick={() => setSortOrder("newest")}
              className={`px-3 py-2 rounded-xl text-sm font-medium border transition-colors ${
                sortOrder === "newest"
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-orange-400"
              }`}
            >
              Récentes
            </button>
            <button
              onClick={() => setSortOrder("oldest")}
              className={`px-3 py-2 rounded-xl text-sm font-medium border transition-colors ${
                sortOrder === "oldest"
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-orange-400"
              }`}
            >
              Anciennes
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-500">
          <p>Chargement…</p>
        </div>
      ) : list.length === 0 ? (
        <div className="text-center py-20 text-gray-400 dark:text-gray-500">
          <p className="text-lg">Aucune recette pour l'instant.</p>
          <Link href="/dashboard" className="text-orange-500 hover:underline mt-2 inline-block">
            Générer ma première recette
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400 dark:text-gray-500">
          <p>Aucune recette ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onDelete={(id) => setList((prev) => prev.filter((r) => r.id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
