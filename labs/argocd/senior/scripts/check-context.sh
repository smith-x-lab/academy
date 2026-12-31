#!/usr/bin/env bash
set -euo pipefail
expected="${1:-kind-gitops-senior}"
actual=$(kubectl config current-context)
if [[ "$actual" != "$expected" || "$expected" != kind-gitops-senior* ]]; then
  echo "STOP: expected disposable context $expected, got $actual" >&2
  exit 1
fi
echo "Confirmed disposable context: $actual"
