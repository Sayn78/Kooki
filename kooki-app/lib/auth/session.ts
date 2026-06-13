import { auth } from "./server";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

// Helper serveur : retourne l'utilisateur de la session courante, ou null.
// À utiliser dans les Route Handlers et Server Components (au lieu de supabase.auth.getUser()).
export async function getSessionUser(): Promise<SessionUser | null> {
  const { data } = await auth.getSession();
  if (!data?.user) return null;
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: data.user.name ?? "",
  };
}
