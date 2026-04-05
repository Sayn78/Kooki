# SETUP.md — Guide de déploiement Kooki en production

## Prérequis

- Compte [Hetzner Cloud](https://console.hetzner.cloud/)
- Compte [Supabase](https://supabase.com/)
- Compte [Vercel](https://vercel.com/)
- Compte [Anthropic](https://console.anthropic.com/) (Claude Haiku 4.5)
- Terraform ≥ 1.6 + Ansible installés sur votre machine
- Une clé SSH dédiée au déploiement (`~/.ssh/kooki_deploy_key`)

---

## ÉTAPE 1 — Clé SSH

```bash
ssh-keygen -t ed25519 -f ~/.ssh/kooki_deploy_key -C "deploy@kooki"
cat ~/.ssh/kooki_deploy_key.pub   # Copier pour l'étape Terraform
```

---

## ÉTAPE 2 — Provisionner le VPS avec Terraform

```bash
cd kooki-infra/infra/terraform
cp terraform.tfvars.example terraform.tfvars
# Remplir terraform.tfvars avec vos valeurs
terraform init
terraform apply
```

Terraform crée :
- Un serveur Hetzner CX23 (Ubuntu 22.04)
- Un pare-feu (ports 22, 80, 443, ICMP)
- Une Floating IP stable
- Le fichier `inventory/production.ini` pour Ansible

**→ Noter la Floating IP dans les outputs.**

---

## ÉTAPE 3 — DNS

Créer un enregistrement A dans votre gestionnaire DNS :

```
n8n-kooki.senan.fr  →  <FLOATING_IP>
```

Attendre la propagation (2-5 minutes) avant de continuer.

---

## ÉTAPE 4 — Configurer les secrets Ansible

```bash
cd kooki-infra/infra/ansible

# Créer le fichier vault (chiffré)
ansible-vault edit group_vars/production/vault.yml
```

Remplir avec :

```yaml
vault_n8n_owner_email: "admin@senan.fr"
vault_n8n_owner_password: "mot_de_passe_fort"
vault_n8n_owner_first_name: "Admin"
vault_n8n_owner_last_name: "Kooki"
vault_anthropic_api_key: "sk-ant-..."
vault_n8n_webhook_secret: "generé_avec_openssl_rand_hex_32"
```

---

## ÉTAPE 5 — Déployer le VPS avec Ansible

```bash
cd kooki-infra/infra/ansible

# Installer les collections requises
ansible-galaxy collection install -r requirements.yml

# 1. Configuration initiale (Docker, Nginx, utilisateur deploy)
ansible-playbook playbooks/setup.yml --ask-vault-pass

# 2. Déployer N8N
ansible-playbook playbooks/deploy-n8n.yml --ask-vault-pass
```

Après `setup.yml`, modifier `ansible.cfg` :
```ini
remote_user = deploy  # était root
```

---

## ÉTAPE 6 — Configurer Supabase

1. Créer un nouveau projet Supabase
2. Ouvrir le **SQL Editor** et exécuter dans l'ordre :
   - `kooki-app/db/schema_supabase.sql`
   - `kooki-app/db/rls_policies.sql`
   - `kooki-app/db/auth_hooks.sql`

3. Activer le hook JWT :
   - Dashboard → **Authentication** → **Hooks**
   - Activer **Custom Access Token Hook**
   - Fonction : `public.custom_access_token_hook`

4. Configurer l'email provider (Resend) :
   - Dashboard → **Authentication** → **Providers** → Email
   - Activer **Resend** et entrer votre clé API Resend

5. Configurer les URLs de redirection :
   - Dashboard → **Authentication** → **URL Configuration**
   - Site URL : `https://kooki.senan.fr`
   - Redirect URLs : `https://kooki.senan.fr/auth/callback`

---

## ÉTAPE 7 — Importer les workflows N8N

1. Accéder à `https://n8n-kooki.senan.fr`
2. Se connecter avec les credentials du vault
3. **New Workflow** → **Import from File**
   - Importer `kooki-infra/n8n/workflow-recipe-generate.json`
   - Importer `kooki-infra/n8n/workflow-fridge-suggest.json`
4. Activer les deux workflows (bouton toggle en haut à droite)

---

## ÉTAPE 8 — Déployer sur Vercel

```bash
cd kooki-app
# Pousser sur GitHub d'abord, puis connecter le repo à Vercel
```

Variables d'environnement à configurer dans Vercel Dashboard :

| Variable | Valeur |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clé anon Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | clé service role Supabase |
| `NEXT_PUBLIC_SITE_URL` | `https://kooki.senan.fr` |
| `N8N_WEBHOOK_URL` | `https://n8n-kooki.senan.fr/webhook` |
| `N8N_WEBHOOK_SECRET` | même valeur que le vault Ansible |
| `STRIPE_SECRET_KEY` | *(laisser vide en bêta)* |
| `STRIPE_WEBHOOK_SECRET` | *(laisser vide en bêta)* |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | *(laisser vide en bêta)* |

---

## ÉTAPE 9 — Vérifications post-déploiement

```bash
# N8N health check
curl https://n8n-kooki.senan.fr/healthz

# App health check
curl https://kooki.senan.fr/api/health

# Test inscription → connexion → génération recette
```

---

## Mises à jour N8N

```bash
cd kooki-infra/infra/ansible
ansible-playbook playbooks/deploy-n8n.yml --ask-vault-pass
```

---

## Coûts estimés (production)

| Service | Coût mensuel |
|---------|-------------|
| Hetzner CX23 | ~4 €/mois |
| Supabase (free tier) | 0 € |
| Vercel (hobby) | 0 € |
| Anthropic API | ~1-5 € (selon usage) |
| **Total** | **~5-10 €/mois** |
