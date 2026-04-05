"use client";

import { useState } from "react";
import type { FridgeItem as FridgeItemType } from "@/types";

interface FridgeItemProps {
  item: FridgeItemType;
  onDelete: (id: string) => void;
  onUpdate: () => void;
}

export default function FridgeItem({ item, onDelete, onUpdate }: FridgeItemProps) {
  const [editing, setEditing] = useState(false);
  const [nom, setNom] = useState(item.nom);
  const [quantite, setQuantite] = useState(item.quantite?.toString() ?? "");
  const [unite, setUnite] = useState(item.unite ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await fetch(`/api/frigo/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom,
        quantite: quantite ? parseFloat(quantite) : null,
        unite: unite || null,
      }),
    });
    await onUpdate();
    setEditing(false);
    setSaving(false);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-xl px-4 py-3">
        <input
          className="flex-1 px-3 py-1 rounded-lg border border-orange-300 dark:border-orange-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />
        <input
          className="w-20 px-3 py-1 rounded-lg border border-orange-300 dark:border-orange-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none"
          type="number"
          placeholder="Qté"
          value={quantite}
          onChange={(e) => setQuantite(e.target.value)}
        />
        <input
          className="w-16 px-3 py-1 rounded-lg border border-orange-300 dark:border-orange-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm focus:outline-none"
          placeholder="Unité"
          value={unite}
          onChange={(e) => setUnite(e.target.value)}
        />
        <button
          onClick={handleSave}
          disabled={saving}
          className="text-sm text-green-600 dark:text-green-400 font-medium hover:underline"
        >
          ✓
        </button>
        <button
          onClick={() => setEditing(false)}
          className="text-sm text-gray-400 dark:text-gray-500 hover:underline"
        >
          ✗
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 group">
      <div className="flex items-center gap-3">
        <span className="font-medium text-gray-900 dark:text-gray-100">{item.nom}</span>
        {item.quantite != null && (
          <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-full">
            {item.quantite} {item.unite}
          </span>
        )}
      </div>
      <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          className="text-sm text-gray-400 dark:text-gray-500 hover:text-orange-500 font-medium"
        >
          Modifier
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="text-sm text-gray-400 dark:text-gray-500 hover:text-red-500 font-medium"
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
