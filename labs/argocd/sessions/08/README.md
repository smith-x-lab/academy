# Session 08: Troubleshooting and final project

**Goal:** Diagnose comparison vs workload failures; recover an incorrect Git path; demonstrate an end-to-end GitOps release.

Start from the previous session. See the [root setup](../../README.md).

## Diagnose source failures
Disable auto-sync while introducing the incorrect path.
```bash
argocd app set gitops-web --sync-policy none
argocd app set gitops-web --path labs/argocd/apps/not-present
argocd app get gitops-web --refresh
kubectl logs -n argocd deploy/argocd-repo-server --tail=60
```
If validation rejects the path immediately, capture that message; otherwise locate comparison errors in Application conditions. Restore the known path and verify:
```bash
argocd app set gitops-web --path labs/argocd/apps/demo
argocd app get gitops-web --hard-refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```
## Capstone
1. Make an original site-content change and choose 2 replicas in Git. Commit and push.
2. Refresh and wait for health/sync; verify Git revision and website.
3. Manually set replicas to 1, observe automatic correction to 2, and capture evidence.
4. Explain the wrong-path incident and how you isolated the cause.
5. Save the evidence in your own course notes. Avoid passwords, tokens and personal data.
## Cleanup (only after submitting)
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
After cleanup, preserve your fork and Git history. Start [Session 09](../09/README.md) using the combined course repository.
