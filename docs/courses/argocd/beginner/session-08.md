---
title: "Troubleshooting and final project"
description: "Identify a source comparison failure and distinguish it from a workload failure."
prev: {"text":"07. Repositories and AppProjects","link":"/courses/argocd/beginner/session-07"}
next: {"text":"09. Reconciliation architecture","link":"/courses/argocd/intermediate/session-09"}
---

# 08. Troubleshooting and final project

<LessonMeta course="argocd" id="08" />

## Learning objectives

- Identify a source comparison failure and distinguish it from a workload failure.
- Restore the correct source path and verify that the Application syncs and becomes healthy.
- Deliver an original Git change and verify the deployed revision, website, and drift recovery.

## Concepts

Start with the earliest stage that fails:

1. **Fetch and render:** inspect Application conditions, the source path, and repo-server logs.
2. **Apply and sync:** inspect the sync operation and application controller logs.
3. **Workload health:** inspect Kubernetes events and Pod logs.

Refresh after correcting a source change. A hard refresh also invalidates cached generated manifests.

![Troubleshooting by stage: check Application conditions and repo-server logs for fetch or render failures, sync details and controller logs for apply failures, and Pod events and logs for workload failures.](/visuals/argocd-101/session-08.svg)

*The wrong-path exercise fails before apply. Check whether Argo CD can render the source before investigating Pods.*

## Hands-on lab

Exercise a wrong manifest path, restore the path, then complete an independent release changing the site content and number of replicas. Verify self-healing and collect evidence before cleanup.

<LabFiles course="argocd" id="08" />

### Before you start

- `gitops-web` is running in project `course` after [Session 07](/courses/argocd/beginner/session-07). Confirm the `k3d-gitops-course` context and the local Argo CD login.
- Work from `labs/argocd` on the learner repository's `main`. Keep the Argo CD and demo port-forwards available.

### 1. Diagnose an incorrect source path

Disable auto-sync before trying the incorrect manifest path:

```bash
argocd app set gitops-web --sync-policy none
argocd app set gitops-web --path labs/argocd/apps/not-present
argocd app get gitops-web --refresh
kubectl logs -n argocd deploy/argocd-repo-server --tail=60
```
**Expected:** The path change is rejected, or the Application reports a comparison error. Capture the rejection or the relevant Application condition before correcting the path.

### 2. Restore the working source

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

### 3. Deliver an original release

1. Make an original site-content change and choose 2 replicas in Git. Commit and push.
2. Refresh and wait for health/sync; verify Git revision and website.
3. Manually set replicas to 1, observe automatic correction to 2, and capture evidence.
4. Explain the wrong-path incident and how you isolated the cause.
5. Before cleanup, save the repository URL, final commit, website output, sync and health status, drift evidence, and your diagnosis. Leave out passwords, tokens, and personal data.

**Expected:** The original site content is visible, the Application is `Synced` and `Healthy` at your commit, and self-heal restores the two replicas declared in Git.

### 4. Clean up after recording your results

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
Keep your learner repository and Git history. Only the disposable cluster is removed. Start [Session 09](/courses/argocd/intermediate/session-09) when your evidence is saved.

## Evidence and reflection

### Verify your result

- Capture the wrong-path error or rejected update, then verify the corrected source syncs and becomes healthy.
- Record the repository URL, final commit, successful sync, and website output for your own release.
- Record the temporary live scale to one replica and the return to the two declared in Git. Save this evidence before cleanup.

### Reflect

What evidence showed that the wrong path failed before apply? How would your first diagnostic step differ if only a new Pod were unhealthy?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="08" />

<LessonComplete course="argocd" id="08" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
