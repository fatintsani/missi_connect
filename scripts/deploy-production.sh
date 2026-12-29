#!/usr/bin/env bash
set -Eeuo pipefail

cd /SERVER/apps/missi_connect

if [[ -z "${IMAGE_TAG:-}" ]]; then
    echo "ERROR: IMAGE_TAG belum ditentukan."
    exit 1
fi

echo "========== DEPLOY MISSICONNECT =========="
echo "Image tag: ${IMAGE_TAG}"

echo
echo "========== PULL IMAGES =========="
docker compose pull

echo
echo "========== DATABASE MIGRATION =========="
docker compose run --rm --no-deps \
    app php artisan migrate --force

echo
echo "========== UPDATE CONTAINERS =========="
docker compose up -d --no-build --wait --wait-timeout 180

echo
echo "========== CONTAINER STATUS =========="
docker compose ps

echo
echo "========== HEALTH STATUS =========="
for container in missiconnect-app missiconnect-web; do
    status=$(docker inspect "$container" \
        --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}no-healthcheck{{end}}')

    echo "$container: $status"

    if [[ "$status" != "healthy" ]]; then
        echo "ERROR: $container belum healthy."
        docker logs --tail 80 "$container" || true
        exit 1
    fi
done

echo
echo "========== DEPLOYMENT SUCCESS =========="
