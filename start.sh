#!/usr/bin/env source
# -*- coding: utf-8 -*-
# Local development only. Sourcing this script:
#   1. reads the dev portal's Cognito settings from SSM Parameter Store (/portal/dev/cognito/*)
#   2. exports them as the VITE_* variables src/utils/env.ts falls back to when env.js is empty
#   3. starts the Vite dev server on http://localhost:3000
#
# Nothing is written to disk: the values live only in this shell's environment.
#
# REQUIRED CLI: aws, jq
#
# AWS ACCESS: the parameters are in the frontend account (062700129539, ap-southeast-2). Use any
# profile that can read them, for example:
#     aws sso login --profile umccr-frontend-prod-admin
#     export AWS_PROFILE=umccr-frontend-prod-admin
#
# USAGE (recommended):
#     make start            # or: pnpm start
# Or source it yourself:
#     source start.sh
#     source start.sh unset
#
# Sign-in redirects back to http://localhost:3000, which is registered on the shared portal
# Cognito app client; another port would be rejected with `redirect_mismatch`.
#
# Try to be POSIX-y. Only tested on macOS! Contrib welcome for other OSs.

if [ "$(ps -p $$ -ocomm=)" = 'zsh' ] || [ "${BASH_SOURCE[0]}" -ef "$0" ]
then
    ps -p $$ -oargs=
    echo "YOU SHOULD SOURCE THIS SCRIPT, NOT EXECUTE IT!"
    exit 1
fi

if [ -n "$1" ] && [ "$1" = "unset" ]; then
  unset VITE_REGION
  unset VITE_COG_USER_POOL_ID
  unset VITE_COG_APP_CLIENT_ID
  unset VITE_OAUTH_DOMAIN
  unset VITE_COG_IDENTITY_PROVIDERS
  echo "UNSET VITE ENV VAR"
  return 0
fi

command -v aws >/dev/null 2>&1 || {
  echo >&2 "AWS CLI COMMAND NOT FOUND. ABORTING..."
  return 1
}

command -v jq >/dev/null 2>&1 || {
  echo >&2 "JQ COMMAND NOT FOUND. ABORTING..."
  return 1
}

# The portal's user pool and parameters are in ap-southeast-2, whatever region the profile defaults to.
region="ap-southeast-2"
ssm_path="/portal/dev"

# One call for every parameter under the path; jq picks the four Cognito ones by name.
if ! params=$(aws ssm get-parameters-by-path --path "$ssm_path" --recursive --with-decryption \
  --region "$region" --output json); then
  echo >&2 "Halt: could not read SSM ${ssm_path}. Sign in first, e.g."
  echo >&2 "  aws sso login --profile umccr-frontend-prod-admin && export AWS_PROFILE=umccr-frontend-prod-admin"
  return 1
fi

ssm_value() {
  printf '%s' "$params" | jq -r --arg name "${ssm_path}/cognito/$1" \
    '.Parameters[] | select(.Name == $name) | .Value'
}

user_pool_id=$(ssm_value user_pool_id)
app_client_id=$(ssm_value app_client_id)
oauth_domain=$(ssm_value oauth_domain)
# A StringList, so already comma-separated; the app splits it.
identity_providers=$(ssm_value identity_providers)

if [ -z "$user_pool_id" ] || [ -z "$app_client_id" ] || [ -z "$oauth_domain" ]; then
  echo >&2 "Halt: ${ssm_path}/cognito/{user_pool_id,app_client_id,oauth_domain} not all found."
  echo >&2 "Check AWS_PROFILE points at the frontend account (062700129539)."
  return 1
fi

export VITE_REGION="$region"
export VITE_COG_USER_POOL_ID="$user_pool_id"
export VITE_COG_APP_CLIENT_ID="$app_client_id"
export VITE_OAUTH_DOMAIN="$oauth_domain"
export VITE_COG_IDENTITY_PROVIDERS="$identity_providers"

unset params user_pool_id app_client_id oauth_domain identity_providers
unset -f ssm_value

env | grep '^VITE_'

pnpm exec vite --port 3000 --strictPort
