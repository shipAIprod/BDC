#!/bin/bash
set -e

# Deploy play project to S3 and invalidate CloudFront
# Usage: ./deploy_play.sh <environment>
# Environment: staging, preprod, production

ENVIRONMENT=${1:-staging}
PROJECT_DIR="views/spas/projects/play"

if [ ! -d "$PROJECT_DIR" ]; then
  echo "Error: Project directory $PROJECT_DIR not found"
  exit 1
fi

# Set environment-specific variables
case $ENVIRONMENT in
  staging)
    S3_BUCKET=${PLAY_S3_BUCKET_STAGING:-playqa2.digitaljoy.media}
    CLOUDFRONT_DIST_ID=${PLAY_CLOUDFRONT_DIST_STAGING:-E3NDV4DUOKWH8Q}
    ;;
  preprod)
    S3_BUCKET=${PLAY_S3_BUCKET_PREPROD:-playpre2.digitaljoy.media}
    CLOUDFRONT_DIST_ID=${PLAY_CLOUDFRONT_DIST_PREPROD}
    ;;
  production|prod)
    S3_BUCKET=${PLAY_S3_BUCKET_PROD:-play2.digitaljoy.media}
    CLOUDFRONT_DIST_ID=${PLAY_CLOUDFRONT_DIST_PROD}
    ;;
  *)
    echo "Error: Unknown environment '$ENVIRONMENT'. Use: staging, preprod, or production"
    exit 1
    ;;
esac

if [ -z "$CLOUDFRONT_DIST_ID" ]; then
  echo "Error: CloudFront distribution ID not set for environment '$ENVIRONMENT'"
  exit 1
fi

echo "=========================================="
echo "Deploying play project to $ENVIRONMENT"
echo "S3 Bucket: $S3_BUCKET"
echo "CloudFront Distribution: $CLOUDFRONT_DIST_ID"
echo "=========================================="

cd "$PROJECT_DIR"

# Install dependencies if node_modules doesn't exist or package.json is newer
if [ ! -d "node_modules" ] || [ "package.json" -nt "node_modules" ]; then
  echo "Installing dependencies..."
  npm ci
fi

# Build the project
echo "Building play project for $ENVIRONMENT..."
npm run "$ENVIRONMENT"

if [ ! -d "dist" ]; then
  echo "Error: Build failed - dist directory not found"
  exit 1
fi

# Upload to S3
echo "Uploading to S3 bucket: $S3_BUCKET..."
aws s3 sync dist/ "s3://$S3_BUCKET/" \
  --delete \
  --cache-control "public, max-age=31536000, immutable" \
  --exclude "*.html" \
  --exclude "*.json"

# Upload HTML files with shorter cache
aws s3 sync dist/ "s3://$S3_BUCKET/" \
  --delete \
  --cache-control "public, max-age=0, must-revalidate" \
  --exclude "*" \
  --include "*.html" \
  --include "*.json"

# Create CloudFront invalidation
echo "Creating CloudFront invalidation..."
INVALIDATION_ID=$(aws cloudfront create-invalidation \
  --distribution-id "$CLOUDFRONT_DIST_ID" \
  --paths "/*" \
  --query 'Invalidation.Id' \
  --output text)

echo "=========================================="
echo "Deployment completed successfully!"
echo "Invalidation ID: $INVALIDATION_ID"
echo "=========================================="

