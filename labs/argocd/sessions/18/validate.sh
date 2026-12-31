#!/usr/bin/env bash
set -euo pipefail
for env in dev stage prod; do
  echo "Rendering $env"
  kubectl kustomize "intermediate/overlays/$env" > "${TMPDIR:-/tmp}/course-$env.yaml"
  test -s "${TMPDIR:-/tmp}/course-$env.yaml"
done
echo "All overlays rendered; this does not verify live API admission."
