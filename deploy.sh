#!/usr/bin/env bash
# Despliega «La Noche es Nuestra» en Cloudflare Pages (direct upload del asset estático).
# Uso: ./deploy.sh   (requiere wrangler logueado: npx wrangler login)
set -euo pipefail
cd "$(dirname "$0")"

rm -rf dist
mkdir -p dist
cp index.html manifest.webmanifest sw.js _headers dist/
cp -R css js iconos dist/

npx -y wrangler pages deploy dist --project-name=la-noche-es-nuestra --branch=main
