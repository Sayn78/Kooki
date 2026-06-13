import { auth } from "@/lib/auth/server";

// Next.js 16 : proxy.ts remplace middleware.ts.
// Valide la session et redirige les routes protégées vers /login.
export default auth.middleware({
  loginUrl: "/login",
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/recettes/:path*",
    "/frigo/:path*",
    "/courses/:path*",
    "/settings/:path*",
  ],
};
