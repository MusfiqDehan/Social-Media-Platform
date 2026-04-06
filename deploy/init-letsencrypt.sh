#!/bin/bash
# =============================================================================
# init-letsencrypt.sh
#
# One-time script to bootstrap SSL certificates with Let's Encrypt before
# starting the full production stack.
#
# Run ONCE on the VPS after cloning the repo:
#   chmod +x deploy/init-letsencrypt.sh
#   ./deploy/init-letsencrypt.sh
# =============================================================================

set -e

# ---------------------------------------------------------------------------
# Configuration — update these values
# ---------------------------------------------------------------------------
DOMAINS=("socialmedia-api.musfiqdehan.com" "socialmedia.musfiqdehan.com")
EMAIL="your-email@example.com"   # ← change to your email
STAGING=0                        # set to 1 to test with Let's Encrypt staging CA
# ---------------------------------------------------------------------------

DATA_PATH="./certbot"
RSA_KEY_SIZE=4096

if [ -d "$DATA_PATH/conf/live/${DOMAINS[0]}" ]; then
  read -p "Existing certificates found. Continue and overwrite? (y/N) " decision
  if [ "$decision" != "Y" ] && [ "$decision" != "y" ]; then
    exit 0
  fi
fi

echo "### Downloading recommended TLS parameters ..."
mkdir -p "$DATA_PATH/conf"
if [ ! -e "$DATA_PATH/conf/options-ssl-nginx.conf" ] || [ ! -e "$DATA_PATH/conf/ssl-dhparams.pem" ]; then
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf \
    -o "$DATA_PATH/conf/options-ssl-nginx.conf"
  curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem \
    -o "$DATA_PATH/conf/ssl-dhparams.pem"
fi

echo "### Creating temporary self-signed certificates ..."
for DOMAIN in "${DOMAINS[@]}"; do
  CERT_PATH="$DATA_PATH/conf/live/$DOMAIN"
  mkdir -p "$CERT_PATH"
  docker run --rm -v "$(pwd)/$DATA_PATH/conf:/etc/letsencrypt" \
    certbot/certbot \
    certonly --standalone \
    --preferred-challenges http \
    -d "$DOMAIN" \
    --register-unsafely-without-email \
    --agree-tos \
    --force-renewal \
    --staging 2>/dev/null || \
  openssl req -x509 -nodes -newkey "rsa:$RSA_KEY_SIZE" -days 1 \
    -keyout "$CERT_PATH/privkey.pem" \
    -out "$CERT_PATH/fullchain.pem" \
    -subj "/CN=localhost" 2>/dev/null
done

echo "### Starting nginx (HTTP only) ..."
# Temporarily use the HTTP-only portion by starting nginx; certbot needs port 80 reachable
docker compose -f docker-compose.prod.yml up --force-recreate -d nginx

echo "### Waiting for nginx to start ..."
sleep 5

echo "### Requesting Let's Encrypt certificates ..."
STAGING_ARG=""
if [ "$STAGING" != "0" ]; then
  STAGING_ARG="--staging"
fi

for DOMAIN in "${DOMAINS[@]}"; do
  docker compose -f docker-compose.prod.yml run --rm certbot \
    certonly --webroot \
    --webroot-path=/var/www/certbot \
    $STAGING_ARG \
    --email "$EMAIL" \
    --agree-tos \
    --no-eff-email \
    --force-renewal \
    -d "$DOMAIN"
done

echo "### Reloading nginx with HTTPS ..."
docker compose -f docker-compose.prod.yml exec nginx nginx -s reload

echo ""
echo "=== SSL bootstrap complete. ==="
echo "Start the full stack with:"
echo "  docker compose -f docker-compose.prod.yml up -d"
