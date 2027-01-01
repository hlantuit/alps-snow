#!/bin/bash
# The fast-changing data (station observations, snow profiles, avalanche level, resort reports, open runs, Sentinel-2
# images, snow map) and the Instagram videos and pictures are not stored on main: with their history the repository grew by 0.2-0.3 GB a day (17 Dec 2026).
# They live on the branch "live", which always holds ONE commit without history; .gitignore lists the same files.
#   bash scripts/live.sh load                      put the current live files into the working tree (do this after a checkout)
#   bash scripts/live.sh save "<message>" [dirs…]  send the live files changed since the load (only below these folders)
# Several jobs save at the same time: each sends only the files it changed, on top of the branch as it is at that
# moment, and tries again if another job was faster (--force-with-lease).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
BASE=$(git rev-parse --git-path live-base)
IDX=$(mktemp -u); trap 'rm -f "$IDX" "$IDX.lock"' EXIT
tip() { git fetch -q --no-tags origin +refs/heads/live:refs/live/tip && git rev-parse refs/live/tip; }
files() { # live files in the working tree, below the given folders (a ski area, snowmap, social; default: all)
  [ $# -gt 0 ] || set -- $(ls -d */data | cut -d/ -f1) snowmap social
  for d in "$@"; do d=${d%/}
    case $d in
    snowmap) [ ! -d $d ] || find $d -type f \( -name snow-map.json -o -name snow-map.png -o -name 'new-*.png' -o -name 'line-*.png' -o -name 'gust-*.png' -o -name 'sun-*.png' -o -name cover.png -o -name 'day-*.jpg' -o -name day.json -o -name accuracy.json -o -path '*/forecasts/*.json' -o -path '*/wx/*' \) ;;
    social) [ ! -d $d ] || find $d -type f \( -name '*.mp4' -o -name '*.jpg' \) ;;
    *) [ ! -d "$d/data" ] || find "$d/data" -type f \( -name snowprofile.json -o -name avalanche.json -o -name obs.json -o -name resort.json \
         -o -name open.json -o -name history.json -o -name bulletin.json -o -name s2.json -o -name s2-rgb.jpg -o -name s2-snow.png \) ;;
    esac
  done
}
case ${1:-} in
load)
  t=$(tip)
  GIT_INDEX_FILE=$IDX git read-tree "$t"
  GIT_INDEX_FILE=$IDX git checkout-index -a -f
  echo "$t" > "$BASE"
  echo "live data: $(git ls-tree -r --name-only "$t" | wc -l) files, $(git log -1 --format=%cd "$t")" ;;
save)
  m=$2; shift 2
  [ -f "$BASE" ] || { echo "run 'live.sh load' first"; exit 1; }
  base=$(cat "$BASE")
  GIT_INDEX_FILE=$IDX git read-tree "$base"
  files "$@" | GIT_INDEX_FILE=$IDX git update-index --add --stdin
  # new mode, new blob, path of every changed file
  ch=$(GIT_INDEX_FILE=$IDX git diff-index --cached --raw --no-renames --abbrev=40 "$base" | awk '{split($0,a,"\t"); print $2, $4 "\t" a[2]}')
  [ -n "$ch" ] || { echo "live data: no changes"; exit 0; }
  for i in 1 2 3 4 5 6 7 8; do
    t=$(tip); rm -f "$IDX"
    GIT_INDEX_FILE=$IDX git read-tree "$t"
    printf '%s\n' "$ch" | GIT_INDEX_FILE=$IDX git update-index --index-info
    tree=$(GIT_INDEX_FILE=$IDX git write-tree)
    c=$(git commit-tree "$tree" -m "$m")   # no parent: the branch keeps no history
    if git push -q --force-with-lease=refs/heads/live:"$t" origin "$c":refs/heads/live; then
      echo "live data: $(printf '%s\n' "$ch" | wc -l) files saved"; exit 0; fi
    sleep $((3 + RANDOM % 10))
  done
  echo "live data: could not save"; exit 1 ;;
*) echo "usage: live.sh load | save <message> [folders]"; exit 2 ;;
esac
