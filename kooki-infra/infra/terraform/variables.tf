variable "hcloud_token" {
  description = "Hetzner Cloud API token (Read & Write)"
  type        = string
  sensitive   = true
}

variable "ssh_public_key" {
  description = "Contenu de la clé publique SSH (pas le chemin) — ex: 'ssh-ed25519 AAAA... deploy@kooki'"
  type        = string
  sensitive   = true
}

variable "server_name" {
  description = "Nom du serveur dans la console Hetzner"
  type        = string
  default     = "kooki-n8n"
}

variable "server_type" {
  description = "Type de serveur Hetzner (cx23 = 2 vCPU / 4 GB RAM)"
  type        = string
  default     = "cx23"

  validation {
    condition     = contains(["cx23", "cx33", "cx43"], var.server_type)
    error_message = "Valeurs autorisées : cx23, cx33, cx43."
  }
}

variable "location" {
  description = "Datacenter Hetzner (fsn1 = Falkenstein DE, nbg1 = Nuremberg DE, hel1 = Helsinki FI)"
  type        = string
  default     = "fsn1"

  validation {
    condition     = contains(["fsn1", "nbg1", "hel1", "ash", "hil"], var.location)
    error_message = "Datacenter invalide."
  }
}

variable "os_image" {
  description = "Image OS (Ubuntu 22.04 LTS recommandé pour Docker)"
  type        = string
  default     = "ubuntu-22.04"
}

variable "n8n_domain" {
  description = "Domaine N8N — doit pointer vers la Floating IP après provisioning"
  type        = string
  # ex: "n8n-kooki.senan.fr"
}

variable "ansible_inventory_path" {
  description = "Chemin de sortie pour le fichier inventory Ansible généré automatiquement"
  type        = string
  default     = "../ansible/inventory/production.ini"
}
