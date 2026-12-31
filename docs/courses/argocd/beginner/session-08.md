---
title: "Troubleshooting and final project"
description: "Diagnose comparison vs workload failures; recover an incorrect Git path; demonstrate an end-to-end GitOps release."
prev: {"text":"07. Repositories and AppProjects","link":"/courses/argocd/beginner/session-07"}
next: {"text":"09. Reconciliation architecture","link":"/courses/argocd/intermediate/session-09"}
---

# 08. Troubleshooting and final project

<LessonMeta course="argocd" id="08" />

## Learning objectives

Diagnose comparison vs workload failures; recover an incorrect Git path; demonstrate an end-to-end GitOps release.

## Concepts

Start troubleshooting by asking whether Argo CD can fetch and render the target, apply it, and assess deployed resources. Repository or manifest errors often show as comparison conditions; inspect the repo server. Apply or reconciliation issues may require the application controller. Workload failures require Kubernetes events and logs. A refresh is useful after a corrected Git change; hard refresh can invalidate stale rendered manifests. Keep the diagnosis anchored in observable evidence rather than repeatedly forcing sync.

![Troubleshooting by stage: check Application conditions and repo-server logs for fetch or render failures, sync details and controller logs for apply failures, and Pod events and logs for workload failures.](/visuals/argocd-101/session-08.svg)

*The wrong-path exercise fails before apply. Check whether Argo CD can render the source before investigating Pods.*

## Hands-on lab

Exercise a wrong manifest path, restore the path, then complete an independent release changing the site content and number of replicas. Verify self-healing and collect evidence before cleanup.

<LabFiles course="argocd" id="08" />

Start from the previous session. See the [root setup](/courses/argocd/setup).

### Diagnose source failures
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
### Capstone
1. Make an original site-content change and choose 2 replicas in Git. Commit and push.
2. Refresh and wait for health/sync; verify Git revision and website.
3. Manually set replicas to 1, observe automatic correction to 2, and capture evidence.
4. Explain the wrong-path incident and how you isolated the cause.
5. Save the evidence in your own course notes. Avoid passwords, tokens and personal data.
### Cleanup (only after submitting)
```bash
test "$(kubectl config current-context)" = k3d-gitops-course || { echo 'Select k3d-gitops-course first.' >&2; exit 1; }
argocd app delete gitops-web --cascade
kubectl get all -n gitops-demo
kubectl delete namespace gitops-demo
kubectl delete appproject course -n argocd
k3d cluster delete gitops-course
```
A non-cascading delete would preserve managed workloads; contrast this with the explicit cascade above. Ensure no other user's workloads exist and stop port-forwards. Revoke any private repo test token.




### Continue to Level 2
After cleanup, preserve your fork and Git history. Start [Session 09](/courses/argocd/intermediate/session-09) using the combined course repository.

## Evidence and reflection

Submit repository URL, final commit, synced/healthy screenshot, drift evidence, and a brief incident report explaining symptom, cause and fix.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="08" />

<LessonComplete course="argocd" id="08" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
