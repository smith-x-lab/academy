# Session 27: Governance and change control

**Goal:** Protect critical resources and enforce a scoped change freeze with a documented exception process.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

Copy protected-configmap.yaml into senior/tenants/team-a, add it to resources in kustomization.yaml, render and commit/push. Then:
```bash
bash senior/scripts/check-context.sh
argocd app get team-a-web --refresh
argocd app sync team-a-web
argocd app wait team-a-web --health --sync --timeout 300
kubectl get configmap critical-example -n platform-a
```
Remove only the ConfigMap source and kustomization resource entry. Commit/push and refresh. Inspect diff and explicitly sync with --prune. Ignore a pending prune / OutOfSync state while the resource is protected; verify it still exists. Since it is a dummy, restore the file and entry in Git, sync, then remove the annotations from the Git file and sync again before removing it from Git with prune enabled. Never use this sequence on critical real data.
Apply a team-B freeze:
```bash
kubectl patch appproject team-b -n argocd --type merge --patch-file sessions/27/deny-window.yaml
argocd proj windows list team-b
argocd app sync team-b-web
```
Expected denial during the window (verify its active status). The repeating hourly window is lab-only. Remove by patch:
```bash
kubectl patch appproject team-b -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync team-b-web
```
Tabletop an emergency fix: who approves, how a scoped role is granted and revoked, what is logged, how Git is reconciled. Do not bypass production controls.

## Checkpoint
Submit protected resource evidence, freeze denial, release record and emergency change workflow.
