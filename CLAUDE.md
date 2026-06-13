# CLAUDE.md — Kooki

Guide de développement pour Claude Code.

## Commandes

Depuis `kooki-app/` :

```bash
npm install          # Installer les dépendances
npm run dev          # Démarrer le serveur de dev (http://localhost:3000)
npm run build        # Build production (valide TypeScript + Next.js)
npm run lint         # ESLint
npm run start        # Servir le build de production
npm run db:push      # Appliquer le schéma Drizzle sur Neon (drizzle-kit push)
npm run db:seed      # Créer le compte démo + données (db/seed.mjs)
```

N8N (depuis `kooki-infra/n8n/`) :

```bash
docker compose up -d        # Démarrer N8N
docker compose logs -f n8n  # Voir les logs
docker compose down         # Arrêter
```

## Architecture

### Deux parties

- **`kooki-app/`** — Next.js 16 frontend + API → déployé sur Vercel
- **`kooki-infra/`** — IaC (Terraform + Ansible) + N8N self-hosted (VPS Hetzner)

Communication via webhooks protégés par `N8N_WEBHOOK_SECRET`.

### Flux de génération de recette

```
User soumet les critères (RecipeCriteria.tsx)
  → POST /api/recettes (crée recipes row, status: pending)
  → fire-and-forget POST à N8N_WEBHOOK_URL/recipe-generate

N8N workflow (5 étapes) :
  1. Valider x-webhook-secret → POST /api/internal/recipe-result (status: processing)
  2. HTTP Request → Anthropic API (Claude Haiku 4.5)
  3. Parser la réponse JSON
  4. POST /api/internal/recipe-result (status: done + content)
  5. [En cas d'erreur] POST /api/internal/recipe-result (status: error)

Frontend poll GET /api/recettes/:id toutes les 3s jusqu'à status=done/error
```

### Flux frigo

```
User clique "Suggérer des recettes" (frigo/page.tsx)
  → POST /api/frigo/suggest (récupère tous les fridge_items, crée recipes row)
  → fire-and-forget POST à N8N_WEBHOOK_URL/fridge-suggest
  → redirige vers /recettes/:id (polling identique)
```

### Fichiers clés

| Fichier | Rôle |
|---------|------|
| `lib/db/schema.ts` | Schéma Drizzle (profiles, recipes, fridge_items, shopping_list_items) |
| `lib/db/index.ts` | Client Drizzle sur le driver HTTP `@neondatabase/serverless` |
| `lib/auth/server.ts` | Instance Neon Auth serveur (`.handler()`, `.middleware()`, `.getSession()`) |
| `lib/auth/client.ts` | Client Neon Auth navigateur (`authClient`) |
| `lib/auth/session.ts` | Helper `getSessionUser()` pour Route Handlers + Server Components |
| `lib/api.ts` | Helpers de réponse (`unauthorized`, `notFound`, `serverError`) |
| `app/api/auth/[...path]/route.ts` | Proxy Neon Auth (sign-in, sign-out, session…) |
| `proxy.ts` | Middleware Next 16 — protège les routes via Neon Auth |
| `db/seed.mjs` | Seed compte démo + données (idempotent) |
| `lib/stripe.ts` | Scaffold Stripe (bêta = inactif) |
| `types/index.ts` | Types TypeScript + constantes UI (CUISINE_TYPES, etc.) |
| `kooki-infra/n8n/workflow-recipe-generate.json` | Workflow N8N — génération par critères |
| `kooki-infra/n8n/workflow-fridge-suggest.json` | Workflow N8N — suggestions depuis frigo |

### Routes groups

- `app/(app)/` — routes authentifiées (protégées par `proxy.ts` + `getSessionUser()` dans le layout)
- `app/api/internal/` — endpoints N8N uniquement, validés par `x-webhook-secret` (pas de session)
- `app/api/auth/[...path]/` — proxy Neon Auth (toutes les requêtes d'auth passent par là)

Mode démo : compte unique `demo@kooki.fr`, connexion seulement (pas d'inscription ni de
mot de passe oublié).

### Pattern session (Neon Auth)

```typescript
// Server Components / Route Handlers
import { getSessionUser } from "@/lib/auth/session"
const user = await getSessionUser()        // { id, email, name } | null
if (!user) redirect("/login")              // ou return unauthorized() dans une route
// Les Server Components qui lisent la session doivent exporter `dynamic = "force-dynamic"`

// Client Components
import { authClient } from "@/lib/auth/client"
await authClient.signIn.email({ email, password })
await authClient.signOut()
```

### Schéma DB (4 tables)

```
profiles              id (= neon_auth."user".id, UUID), email, display_name, stripe_*, subscription_status
  └── recipes         id, user_id, title, status, criteria (JSONB), content (JSONB), is_favorite
  └── fridge_items    id, user_id, nom, quantite, unite, categorie
  └── shopping_list_items  id, user_id, nom, quantite, categorie, checked, ordre
```

- Pas de RLS : l'isolation par utilisateur est faite côté app (filtre `user_id` dans chaque requête Drizzle).
- L'identité vit dans le schéma `neon_auth` (géré par Neon Auth) ; `profiles.id` y fait référence par convention (pas de FK dure vers `neon_auth`).
- `recipes.status` : `pending | processing | done | error`
- `recipes.criteria.source` : `"criteria"` (génération manuelle) | `"frigo"` (suggestions frigo) | `"frigo_saved"`

### Variables d'environnement

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Chaîne de connexion Neon Postgres (pooled en prod) |
| `NEON_AUTH_BASE_URL` | URL du service Neon Auth (Console → Auth → Configuration) |
| `NEON_AUTH_COOKIE_SECRET` | Secret de signature des cookies de session (32+ car., serveur uniquement) |
| `NEXT_PUBLIC_SITE_URL` | URL déployée — base des liens/redirections |
| `NEXT_PUBLIC_DEMO_MODE` | `"true"` affiche les identifiants démo sur le login |
| `N8N_WEBHOOK_URL` | URL base des webhooks N8N |
| `N8N_WEBHOOK_SECRET` | Secret partagé Next.js ↔ N8N |
| `STRIPE_SECRET_KEY` | Clé Stripe (scaffold, vide en bêta) |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe |
