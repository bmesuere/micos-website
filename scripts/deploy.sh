#!/usr/bin/env bash
#
# Builds the site and copies it to a web server with rsync, for hosting outside
# GitHub Pages (such as a UGent web share that offers SSH).
#
#   npm run deploy -- user@server:/path/to/www/          shows the changes, then asks
#   npm run deploy -- --yes user@server:/path/to/www/    does not ask, for automation
#
# Files on the server that are not part of the site are DELETED, except
# .htaccess and .well-known/.
#
# SITE_URL and BASE_PATH set the address, as in the GitHub workflow.
set -euo pipefail

usage() {
	echo "Usage: npm run deploy -- [--yes] [user@server:]/path/to/www/" >&2
	exit 2
}

yes=false
if [[ "${1:-}" == "--yes" ]]; then
	yes=true
	shift
fi
[[ $# -eq 1 && "$1" != -* ]] || usage
target="${1%/}/"

# Without this check, a forgotten path would clear a home directory or a whole disk.
path="${target#*:}"
if [[ "$path" == "/" || "$path" == "~/" || "$path" == "./" || "$path" == "../" ]]; then
	echo "Refusing to deploy to \"$1\": give the folder of the website." >&2
	exit 2
fi

cd "$(dirname "$0")/.."
npm run build
npm run check:links

sync_site() {
	rsync --recursive --links --checksum --compress --delete-after \
		--exclude=/.htaccess --exclude=/.well-known "$@" dist/ "$target"
}

changes="$(sync_site --dry-run --itemize-changes)"
if [[ -z "$changes" ]]; then
	echo "The server is already up to date."
	exit 0
fi

deleted="$(grep '^\*deleting' <<<"$changes" || true)"
echo
echo "Target:  $target"
echo "Upload:  $(grep -c '^[<>]f' <<<"$changes" || true) files"
echo "Delete:  $(grep -c . <<<"$deleted" || true) files and folders"
[[ -z "$deleted" ]] || head -20 <<<"$deleted"

if [[ "$yes" == false ]]; then
	read -r -p "Continue? [y/N] " answer
	[[ "$answer" == [yY] ]] || { echo "Nothing changed."; exit 1; }
fi

sync_site
echo "Deployed."
