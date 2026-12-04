#!/bin/sh
# Builds the app with prototype mode off (PROTOTYPE=on to prove the check can fail) by running `build.command` from
# protolane.config.json, and scans its `build.output` folders for the prototype badge marker, and for the MSW worker
# file unless protolane.config.json says the app ships its own.
# Exit 0 none found, 1 fake code found, 2 no build in the config or the build failed. Mode rules: <prototype>/mode.ts.
root=$(cd "$(dirname "$0")/../.." && pwd)
key() { node -p "const v = require('$root/protolane.config.json').$1; [v ?? ''].flat().join(' ')"; }
cd "$root/$(key app)" || exit 2
command=$(key build?.command)
output=$(key build?.output)
if [ -z "$command" ] || [ -z "$output" ]; then
  echo "check-prod-bundle: protolane.config.json has no build.command and build.output for this app" >&2
  exit 2
fi
PROTOTYPE=${PROTOTYPE:-off} sh -c "$command" || exit 2
for dir in $output; do
  [ -d "$dir" ] || { echo "check-prod-bundle: the build wrote no $dir (build.output in protolane.config.json)" >&2; exit 2; }
done
found=$(grep -rl 'data-prototype-badge' $output; [ "$(key ownServiceWorker)" = true ] || find $output -name 'mockServiceWorker*.js')
if [ -n "$found" ]; then
  echo "check-prod-bundle: fake code in the build:" $found >&2
  exit 1
fi
echo "check-prod-bundle: no prototype marker or fake worker in the build"
