#!/usr/bin/env bash
# First upload to GitHub as lieforse, with Pages switched on. Run once: bash scripts/publish.sh
# Uses that account's gh login for this script only. Your active gh account and global git settings stay as they are.
set -euo pipefail
OWNER=Lieforse; REPO=soelden-ski-map
cd "$(dirname "$0")/.."
GH_TOKEN=$(gh auth token --user "$OWNER") || { echo "gh is not signed in as $OWNER. Run: gh auth login"; exit 1; }
export GH_TOKEN
WHO=$(gh api user -q .login)
[ "$WHO" = "$OWNER" ] || { echo "Signed in as $WHO, not $OWNER. Nothing was uploaded."; exit 1; }
if gh repo view "$OWNER/$REPO" >/dev/null 2>&1; then echo "$OWNER/$REPO already exists. Nothing was uploaded."; exit 1; fi
[ -d .git ] || git init -q -b main
git config user.name "$OWNER"                          # this repo only
git config user.email "$(gh api user -q .id)+$OWNER@users.noreply.github.com"
git add -A
git diff --cached --quiet || git commit -qm "Offline ski map of Sölden: map, routes, run guide, tests and data"
gh repo create "$OWNER/$REPO" --public --description "Offline ski map of Sölden and Hochsölden"
git remote add origin "https://github.com/$OWNER/$REPO.git" 2>/dev/null || git remote set-url origin "https://github.com/$OWNER/$REPO.git"
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -u origin main
gh api -X POST "repos/$OWNER/$REPO/pages" -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/docs' >/dev/null
echo "Done. In a minute or two: https://$OWNER.github.io/$REPO/"
