# Session 08: Troubleshooting and final project

**Goal:** Diagnose comparison vs workload failures; recover an incorrect Git path; demonstrate an end-to-end GitOps release.

## Before you start

- `gitops-web` is running in project `course` after [Session 07](../07/README.md). Confirm the `k3d-gitops-course` context and the local Argo CD login.
- Work from `labs/argocd` on the learner repository's `main`. Keep the Argo CD and demo port-forwards available.

## 1. Diagnose an incorrect source path

Disable auto-sync before trying the incorrect manifest path:

```bash
argocd app set gitops-web --sync-policy none
argocd app set gitops-web --path labs/argocd/apps/not-present
argocd app get gitops-web --refresh
kubectl logs -n argocd deploy/argocd-repo-server --tail=60
```
**Expected:** The path change is rejected, or the Application reports a comparison error. Capture the rejection or the relevant Application condition before correcting the path.

## 2. Restore the working source

Restore `apps/demo`, force a fresh comparison, and sync:

```bash
argocd app set gitops-web --path labs/argocd/apps/demo
argocd app get gitops-web --hard-refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
```

**Expected:** The Application returns to `Synced` and `Healthy`. Re-enable automation for the capstone:

```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```

## 3. Deliver an original release

1. Make an original site-content change and choose 2 replicas in Git. Commit and push.
2. Refresh and wait for health/sync; verify Git revision and website.
3. Manually set replicas to 1, observe automatic correction to 2, and capture evidence.
4. Explain the wrong-path incident and how you isolated the cause.
5. Before cleanup, save the repository URL, final commit, website output, sync and health status, drift evidence, and your diagnosis. Leave out passwords, tokens, and personal data.

**Expected:** The original site content is visible, the Application is `Synced` and `Healthy` at your commit, and self-heal restores the two replicas declared in Git.

## 4. Clean up after recording your results

```bash
test "$(kubectl config current-context)" = k3d-gitops-course || { echo 'Select k3d-gitops-course first.' >&2; exit 1; }
argocd app delete gitops-web --cascade
kubectl get all -n gitops-demo
kubectl delete namespace gitops-demo
kubectl delete appproject course -n argocd
k3d cluster delete gitops-course
```
A non-cascading delete would preserve managed workloads; contrast this with the explicit cascade above. Ensure no other user's workloads exist and stop port-forwards. Revoke any private repo test token.

## Checkpoint
Submit repository URL, final commit, synced/healthy screenshot, drift evidence, and a brief incident report explaining symptom, cause and fix.

## Continue to Level 2
Keep your learner repository and Git history. Only the disposable cluster is removed. Start [Session 09](../09/README.md) when your evidence is saved.
