#!/usr/bin/env bash
set -euo pipefail

image='docker.io/library/nginx@sha256:a8b39bd9cf0f83869a2162827a0caf6137ddf759d50a171451b335cecc87d236'
label='Release 3 (digest promotion)'
context=k3d-gitops-mid
action=${1:-}
env=${2:-}

if [[ "$action" == image ]]; then
  printf '%s\n' "$image"
  exit 0
fi
case "$env" in
  dev) replicas=1 ;;
  stage) replicas=2 ;;
  prod) replicas=3 ;;
  *) echo "Usage: $0 image | {prepare,render,verify} {dev,stage,prod}" >&2; exit 2 ;;
esac
overlay="intermediate/overlays/$env"
app="gitops-web-$env"
ns="mid-$env"

render() {
  local manifest
  manifest=$(kubectl kustomize "$overlay")
  grep -Fq "image: $image" <<< "$manifest"
  grep -Fq "replicas: $replicas" <<< "$manifest"
  grep -Fq "Environment: $env" <<< "$manifest"
  grep -Fq "$label" <<< "$manifest"
  printf '%s\n' "$manifest"
}

case "$action" in
  prepare)
    # Preserve existing patches, namespace and replicas. Refuse to add a second images block.
    if grep -q '^images:' "$overlay/kustomization.yaml"; then
      echo "Stop: $overlay already sets images; review it or use the existing promotion branch." >&2
      exit 1
    fi
    grep -Eq 'Release [12]</h1>' "$overlay/release.yaml" || {
      echo "Stop: unexpected release content in $overlay/release.yaml; review it first." >&2
      exit 1
    }
    printf '\nimages:\n- name: nginx\n  newName: docker.io/library/nginx\n  digest: %s\n' \
      "${image#*@}" >> "$overlay/kustomization.yaml"
    sed "s|Release [12]</h1>|$label</h1>|" "$overlay/release.yaml" > "$overlay/release.yaml.tmp"
    mv "$overlay/release.yaml.tmp" "$overlay/release.yaml"
    render
    ;;
  render)
    render
    ;;
  verify)
    [[ "$(kubectl config current-context)" == "$context" ]] || {
      echo "Stop: use only $context." >&2
      exit 1
    }
    expected=$(git rev-parse HEAD)
    argocd app get "$app" --refresh -o json |
      jq -e --arg rev "$expected" '
        select(.status.sync.revision == $rev and .status.sync.status == "Synced" and
               .status.health.status == "Healthy") |
        {revision: .status.sync.revision, sync: .status.sync.status, health: .status.health.status}'
    k=(kubectl --context "$context" -n "$ns")
    "${k[@]}" rollout status deployment/gitops-web --timeout=180s
    "${k[@]}" get deployment gitops-web -o json |
      jq -e --arg image "$image" --argjson count "$replicas" '
        select(.spec.replicas == $count and .status.readyReplicas == $count and
               any(.spec.template.spec.containers[]; .name == "web" and .image == $image)) |
        {ready: .status.readyReplicas, image: $image}'
    pods=$("${k[@]}" get pods -l app=gitops-web -o json |
      jq -er --arg image "$image" --argjson count "$replicas" '
        [.items[] | select(.metadata.deletionTimestamp == null)] |
        select(length == $count and all(.[];
          any(.spec.containers[]; .name == "web" and .image == $image) and
          any(.status.containerStatuses[]?; .name == "web" and .ready and (.imageID | length > 0)))) |
        .[] | [.metadata.name, (.status.containerStatuses[] | select(.name == "web").imageID)] | @tsv')
    printf '%s\n' "$pods"
    while IFS=$'\t' read -r pod _; do
      # A mounted ConfigMap can take time to refresh; check the served page, not just the object.
      for (( attempt=1; attempt<=30; attempt++ )); do
        page=$("${k[@]}" exec "$pod" -c web -- wget -qO- http://127.0.0.1/) || page=
        if [[ "$page" == *"$label"* && "$page" == *"Environment: $env"* ]]; then
          printf '%s: %s / Environment: %s\n' "$pod" "$label" "$env"
          break
        fi
        if (( attempt == 30 )); then
          echo "Expected page not served by $pod" >&2
          exit 1
        fi
        sleep 4
      done
    done <<< "$pods"
    ;;
  *) echo "Unknown action: $action" >&2; exit 2 ;;
esac
