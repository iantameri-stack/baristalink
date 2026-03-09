terraform {
  required_version = ">= 1.5"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }

  backend "s3" {
    bucket         = "baristalink-tfstate"
    key            = "prod/terraform.tfstate"
    region         = "eu-north-1"
    encrypt        = true
    dynamodb_table = "baristalink-tfstate-lock"
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project     = "BaristaLink"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

module "vpc" {
  source      = "./modules/vpc"
  project     = var.project
  environment = var.environment
  vpc_cidr    = var.vpc_cidr
  azs         = var.azs
}

module "cognito" {
  source        = "./modules/cognito"
  project       = var.project
  environment   = var.environment
  callback_urls = var.cognito_callback_urls
}

module "s3" {
  source      = "./modules/s3"
  project     = var.project
  environment = var.environment
}

module "ecr" {
  source      = "./modules/ecr"
  project     = var.project
  environment = var.environment
}

module "rds" {
  source             = "./modules/rds"
  project            = var.project
  environment        = var.environment
  vpc_id             = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids
  ecs_sg_id          = module.ecs.ecs_sg_id
  db_instance_class  = var.db_instance_class
  db_name            = var.db_name
}

module "alb" {
  source            = "./modules/alb"
  project           = var.project
  environment       = var.environment
  vpc_id            = module.vpc.vpc_id
  public_subnet_ids = module.vpc.public_subnet_ids
  certificate_arn   = var.certificate_arn
}

module "ecs" {
  source                   = "./modules/ecs"
  project                  = var.project
  environment              = var.environment
  vpc_id                   = module.vpc.vpc_id
  private_subnet_ids       = module.vpc.private_subnet_ids
  alb_sg_id                = module.alb.alb_sg_id
  target_group_arn         = module.alb.target_group_arn
  ecr_repository_url       = module.ecr.repository_url
  image_tag                = var.image_tag
  db_secret_arn            = module.rds.db_secret_arn
  cognito_user_pool_id     = module.cognito.user_pool_id
  cognito_client_id        = module.cognito.client_id
  s3_bucket_name           = module.s3.bucket_name
  aws_region               = var.aws_region
  desired_count            = var.ecs_desired_count
  cpu                      = var.ecs_cpu
  memory                   = var.ecs_memory
}
