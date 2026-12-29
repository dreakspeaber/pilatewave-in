#!/usr/bin/env bash
# Builds the site in app/ and deploys it as the Google Cloud function "pilatewave-site".
# Usage: function/deploy.sh PROJECT_ID
set -euo pipefail

project="${1:?usage: function/deploy.sh PROJECT_ID}"
cd "$(dirname "$0")"

npm --prefix ../app ci
npm --prefix ../app run build
rm -rf public
cp -R ../app/dist public

gcloud functions deploy pilatewave-site \
  --project="$project" \
  --region=asia-southeast1 \
  --gen2 \
  --runtime=nodejs22 \
  --source=. \
  --entry-point=site \
  --trigger-http \
  --allow-unauthenticated \
  --memory=256Mi \
  --max-instances=5
