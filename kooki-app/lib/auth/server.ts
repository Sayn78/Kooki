import { createNeonAuth } from "@neondatabase/auth/next/server";

// Instance Neon Auth (Better Auth) côté serveur :
// .handler() (route proxy), .middleware() (protection), .getSession(), signIn/signUp/signOut…
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.NEON_AUTH_COOKIE_SECRET!,
  },
});
