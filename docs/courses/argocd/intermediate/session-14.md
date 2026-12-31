---
title: "ApplicationSets and app-of-apps"
description: "Generate Applications with a list generator; distinguish generated specs from hand-maintained apps."
prev: {"text":"13. Sources and manifest rendering","link":"/courses/argocd/intermediate/session-13"}
next: {"text":"15. Projects, RBAC and access control","link":"/courses/argocd/intermediate/session-15"}
---

# 14. ApplicationSets and app-of-apps

<LessonMeta course="argocd" id="14" />

## Learning objectives

Generate Applications with a list generator; distinguish generated specs from hand-maintained apps.

## Concepts

A generated set is appropriate when multiple targets share a repeatable pattern. Parameters drive the Application name and paths. Strict template evaluation catches missing parameters. Edit the generator or template instead of manually changing generated Application specs. App-of-apps is an alternative for a curated bootstrap hierarchy; its root can have broad privileges and must be reviewed carefully. Generator changes can remove Applications; preserving workloads on deletion is not the same as preventing Application deletion.

## Hands-on lab

Generate staging and production Applications from the overlays; manually synchronize both, inspect their namespace and replica count.

<LabFiles course="argocd" id="14" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/14/applicationset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
Wait for gitops-web-stage and gitops-web-prod records. They are manual sync apps by design.
```bash
for env in stage prod; do
 argocd app sync "gitops-web-$env"
 argocd app wait "gitops-web-$env" --health --sync --timeout 300
 kubectl get deployments -n "mid-$env"
done
```
Observe 2 and 3 replicas. Read the two parameters and strict template option. Explain why stage/prod do not manage dev. Compare list, Git-directory and cluster generators; sketch where a privileged bootstrap root Application could create the AppProject and ApplicationSet. The supplied project and ApplicationSet are applied directly by the instructor, not by a root app. No deletion exercise on the active set; read create-update policy and controller override prerequisites before enabling it.

## Evidence and reflection

Submit ApplicationSet file, generated app names, namespace and replica counts, and explanation of deletion protection.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="14" />

<LessonComplete course="argocd" id="14" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
