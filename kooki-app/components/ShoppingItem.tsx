"use client";

import type { ShoppingItem as ShoppingItemType } from "@/types";

interface ShoppingItemProps {
  item: ShoppingItemType;
  onToggle: (id: string, checked: boolean) => void;
  onDelete: (id: string) => void;
}

export default function ShoppingItem({ item, onToggle, onDelete }: ShoppingItemProps) {
  return (
    <div
      className={`flex items-center justify-between border rounded-xl px-4 py-3 group transition-colors ${
        item.checked
          ? "bg-gray-50 dark:bg-gray-700/50 border-gray-100 dark:border-gray-700"
          : "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
      }`}
    >
      <div className="flex items-center gap-3">
        <button
          onClick={() => onToggle(item.id, !item.checked)}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
            item.checked
              ? "bg-green-500 border-green-500 text-white"
              : "border-gray-300 dark:border-gray-600 hover:border-orange-400"
          }`}
        >
          {item.checked && <span className="text-xs">✓</span>}
        </button>
        <span
          className={`font-medium transition-colors ${
            item.checked ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-900 dark:text-gray-100"
          }`}
        >
          {item.nom}
        </span>
        {item.quantite && (
          <span className="text-sm text-gray-400 dark:text-gray-500">{item.quantite}</span>
        )}
      </div>
      <button
        onClick={() => onDelete(item.id)}
        className="text-sm text-gray-300 dark:text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity font-medium"
      >
        ×
      </button>
    </div>
  );
}
