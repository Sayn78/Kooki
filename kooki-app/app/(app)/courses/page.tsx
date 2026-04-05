"use client";

import { useState, useEffect, useCallback } from "react";
import ShoppingItem from "@/components/ShoppingItem";
import type { ShoppingItem as ShoppingItemType, ShoppingCategory } from "@/types";
import { FlowButton } from "@/components/ui/flow-button";

const CATEGORIES: ShoppingCategory[] = [
  "Fruits & Légumes",
  "Boucherie & Poissonnerie",
  "Crémerie",
  "Épicerie",
  "Boulangerie & Viennoiserie",
  "Surgelés",
  "Boissons",
  "Hygiène & Entretien",
  "Autre",
];

export default function CoursesPage() {
  const [items, setItems] = useState<ShoppingItemType[]>([]);
  const [nom, setNom] = useState("");
  const [quantite, setQuantite] = useState("");
  const [categorie, setCategorie] = useState<ShoppingCategory>("Épicerie");
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/courses");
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

    await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, quantite: quantite || null, categorie }),
    });

    setNom("");
    setQuantite("");
    await load();
    setAdding(false);
  }

  async function handleToggle(id: string, checked: boolean) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, checked } : i)));
    await fetch(`/api/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checked }),
    });
  }

  async function handleDelete(id: string) {
    await fetch(`/api/courses/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleClearChecked() {
    const checked = items.filter((i) => i.checked);
    await Promise.all(checked.map((i) => fetch(`/api/courses/${i.id}`, { method: "DELETE" })));
    setItems((prev) => prev.filter((i) => !i.checked));
  }

  const pending = items.filter((i) => !i.checked);
  const done = items.filter((i) => i.checked);

  const grouped = pending.reduce<Record<string, ShoppingItemType[]>>((acc, item) => {
    const cat = item.categorie ?? "Autre";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Liste de courses</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {pending.length} article{pending.length !== 1 ? "s" : ""} restant{pending.length !== 1 ? "s" : ""}
          </p>
        </div>
        {done.length > 0 && (
          <button
            onClick={handleClearChecked}
            className="self-start sm:self-auto text-sm text-red-500 hover:underline"
          >
            Supprimer les cochés ({done.length})
          </button>
        )}
      </div>

      {/* Formulaire d'ajout */}
      <form onSubmit={handleAdd} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Ajouter un article</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="col-span-2 flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Nom</label>
            <input
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="ex: Pain de campagne"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Quantité</label>
            <input
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="ex: 2, 500g"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-1">Catégorie</label>
            <select
              className="px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
              value={categorie}
              onChange={(e) => setCategorie(e.target.value as ShoppingCategory)}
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
            Votre liste est vide. Ajoutez des articles ci-dessus.
          </span>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([cat, catItems]) => (
            <div key={cat}>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">{cat}</h3>
              <div className="space-y-2">
                {catItems.map((item) => (
                  <ShoppingItem
                    key={item.id}
                    item={item}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          ))}

          {done.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-3">
                Cochés ({done.length})
              </h3>
              <div className="space-y-2">
                {done.map((item) => (
                  <ShoppingItem
                    key={item.id}
                    item={item}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
