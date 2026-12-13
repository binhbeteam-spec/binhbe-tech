#!/usr/bin/env bash
set -euo pipefail

APP_ROOT=/var/www/binhbe-tech
REPO_URL="${REPO_URL:-https://github.com/binhbeteam-spec/binhbe-tech.git}"
BRANCH=main
KEEP=5
PORT=3005
SHA="${1:-$BRANCH}"

exec 9>"$APP_ROOT/.deploy.lock"
flock -n 9 || { echo "Đang có một lần deploy khác chạy, thoát."; exit 1; }

REL="$APP_ROOT/releases/$(date +%Y%m%d-%H%M%S)-${SHA:0:7}"
PREV="$(readlink -f "$APP_ROOT/current" 2>/dev/null || true)"
cleanup_failed() { echo "Deploy thất bại, giữ nguyên bản đang chạy."; rm -rf "$REL"; }
trap cleanup_failed ERR

echo "==> Lấy mã nguồn ($SHA)"
git clone --quiet --no-checkout "$REPO_URL" "$REL"
git -C "$REL" fetch --quiet origin "$BRANCH"
git -C "$REL" checkout --quiet --detach "$([ "$SHA" = "$BRANCH" ] && echo "origin/$BRANCH" || echo "$SHA")"

echo "==> Nạp .env.production & sao lưu dữ liệu SQLite + uploads"
ln -s "$APP_ROOT/shared/.env.production" "$REL/.env.production"
mkdir -p "$APP_ROOT/shared/data" "$APP_ROOT/shared/data/uploads" "$APP_ROOT/shared/data-backups"
if [ -f "$APP_ROOT/shared/data/binhbe.db" ]; then
  BACKUP_DIR="$APP_ROOT/shared/data-backups/$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$BACKUP_DIR"
  cp -a "$APP_ROOT/shared/data/binhbe.db" "$BACKUP_DIR/"
  ls -1dt "$APP_ROOT"/shared/data-backups/* 2>/dev/null | tail -n +11 | xargs -r rm -rf
fi

echo "==> Cài thư viện và build Next.js"
cd "$REL"
npm ci --no-audit --no-fund
npm run build

echo "==> Chuyển sang bản mới"
ln -sfn "$REL" "$APP_ROOT/current"
cp -f "$REL/deploy/ecosystem.config.cjs" "$APP_ROOT/ecosystem.config.cjs"

pm2 startOrReload "$APP_ROOT/ecosystem.config.cjs" --update-env
pm2 save >/dev/null || true

echo "==> Kiểm tra sức khỏe /api/health"
ok=0
for i in $(seq 1 20); do
  if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/api/health"; then ok=1; break; fi
  sleep 2
done

if [ "$ok" != 1 ]; then
  echo "Bản mới không phản hồi. Quay về bản cũ."
  trap - ERR
  if [ -n "$PREV" ] && [ -d "$PREV" ]; then
    ln -sfn "$PREV" "$APP_ROOT/current"
    pm2 reload "$APP_ROOT/ecosystem.config.cjs" --update-env
  fi
  rm -rf "$REL"
  exit 1
fi

trap - ERR
echo "==> Dọn bản cũ (giữ $KEEP bản gần nhất)"
ls -1dt "$APP_ROOT"/releases/* | tail -n +$((KEEP + 1)) | xargs -r rm -rf
pm2 save >/dev/null
echo "Đã cập nhật binhbe.tech -> $(basename "$REL")"
