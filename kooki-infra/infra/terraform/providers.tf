terraform {
  required_version = ">= 1.6"

  required_providers {
    hcloud = {
      source  = "hetznercloud/hcloud"
      version = "~> 1.49"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.5"
    }
  }

  # State local pour commencer — upgrade vers Hetzner Object Storage si multi-dev
  # backend "s3" {
  #   endpoint                    = "https://fsn1.your-objectstorage.com"
  #   bucket                      = "kooki-tfstate"
  #   key                         = "production/terraform.tfstate"
  #   region                      = "us-east-1"
  #   skip_credentials_validation = true
  #   skip_metadata_api_check     = true
  #   skip_region_validation      = true
  #   force_path_style            = true
  # }
}

provider "hcloud" {
  token = var.hcloud_token
}
