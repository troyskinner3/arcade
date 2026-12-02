#!/bin/bash
# Checks the session status files (sessions/README.md): every heading of the template, and an "Updated:" date in the last 7 days.
# Warnings only: it always exits 0. Run: bash sessions/check.sh
cd "$(dirname "$0")" || exit 0
heads=("## Owns" "## Working on" "## Done recently" "## Waiting on" "## For other sessions" "## Owner to-dos" "## Questions for the owner")
now=$(date +%s); n=0; warn=0
for f in *.md; do
  [ "$f" = README.md ] && continue; n=$((n+1))
  for h in "${heads[@]}"; do grep -qx "$h" "$f" || { echo "sessions: $f is missing \"$h\""; warn=1; }; done
  d=$(grep -m1 -o '^Updated: [0-9-]*' "$f" | cut -d' ' -f2)
  if [ -z "$d" ]; then echo "sessions: $f has no \"Updated: YYYY-MM-DD\" line"; warn=1
  else t=$(date -d "$d" +%s 2>/dev/null || echo 0); [ $(( (now - t) / 86400 )) -gt 7 ] && { echo "sessions: $f was last updated $d (over a week ago)"; warn=1; }; fi
  [ "$(wc -l < "$f")" -gt 60 ] && { echo "sessions: $f is long ($(wc -l < "$f") lines): keep it under about 40"; warn=1; }
done
[ $warn = 0 ] && echo "sessions: $n status file(s) OK"
exit 0
