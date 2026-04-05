"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { FlowButton } from "@/components/ui/flow-button";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/background/background1.jpg')" }}
    >
      <div className="min-h-screen flex items-center justify-center lg:justify-end lg:pr-50 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link href="/"><img src="/logo.png" alt="Kooki" className="h-16 w-auto mx-auto mb-2" /></Link>
            <span className="inline-block bg-white/80 backdrop-blur-sm text-gray-600 px-4 py-1.5 rounded-full text-sm font-medium mt-2">Connectez-vous à votre compte</span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            {process.env.NEXT_PUBLIC_DEMO_MODE === "true" && (
              <div className="mb-5 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 text-sm">
                <p className="font-semibold text-orange-700 mb-1">Compte de démonstration</p>
                <p className="text-orange-600">Email : <span className="font-mono font-medium">demo@kooki.fr</span></p>
                <p className="text-orange-600">Mot de passe : <span className="font-mono font-medium">Demo1234!</span></p>
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 text-gray-900"
                  placeholder="vous@exemple.fr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-400 text-gray-900"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>
              )}

              <FlowButton
                type="submit"
                disabled={loading}
                text={loading ? "Connexion…" : "Se connecter"}
                className="w-full justify-center"
              />
            </form>

            <div className="mt-6 text-center space-y-2">
              <Link
                href="/forgot-password"
                className="text-sm text-orange-500 hover:underline block"
              >
                Mot de passe oublié ?
              </Link>
              {process.env.NEXT_PUBLIC_DEMO_MODE === "true" ? (
                <p className="text-sm text-gray-400">Application en mode démo</p>
              ) : (
                <p className="text-sm text-gray-500">
                  Pas de compte ?{" "}
                  <Link href="/register" className="text-orange-500 font-medium hover:underline">
                    S'inscrire gratuitement
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
