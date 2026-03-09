output "bucket_name" { value = aws_s3_bucket.photos.id }
output "cdn_domain"  { value = aws_cloudfront_distribution.photos.domain_name }
