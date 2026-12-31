#!/usr/bin/env bash
set -euo pipefail
expected="${1:-k3d-gitops-senior}"
case "$expected" in
  k3d-gitops-senior|k3d-gitops-senior-recovery) ;;
  *) echo "STOP: not an allowed senior lab context: $expected" >&2; exit 1 ;;
esac
actual=$(kubectl config current-context)
if [[ "$actual" != "$expected" ]]; then
  echo "STOP: expected disposable context $expected, got $actual" >&2
  exit 1
fi
echo "Confirmed disposable context: $actual"
