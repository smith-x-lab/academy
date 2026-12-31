#!/usr/bin/env bash
set -euo pipefail
bash senior/scripts/check-context.sh
component="${1:-repo}"
case "$component" in
  repo) target=deployment/argocd-repo-server ;;
  controller) target=statefulset/argocd-application-controller ;;
  *) echo "Use repo or controller"; exit 2 ;;
esac
context=kind-gitops-senior
original=$(kubectl --context "$context" get "$target" -n argocd -o jsonpath='{.spec.replicas}')
[[ "$original" =~ ^[1-9][0-9]*$ ]] || { echo "Component is not ready for a fault drill"; exit 1; }
echo "This will interrupt only the disposable cluster's $target for 30 seconds."
read -r -p "Type DRILL to proceed: " answer
[[ "$answer" == DRILL ]] || exit 1
restore() {
  kubectl --context "$context" scale "$target" -n argocd --replicas="$original"
  kubectl --context "$context" rollout status "$target" -n argocd --timeout=180s
}
trap restore EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
kubectl --context "$context" scale "$target" -n argocd --replicas=0
echo "Observe application status and compare it with the running workload from a second terminal."
kubectl --context "$context" get deployment,pods -n platform-a
sleep 30
kubectl --context "$context" get deployment,pods -n platform-a
echo "Restoring original replica count: $original"
