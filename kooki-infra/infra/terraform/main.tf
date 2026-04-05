# ─────────────────────────────────────────────
#  Clé SSH
# ─────────────────────────────────────────────
resource "hcloud_ssh_key" "deploy" {
  name       = "${var.server_name}-deploy-key"
  public_key = var.ssh_public_key
}

# ─────────────────────────────────────────────
#  Pare-feu
# ─────────────────────────────────────────────
resource "hcloud_firewall" "n8n" {
  name = "${var.server_name}-firewall"

  # SSH — à restreindre à votre IP fixe en production si possible
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "22"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  # HTTP (Certbot + redirections)
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "80"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  # HTTPS (N8N via Nginx reverse proxy)
  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "443"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  # ICMP (ping — utile pour les health checks)
  rule {
    direction  = "in"
    protocol   = "icmp"
    source_ips = ["0.0.0.0/0", "::/0"]
  }
}

# ─────────────────────────────────────────────
#  Serveur
# ─────────────────────────────────────────────
resource "hcloud_server" "n8n" {
  name        = var.server_name
  server_type = var.server_type
  image       = var.os_image
  location    = var.location

  ssh_keys = [hcloud_ssh_key.deploy.id]

  # cloud-init : mise à jour initiale + configuration Floating IP persistante
  user_data = <<-EOT
    #cloud-config
    package_update: true
    package_upgrade: true
    packages:
      - python3   # requis par Ansible

    write_files:
      - path: /etc/netplan/60-floating-ip.yaml
        permissions: "0600"
        content: |
          network:
            version: 2
            ethernets:
              eth0:
                addresses:
                  - ${hcloud_floating_ip.n8n.ip_address}/32

    runcmd:
      - netplan apply
      - sed -i 's/^PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
      - systemctl restart sshd
  EOT

  depends_on = [hcloud_floating_ip.n8n]

  public_net {
    ipv4_enabled = true
    ipv6_enabled = true
  }

  labels = {
    project = "kooki"
    role    = "n8n"
    env     = "production"
  }

  lifecycle {
    # Protège contre la destruction accidentelle du serveur de production
    prevent_destroy = true
  }
}

# ─────────────────────────────────────────────
#  Floating IP (IP stable même si le serveur est recréé)
# ─────────────────────────────────────────────
resource "hcloud_floating_ip" "n8n" {
  name          = "${var.server_name}-floating-ip"
  type          = "ipv4"
  home_location = var.location

  labels = {
    project = "kooki"
  }
}

resource "hcloud_floating_ip_assignment" "n8n" {
  floating_ip_id = hcloud_floating_ip.n8n.id
  server_id      = hcloud_server.n8n.id
}

resource "hcloud_firewall_attachment" "n8n" {
  firewall_id = hcloud_firewall.n8n.id
  server_ids  = [hcloud_server.n8n.id]
}

# ─────────────────────────────────────────────
#  Génération automatique de l'inventory Ansible
#  → mis à jour à chaque `terraform apply`
# ─────────────────────────────────────────────
resource "local_file" "ansible_inventory" {
  filename = "${path.module}/${var.ansible_inventory_path}"
  content  = <<-INI
    # Généré automatiquement par Terraform — ne pas modifier manuellement
    # Floating IP : ${hcloud_floating_ip.n8n.ip_address}
    # Server IP   : ${hcloud_server.n8n.ipv4_address}
    # Regénérer : cd infra/terraform && terraform apply

    [n8n]
    ${var.n8n_domain} ansible_host=${hcloud_server.n8n.ipv4_address} ansible_user=root ansible_ssh_private_key_file=~/.ssh/kooki_deploy_key

    [n8n:vars]
    env=production

    [production:children]
    n8n
  INI

  # Note : ansible_user=root pour le premier run (setup.yml crée l'user deploy)
  # Après setup.yml, changer ansible_user=deploy dans ansible.cfg
}
