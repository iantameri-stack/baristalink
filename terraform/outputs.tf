output "alb_dns_name" {
  description = "ALB DNS name — point your domain's CNAME/A record here"
  value       = module.alb.alb_dns_name
}

output "ecr_repository_url" {
  description = "ECR URL for pushing Docker images"
  value       = module.ecr.repository_url
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID (needed in mobile app config)"
  value       = module.cognito.user_pool_id
}

output "cognito_client_id" {
  description = "Cognito App Client ID (needed in mobile app config)"
  value       = module.cognito.client_id
}

output "s3_bucket_name" {
  description = "S3 bucket for photo uploads"
  value       = module.s3.bucket_name
}

output "cdn_domain" {
  description = "CloudFront domain for serving photos"
  value       = module.s3.cdn_domain
}

output "rds_endpoint" {
  description = "RDS host (stored in Secrets Manager — do not use directly)"
  value       = module.rds.endpoint
  sensitive   = true
}

output "ecs_cluster_name" {
  value = module.ecs.cluster_name
}

output "ecs_service_name" {
  value = module.ecs.service_name
}
