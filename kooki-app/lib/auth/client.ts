"use client";

import { createAuthClient } from "@neondatabase/auth/next";

// Client Neon Auth pour les Client Components.
// Cible le proxy same-origin /api/auth/[...path] (pas d'URL à exposer).
export const authClient = createAuthClient();
