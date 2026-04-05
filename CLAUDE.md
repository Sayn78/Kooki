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
| `lib/supabase/server.ts` | Client SSR (Server Components + Route Handlers) |
| `lib/supabase/client.ts` | Client navigateur (Client Components) |
| `lib/supabase/admin.ts` | Service role — bypasse RLS, opérations server-side |
| `lib/stripe.ts` | Scaffold Stripe (bêta = inactif) |
| `db/schema_supabase.sql` | Schéma complet : profiles, recipes, fridge_items, shopping_list_items |
| `db/rls_policies.sql` | Politiques RLS (user_id = auth.uid()) |
| `db/auth_hooks.sql` | Hook JWT : injecte subscription_status dans app_metadata |
| `types/index.ts` | Types TypeScript + constantes UI (CUISINE_TYPES, etc.) |
| `kooki-infra/n8n/workflow-recipe-generate.json` | Workflow N8N — génération par critères |
| `kooki-infra/n8n/workflow-fridge-suggest.json` | Workflow N8N — suggestions depuis frigo |

### Routes groups

- `app/(app)/` — routes authentifiées (redirect `/login` si pas de session)
- `app/api/internal/` — endpoints N8N uniquement, validés par `x-webhook-secret` (pas de JWT)
- `app/api/auth/` — endpoints auth publics
- `app/auth/callback/` — handler liens email Supabase (vérification + reset password)

### Pattern session (Supabase)

```typescript
// Server Components / Route Handlers
import { createClient } from "@/lib/supabase/server"
const supabase = await createClient()
const { data: { user } } = await supabase.auth.getUser()
if (!user) redirect("/login")

// Client Components
import { createClient } from "@/lib/supabase/client"
const supabase = createClient()
await supabase.auth.signInWithPassword({ email, password })
await supabase.auth.signOut()
```

### Schéma DB (4 tables)

```
profiles              id (= auth.users.id), email, display_name, stripe_*, subscription_status
  └── recipes         id, user_id, title, status, criteria (JSONB), content (JSONB), is_favorite
  └── fridge_items    id, user_id, nom, quantite, unite, categorie
  └── shopping_list_items  id, user_id, nom, quantite, categorie, checked, ordre
```

`recipes.status` : `pending | processing | done | error`
`recipes.criteria.source` : `"criteria"` (génération manuelle) | `"frigo"` (suggestions frigo)

### Variables d'environnement

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service role (serveur uniquement) |
| `NEXT_PUBLIC_SITE_URL` | URL déployée — pour les redirections email |
| `N8N_WEBHOOK_URL` | URL base des webhooks N8N |
| `N8N_WEBHOOK_SECRET` | Secret partagé Next.js ↔ N8N |
| `STRIPE_SECRET_KEY` | Clé Stripe (scaffold, vide en bêta) |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe |
