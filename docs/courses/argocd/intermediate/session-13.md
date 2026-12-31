---
title: "Sources and manifest rendering"
description: "Render Kustomize and Helm inputs; describe repository credentials, OCI and multi-source ownership."
prev: {"text":"12. Hooks, waves and health checks","link":"/courses/argocd/intermediate/session-12"}
next: {"text":"14. ApplicationSets and app-of-apps","link":"/courses/argocd/intermediate/session-14"}
---

# 13. Sources and manifest rendering

<LessonMeta course="argocd" id="13" />

## Learning objectives

Render Kustomize and Helm inputs; describe repository credentials, OCI and multi-source ownership.

## Concepts

Argo CD can render plain YAML, Kustomize, Helm and other supported source types. Helm rendering does not imply a Helm release record. Multiple sources are rendered independently and combined; collisions on resource identity can override one source, so prefer distinct responsibilities rather than accidental ordering. Keep repository credentials read-only and use HTTPS trust or verified SSH host keys. Credential templates are useful for controlled URL prefixes, not arbitrary sources.

## Hands-on lab

Inspect environment overlays, render a small Helm chart locally if Helm is installed, and deploy a multi-source Application with distinct ConfigMaps.

<LabFiles course="argocd" id="13" />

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

## Evidence and reflection

Provide the rendered environment differences and the multi-source resource tree; explain collision risk.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="13" />

<LessonComplete course="argocd" id="13" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
