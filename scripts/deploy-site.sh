#!/usr/bin/env bash
set -euo pipefail

ENV_NAME="${ENV_NAME:-dev}"
BASE_DOMAIN="${BASE_DOMAIN:-baselayercapital.com}"
AWS_REGION="${AWS_REGION:-us-east-1}"

if [[ "${ENV_NAME}" == "prd" ]]; then
  DOMAIN_NAME="${BASE_DOMAIN}"
else
  DOMAIN_NAME="${ENV_NAME}.${BASE_DOMAIN}"
fi

BUCKET_NAME="${ENV_NAME}.${BASE_DOMAIN}"

npm run build

aws s3 sync dist "s3://${BUCKET_NAME}" \
  --region "${AWS_REGION}" \
  --delete \
  --cache-control "public,max-age=300"

aws s3 sync dist/assets "s3://${BUCKET_NAME}/assets" \
  --cache-control "public,max-age=31536000,immutable" \
  --region "${AWS_REGION}"

DISTRIBUTION_ID="$(
  aws cloudfront list-distributions \
    --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, '${DOMAIN_NAME}')].Id | [0]" \
    --output text
)"

if [[ -z "${DISTRIBUTION_ID}" || "${DISTRIBUTION_ID}" == "None" ]]; then
  echo "Could not find CloudFront distribution for ${DOMAIN_NAME}" >&2
  exit 1
fi

aws cloudfront create-invalidation \
  --distribution-id "${DISTRIBUTION_ID}" \
  --paths "/*" >/dev/null

echo "Deployed https://${DOMAIN_NAME}"
