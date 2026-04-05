# kooki-app

Application Next.js 16 (App Router) - frontend et API de Kooki.

## Lancer en local

```bash
cd kooki-app
npm install
cp .env.example .env.local   # remplir les variables
npm run dev                  # http://localhost:3000
```

```bash
npm run build   # build production (valide TypeScript + Next.js)
npm run lint    # ESLint
npm run start   # servir le build de production
```

## Variables d'environnement

Copier `.env.example` vers `.env.local` et renseigner :

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé service role (serveur uniquement) |
| `NEXT_PUBLIC_SITE_URL` | URL déployée (pour les redirections email) |
| `N8N_WEBHOOK_URL` | URL base des webhooks N8N (laisser vide = mode démo) |
| `N8N_WEBHOOK_SECRET` | Secret partagé Next.js ↔ N8N |
| `NEXT_PUBLIC_DEMO_MODE` | `true` pour afficher le bandeau démo sur /login |
| `STRIPE_SECRET_KEY` | Clé Stripe (scaffold, laisser vide en bêta) |
| `STRIPE_WEBHOOK_SECRET` | Secret webhook Stripe |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe |

> Si `N8N_WEBHOOK_URL` et `N8N_WEBHOOK_SECRET` sont vides, la génération de recettes passe immédiatement en `status: error` au lieu de rester bloquée en `pending`.

## Structure des routes

### Publiques

| Route | Description |
|-------|-------------|
| `/` | Landing page animée (GSAP + Lenis) |
| `/login` | Connexion email + mot de passe |
| `/register` | Création de compte |
| `/forgot-password` | Réinitialisation mot de passe |
| `/reset-password` | Confirmation du nouveau mot de passe |
| `/verify-email` | Page de confirmation après inscription |
| `/auth/callback` | Handler Supabase (vérification email, reset password) |

### Authentifiées (`app/(app)/`)

Toutes redirigent vers `/login` si pas de session (vérification dans le layout serveur).

| Route | Description |
|-------|-------------|
| `/dashboard` | Formulaire de génération de recette |
| `/frigo` | Gestion des ingrédients + suggestions |
| `/recettes` | Historique, recherche, favoris |
| `/courses` | Liste de courses par catégorie |
| `/settings` | Changer mot de passe, thème, déconnexion |

### API Routes

| Endpoint | Description |
|----------|-------------|
| `POST /api/recettes` | Lance la génération (crée row pending → webhook N8N) |
| `GET /api/recettes/:id` | Polling statut recette |
| `GET/POST /api/frigo` | Gestion frigo |
| `POST /api/frigo/suggest` | Suggestions depuis frigo |
| `GET/POST /api/courses` | Gestion liste de courses |
| `POST /api/internal/recipe-result` | Webhook N8N → met à jour la recette |

## Pattern authentification (Supabase)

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
```

## Base de données

Schéma complet : [`db/schema_supabase.sql`](db/schema_supabase.sql)  
Politiques RLS : [`db/rls_policies.sql`](db/rls_policies.sql)  
Seed démo : [`db/seed_demo.sql`](db/seed_demo.sql)

```
profiles              id (= auth.users.id), email, display_name, stripe_*, subscription_status
  └── recipes         id, user_id, title, status, criteria (JSONB), content (JSONB), is_favorite
  └── fridge_items    id, user_id, nom, quantite, unite, categorie
  └── shopping_list_items  id, user_id, nom, quantite, categorie, checked, ordre
```

`recipes.status` : `pending | processing | done | error`

## Déploiement Vercel

1. Connecter le repo GitHub à Vercel
2. Définir **Root Directory** → `kooki-app`
3. Configurer les variables d'environnement dans le dashboard Vercel
4. Mettre à jour les URL de redirection dans Supabase → Auth → URL Configuration
