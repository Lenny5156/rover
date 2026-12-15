#!/sh
set -eu
cd "$(dirname "$0")/.."
docker compose up -d --build dev
docker compose ps
echo "Dev: http://localhost:4321/rover/"
