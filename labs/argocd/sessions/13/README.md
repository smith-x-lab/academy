# Session 13: Sources and manifest rendering

**Goal:** Render Kustomize and Helm inputs; describe repository credentials, OCI and multi-source ownership.

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

```bash
for env in dev stage prod; do
 kubectl kustomize "intermediate/overlays/$env"
done
# Optional with Helm installed; render only:
helm template course-web intermediate/chart --set replicas=2
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/13/multi-source.yaml | kubectl apply -f -
argocd app sync mid-shared
argocd app wait mid-shared --health --sync --timeout 300
argocd app get mid-shared
kubectl get cm -n mid-dev
```
The multi-source app owns course-notice and course-metadata; neither belongs to gitops-web-dev. Helm chart is an illustrative separate renderer, not deployed. Look up repo credential templates, OCI sources and verified SSH known hosts in the official declarative setup documentation. Compare their trust and authentication needs. Do not connect a real private repo for this exercise.

## Checkpoint
Provide the rendered environment differences and the multi-source resource tree; explain collision risk.
