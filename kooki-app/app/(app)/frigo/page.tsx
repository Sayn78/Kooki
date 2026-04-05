"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import FridgeItem from "@/components/FridgeItem";
import type { FridgeItem as FridgeItemType, FridgeCategory } from "@/types";
import { FlowButton } from "@/components/ui/flow-button";

const CATEGORIES: FridgeCategory[] = [
  "Légumes & Fruits",
  "Viandes & Poissons",
  "Produits laitiers",
  "Épicerie",
  "Boulangerie",
  "Surgelés",
  "Boissons",
  "Autre",
];

const UNITS = ["", "g", "kg", "mL", "L", "cl", "unité", "pièce", "boîte", "sachet", "bouquet", "tranche"];

export default function FrigoPage() {
  const router = useRouter();
  const [items, setItems] = useState<FridgeItemType[]>([]);
  const [nom, setNom] = useState("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState("");
  const [categorie, setCategorie] = useState<FridgeCategory>("Légumes & Fruits");
  const [adding, setAdding] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/frigo");
    const data = await res.json();
    setItems(data.items ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!nom.trim()) return;
    setAdding(true);

    await fetch("/api/frigo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, quantite: quantite ? parseFloat(quantite) : null, unite: unite || null, categorie }),
    });

    setNom("");
    setQuantite("");
    setUnite("");
    await load();
    setAdding(false);
  }

  async function handleDelete(id: string) {
    await fetch(`/api/frigo/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleSuggest() {
    if (items.length === 0) {
      setError("Ajoutez des ingrédients dans votre frigo d'abord.");
      return;
    }
    setSuggesting(true);
    setError("");

    const res = await fetch("/api/frigo/suggest", { method: "POST" });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Erreur lors de la suggestion.");
      setSuggesting(false);
      return;
    }

    router.push(`/recettes/${data.recipeId}`);
  }

  const grouped = items.reduce<Record<string, FridgeItemType[]>>((acc, item) => {
    const cat = item.categorie ?? "Autre";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Mon frigo</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">{items.length} ingrédient{items.length !== 1 ? "s" : ""}</p>
        </div>
        <FlowButton
          onClick={handleSuggest}
          disabled={suggesting}
          text={suggesting ? "Génération…" : "Suggérer des recettes"}
          className="self-start sm:self-auto"
        />
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400 px-4 py-3 rounded-xl mb-6">{error}</p>
      )}

      {/* Formulaire d'ajout */}
      <form onSubmit={handleAdd} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Ajouter un ingrédient</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="col-span-2 flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Nom</label>
            <input
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="ex: Tomates cerises"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Quantité</label>
            <input
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="ex: 250"
              type="number"
              min="0"
              step="any"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Unité</label>
            <select
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
              value={unite}
              onChange={(e) => setUnite(e.target.value)}
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>{u === "" ? "Unité (optionnel)" : u}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2 flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Catégorie</label>
            <select
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
              value={categorie}
              onChange={(e) => setCategorie(e.target.value as FridgeCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
        <FlowButton
          type="submit"
          disabled={adding}
          text={adding ? "Ajout…" : "+ Ajouter"}
          className="w-full justify-center"
        />
      </form>

      {/* Liste par catégorie */}
      {items.length === 0 ? (
        <div className="text-center py-12">
          <span className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-600 dark:text-gray-300 px-4 py-2 rounded-full text-sm font-medium">
            Votre frigo est vide. Ajoutez des ingrédients ci-dessus.
          </span>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, catItems]) => (
            <div key={cat}>
              <h3 className="mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full">
                  {cat}
                </span>
              </h3>
              <div className="space-y-2">
                {catItems.map((item) => (
                  <FridgeItem key={item.id} item={item} onDelete={handleDelete} onUpdate={load} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
