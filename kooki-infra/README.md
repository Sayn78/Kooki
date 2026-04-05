# kooki-infra

Infrastructure as Code pour Kooki - provisionne et configure un VPS Hetzner avec N8N self-hosted pour les workflows IA.

## Ce que ça déploie

```
VPS Hetzner (Ubuntu 22.04)
├── Nginx (reverse proxy + HTTPS via Let's Encrypt)
├── Docker + Docker Compose
│   ├── N8N         (automatisation + workflows IA)
│   └── PostgreSQL  (base de données N8N)
└── Fail2ban + UFW (sécurité)
```

## Prérequis

- [Terraform](https://developer.hashicorp.com/terraform/install) ≥ 1.5
- [Ansible](https://docs.ansible.com/ansible/latest/installation_guide/) ≥ 2.14
- Compte [Hetzner Cloud](https://www.hetzner.com/cloud) avec un token API
- Clé SSH configurée localement
- Un domaine pointant vers l'IP du VPS

## Structure

```
kooki-infra/
├── infra/
│   ├── terraform/              Provisioning VPS
│   │   ├── main.tf             Ressources Hetzner (server, SSH key, firewall)
│   │   ├── providers.tf        Provider hcloud
│   │   ├── variables.tf        Déclaration des variables
│   │   ├── outputs.tf          IP publique du serveur
│   │   └── terraform.tfvars.example  Template des variables (copier → terraform.tfvars)
│   └── ansible/                Configuration du serveur
│       ├── playbooks/
│       │   ├── setup.yml       Setup initial (Docker, Nginx, users, fail2ban)
│       │   └── deploy-n8n.yml  Déploiement N8N + PostgreSQL
│       └── requirements.yml    Rôles Ansible requis
└── n8n/
    ├── docker-compose.yml      N8N + PostgreSQL
    ├── .env.example            Variables d'environnement N8N
    ├── workflow-recipe-generate.json   Workflow génération par critères
    └── workflow-fridge-suggest.json    Workflow suggestions depuis frigo
```

## Déploiement

Voir [`../SETUP.md`](../SETUP.md) pour le guide complet étape par étape.

En résumé :

```bash
# 1. Terraform - provisionner le VPS
cd infra/terraform
cp terraform.tfvars.example terraform.tfvars
# Éditer terraform.tfvars avec le token Hetzner et la clé SSH
terraform init && terraform apply

# 2. Ansible - configurer le serveur
cd ../ansible
ansible-playbook playbooks/setup.yml
ansible-playbook playbooks/deploy-n8n.yml

# 3. N8N - importer les workflows
# Accéder à https://n8n.votre-domaine.fr
# Settings → Import workflow → coller le JSON des workflows
```

## Workflows N8N

### `workflow-recipe-generate.json`
Déclenché par `POST /webhook/recipe-generate` depuis Next.js.

1. Valider le header `x-webhook-secret`
2. Appeler l'API Anthropic (Claude Haiku 4.5) avec les critères de recette
3. Parser la réponse JSON (titre, ingrédients, étapes, conseils, valeurs nutritionnelles)
4. `POST /api/internal/recipe-result` → `status: done` + contenu complet
5. En cas d'erreur → `POST /api/internal/recipe-result` → `status: error`

### `workflow-fridge-suggest.json`
Déclenché par `POST /webhook/fridge-suggest` depuis Next.js.

1. Valider le header `x-webhook-secret`
2. Appeler Anthropic avec la liste des ingrédients du frigo
3. Retourner N suggestions : `{ titre, description, ingredients_utilises, ingredients_manquants }`
4. `POST /api/internal/recipe-result` → `status: done` + suggestions

## Variables sensibles

Les fichiers suivants sont gitignorés et ne doivent **jamais** être commités :

| Fichier | Contenu |
|---------|---------|
| `infra/terraform/terraform.tfvars` | Token API Hetzner |
| `infra/terraform/terraform.tfstate` | État Terraform (IPs, IDs ressources) |
| `infra/ansible/group_vars/production/vault.yml` | Secrets chiffrés Ansible Vault |
| `infra/ansible/inventory/production.ini` | IPs du serveur |
| `n8n/.env` | Clés N8N (encryption key, DB password) |
