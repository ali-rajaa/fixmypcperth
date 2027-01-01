#!/usr/bin/env bash
# Old URL audit (owner brief Task 5, January 2027). Run by hand: Actions >
# Old URL audit > Run workflow. A report, never a failure: one
# tab-separated ROW line per address tested, with the number of hops, the
# final address and its status, and every hop (status>where it sent).
#
# Tested: every old address in cloudflare-bulk-redirects.csv on all four
# host forms (http/https, with and without www), plus every live page in
# the sitemap in its http, non-www, .html and trailing-slash forms.
# The goal (brief): one permanent redirect straight to the final address,
# https, www, no .html, no trailing slash.
set -u
cd "$(dirname "$0")"
W=https://www.fixmypcperth.com
# PROBE_URLS (space-separated full URLs) tests only those addresses.
chain() {
  local start="$1" url="$1" hops=0 trail="" code loc out
  while :; do
    out=$(curl -s -o /dev/null -w "%{http_code} %{redirect_url}" --max-time 20 "$url")
    code=${out%% *}; loc=${out#* }
    case "$code" in
      301|302|307|308) trail="$trail $code>$loc"; hops=$((hops+1)); url=${loc%%#*}
                       [ "$hops" -ge 6 ] && break ;;
      *) break ;;
    esac
  done
  printf 'ROW\t%s\t%s\t%s\t%s\t%s\n' "$start" "$hops" "$url" "$code" "${trail# }"
}
export -f chain
if [ -n "${PROBE_URLS:-}" ]; then
  printf '%s\n' $PROBE_URLS | xargs -P 8 -I{} bash -c 'chain "$1"' _ {} | sort
  echo "done"; exit 0
fi
{
  # Old addresses, four host forms each
  cut -d, -f1 cloudflare-bulk-redirects.csv | sed 's|^fixmypcperth\.com||' | while read -r p; do
    [ -n "$p" ] || continue
    for o in https://www.fixmypcperth.com https://fixmypcperth.com http://www.fixmypcperth.com http://fixmypcperth.com; do echo "$o$p"; done
  done
  # Old folders with a trailing slash
  for p in /blog/ /quiz/ /industries/; do echo "$W$p"; done
  # Live pages, from the live sitemap
  curl -s --max-time 30 "$W/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed 's|<loc>https://www.fixmypcperth.com||; s|</loc>||' | while read -r p; do
    if [ -z "$p" ] || [ "$p" = "/" ]; then
      for u in http://fixmypcperth.com/ https://fixmypcperth.com/ http://www.fixmypcperth.com/ "$W/index.html"; do echo "$u"; done
    else
      for u in "http://fixmypcperth.com$p" "https://fixmypcperth.com$p" "http://www.fixmypcperth.com$p" "$W$p.html" "$W$p/"; do echo "$u"; done
    fi
  done
} | xargs -P 8 -I{} bash -c 'chain "$1"' _ {} | sort
echo "done"
