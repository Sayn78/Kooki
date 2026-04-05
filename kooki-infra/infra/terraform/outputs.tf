output "server_ip" {
  description = "IP publique du serveur (éphémère — utilisez floating_ip pour le DNS)"
  value       = hcloud_server.n8n.ipv4_address
}

output "floating_ip" {
  description = "Floating IP stable → à pointer dans votre DNS (A record pour n8n_domain)"
  value       = hcloud_floating_ip.n8n.ip_address
}

output "server_id" {
  description = "ID Hetzner du serveur (utile pour les commandes hcloud CLI)"
  value       = hcloud_server.n8n.id
}

output "next_steps" {
  description = "Instructions post-provisioning"
  value       = <<-MSG

    ✅ VPS Kooki provisionné.

    ÉTAPE 1 — Configurer le DNS :
      Créer un enregistrement A :  ${var.n8n_domain}  →  ${hcloud_floating_ip.n8n.ip_address}
      (attendre la propagation DNS avant de lancer Ansible)

    ÉTAPE 2 — Premier déploiement :
      cd ../ansible
      ansible-playbook playbooks/setup.yml --ask-vault-pass
        (crée l'user deploy, installe Docker + Nginx)

      ansible-playbook playbooks/deploy-n8n.yml --ask-vault-pass
        (déploie N8N + certificat SSL)

    ÉTAPE 3 — Changer l'user SSH dans ansible.cfg :
      remote_user = deploy   (au lieu de root)

    ÉTAPE 4 — Accéder à N8N :
      https://${var.n8n_domain}

    ÉTAPE 5 — Importer les workflows N8N :
      kooki-infra/n8n/workflow-recipe-generate.json
      kooki-infra/n8n/workflow-fridge-suggest.json
  MSG
}
