#!/usr/bin/env bash
set -euo pipefail

site=/opt/pantiles/site
origin=http://127.0.0.1:5190
current=$(readlink "$site/current" || true)
case "$current" in
  blue) next=green ;;
  green|'') next=blue ;;
  *) echo "Unexpected release link: $current" >&2; exit 1 ;;
esac

# A late job or a retry of an older run must not roll back a newer deployment.
if [[ -n "$current" ]] && (( GITHUB_RUN_NUMBER < $(cat "$site/current/run") )); then
  echo "A newer run has already deployed."
  exit 0
fi

test -s dist/index.html
lighting=(dist/assets/lighting/irradiance-*.bin dist/assets/mobile/lighting/rooms-*.bin
          dist/assets/mobile/lighting/glass-day-*.webp dist/assets/textures/sky.hdr-*.bin)
bundles=(dist/assets/*.js dist/assets/*.css)
for file in "${bundles[@]}" "${lighting[@]}"; do test -s "$file"; done

mkdir -p "$site/$next/dist"
rsync -rc --delete --chmod=D755,F644 --perms dist/ "$site/$next/dist/"
echo "$GITHUB_RUN_NUMBER" > "$site/$next/run"
echo "$GITHUB_SHA" > "$site/$next/commit"

activate() {
  ln -sfn "$1" "$site/pending"
  mv -Tf "$site/pending" "$site/current"
}

check_origin() {
  local file
  curl -fsS --max-time 10 "$origin/" | cmp - dist/index.html || return 1
  for file in "${bundles[@]}" "${lighting[@]}"; do
    curl -fsS --max-time 10 "$origin/${file#dist/}" | cmp - "$file" || return 1
  done
}

activate "$next"
if ! check_origin; then
  if [[ -n "$current" ]]; then
    activate "$current"
  else
    unlink "$site/current"
  fi
  echo "Origin check failed. Reverted the switch." >&2
  exit 1
fi
echo "Published $GITHUB_SHA to $next."
