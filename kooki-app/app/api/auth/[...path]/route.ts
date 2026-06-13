import { auth } from "@/lib/auth/server";

// Proxy Neon Auth : route tous les appels d'auth (sign-in, sign-out, session, OAuth…)
export const { GET, POST } = auth.handler();
