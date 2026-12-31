#!/usr/bin/env bash
set -euo pipefail
: "${REPO_URL:?Export your GitHub fork HTTPS URL first}"
# Allow only a conventional GitHub HTTPS URL (no credentials or sed metacharacters).
if [[ ! "$REPO_URL" =~ ^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+\.git$ ]]; then
  echo "Use a normal GitHub HTTPS URL ending in .git" >&2; exit 1
fi
version="${ARGOCD_VERSION:-v3.5.12}"
context="${COURSE_CONTEXT:-kind-gitops-senior}"
bash senior/scripts/check-context.sh "$context"
kubectl create namespace argocd --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$version/manifests/install.yaml"
kubectl rollout status statefulset/argocd-application-controller -n argocd --timeout=300s
kubectl rollout status deployment/argocd-server -n argocd --timeout=300s
kubectl rollout status deployment/argocd-repo-server -n argocd --timeout=300s
for ns in platform-a platform-b; do kubectl create namespace "$ns" --dry-run=client -o yaml | kubectl apply -f -; done
for team in team-a team-b; do
 for kind in project application; do
  sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" "sessions/21/$team-$kind.yaml" | kubectl apply -f -
 done
done
echo "Open local port-forward; login and sync manually as described in Session 21."
