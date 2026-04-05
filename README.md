# Kooki - Générateur de recettes IA

Application SaaS de génération de recettes personnalisées par intelligence artificielle. L'utilisateur renseigne ses critères (type de cuisine, régime, temps, difficulté) et reçoit une recette complète générée par Claude Haiku d'Anthropic, avec ingrédients, étapes, conseils et valeurs nutritionnelles.

## Démo en ligne

**[kooki.vercel.app](https://kooki-demo.senan.fr)** - déploiement Vercel

Compte de démonstration :
- Email : `demo@kooki.fr`
- Mot de passe : `Demo1234!`

> Note : la génération IA est désactivée en démo (N8N non déployé). Les recettes pré-générées sont consultables, le frigo et la liste de courses sont pleinement fonctionnels.

## Fonctionnalités

- Génération de recettes par critères (cuisine, régime, temps, personnes, difficulté, ingrédient principal)
- Suggestions de recettes depuis les ingrédients du frigo
- Historique des recettes avec favoris et recherche
- Frigo virtuel (gestion des ingrédients)
- Liste de courses par catégorie
- Authentification email + vérification
- Interface responsive (sidebar desktop, bottom nav mobile)
- Mode sombre / clair

## Architecture

```
Utilisateur (Next.js)
    │
    ├── POST /api/recettes ──► N8N Webhook ──► Anthropic Claude Haiku 4.5
    │        │                     │
    │        │                     └── POST /api/internal/recipe-result
    │        │
    │        └── Supabase (PostgreSQL + Auth + RLS)
    │
    └── GET /api/recettes/:id (polling toutes les 3s → status: done)
```

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Style | Tailwind CSS v4, GSAP + Lenis (animations) |
| Auth & BDD | Supabase (PostgreSQL, Auth, RLS) |
| IA | Anthropic Claude Haiku 4.5 via N8N |
| Automatisation | N8N self-hosted (Docker) |
| Infra | Hetzner Cloud VPS, Terraform, Ansible |
| Déploiement | Vercel (app) |
| Paiement | Stripe (scaffold, inactif en bêta) |

## Structure du dépôt

```
kooki/
├── kooki-app/         Next.js 16 frontend + API Routes → Vercel
│   ├── app/           Pages, layouts, API routes
│   ├── components/    Composants React
│   ├── lib/           Clients Supabase (server, client, admin)
│   ├── db/            Schéma SQL, politiques RLS, seed démo
│   └── types/         Types TypeScript partagés
│
└── kooki-infra/       Infrastructure as Code
    ├── infra/
    │   ├── terraform/ Provisioning VPS Hetzner
    │   └── ansible/   Configuration Docker + Nginx + N8N
    └── n8n/           Docker Compose + workflows N8N (JSON)
```

## Lancer en local

Voir [kooki-app/README.md](kooki-app/README.md) pour le setup de l'application.

Voir [kooki-infra/README.md](kooki-infra/README.md) pour le déploiement de l'infrastructure et de N8N.

## Sécurité

- RLS (Row Level Security) Supabase : chaque utilisateur ne voit que ses propres données
- Webhooks N8N protégés par `x-webhook-secret` (partagé entre Next.js et N8N)
- Service role Supabase utilisé uniquement côté serveur, jamais exposé au client
- Variables sensibles gérées via Vercel env vars (jamais commitées)
