#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:?version required}"
FILE="${2:?file required}"
NAME="${3:?asset name required}"
TAG="v${VERSION}"
ALL_ASSETS="UndertalePurple.apk UndertalePurple-Setup.exe UndertalePurple.dmg UndertalePurple-Web.zip"

STAGE="$(mktemp -d)"
cp "$FILE" "$STAGE/$NAME"

PREV="$(gh release view --json tagName -q .tagName 2>/dev/null || true)"

for attempt in 1 2 3 4; do
  if gh release view "$TAG" >/dev/null 2>&1; then break; fi
  if gh release create "$TAG" --title "Undertale Purple $VERSION" --target "$GITHUB_SHA" --latest=false \
       --notes "UNDERTALE: PURPLE $VERSION — Play online: https://undertale-purple.sites.tab.bot/ | Downloads: Android (UndertalePurple.apk), Windows (UndertalePurple-Setup.exe), Mac (UndertalePurple.dmg), Web source (UndertalePurple-Web.zip)."; then
    if [ -n "$PREV" ] && [ "$PREV" != "$TAG" ]; then
      SEED="$(mktemp -d)"
      for a in $ALL_ASSETS; do
        [ "$a" = "$NAME" ] && continue
        gh release download "$PREV" -D "$SEED" -p "$a" >/dev/null 2>&1 || continue
        gh release upload "$TAG" "$SEED/$a" >/dev/null 2>&1 || true
      done
      rm -rf "$SEED"
    fi
    break
  fi
  sleep $((attempt * 5))
done

ok=0
for attempt in 1 2 3 4 5; do
  if gh release upload "$TAG" "$STAGE/$NAME" --clobber; then ok=1; break; fi
  sleep $((attempt * 10))
done
[ "$ok" = 1 ] || { echo "upload of $NAME to $TAG failed"; rm -rf "$STAGE"; exit 1; }
rm -rf "$STAGE"

sleep 3
HAVE="$(gh release view "$TAG" --json assets -q '.assets[].name' 2>/dev/null || true)"
missing=0
for a in $ALL_ASSETS; do echo "$HAVE" | grep -qx "$a" || missing=1; done
if [ "$missing" = 0 ]; then
  gh release edit "$TAG" --latest >/dev/null && echo "$TAG is now Latest"
else
  echo "Uploaded $NAME to $TAG (waiting on remaining assets before marking Latest)"
fi
echo "Published $NAME to $TAG"
