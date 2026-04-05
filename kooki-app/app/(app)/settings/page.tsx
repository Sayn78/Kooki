"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { FlowButton } from "@/components/ui/flow-button";

export default function SettingsPage() {
  const supabase = createClient();

  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwSuccess, setPwSuccess] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleDark() {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    setPwSuccess(false);

    if (newPassword !== confirm) {
      setPwError("Les mots de passe ne correspondent pas.");
      return;
    }

    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      setPwError(error.message);
    } else {
      setPwSuccess(true);
      setNewPassword("");
      setConfirm("");
    }
    setPwLoading(false);
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Paramètres</h1>
      </div>

      {/* Apparence */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Apparence</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Mode sombre</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Basculer entre le thème clair et sombre</p>
          </div>
          <button
            onClick={toggleDark}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${
              isDark ? "bg-orange-500" : "bg-gray-300 dark:bg-gray-600"
            }`}
            aria-label="Toggle dark mode"
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                isDark ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Changer mot de passe */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Changer le mot de passe</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <input
            type="password"
            required
            minLength={8}
            placeholder="Nouveau mot de passe"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          <input
            type="password"
            required
            placeholder="Confirmer le nouveau mot de passe"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
          {pwError && <p className="text-sm text-red-600 dark:text-red-400">{pwError}</p>}
          {pwSuccess && <p className="text-sm text-green-600 dark:text-green-400">Mot de passe mis à jour</p>}
          <FlowButton
            type="submit"
            disabled={pwLoading}
            text={pwLoading ? "Mise à jour…" : "Mettre à jour"}
            className="w-full justify-center"
          />
        </form>
      </div>

    </div>
  );
}
