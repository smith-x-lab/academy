---
title: "Observability, SLOs and cost"
description: "Build evidence-based indicators and reason about operational costs."
prev: {"text":"27. Governance and change control","link":"/courses/argocd/senior/session-27"}
next: {"text":"29. Upgrades and migrations","link":"/courses/argocd/senior/session-29"}
---

# 28. Observability, SLOs and cost

<LessonMeta course="argocd" id="28" />

## Learning objectives

Build evidence-based indicators and reason about operational costs.

## Concepts

Differentiate service-level indicators from component signals. Merge-to-healthy latency and desired-state freshness reflect customer experience, while queue length, render errors and CPU reveal causes. Alert with ownership and a response action, avoiding noisy one-off conditions. Cost is driven by resources, storage and network/provider traffic. Treat illustrative models as estimates and validate actual metrics in the version deployed.

## Hands-on lab

Inspect exported metrics, write PromQL alert designs, compute budget scenarios and define a platform service objective.

<LabFiles course="argocd" id="28" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl get services -n argocd
```
In a separate terminal start `kubectl --context kind-gitops-senior port-forward -n argocd svc/argocd-metrics 8082:8082`.
```bash
curl -fsS localhost:8082/metrics | grep '^argocd_app_info' | head -10
curl -fsS localhost:8082/metrics | grep '^argocd_app_reconcile' | head -10
python3 sessions/28/cost.py --monthly-compute 300 --monthly-storage 30 --monthly-network 20 --teams 10 --apps 100
```
Stop port-forward when done. Inspect repo-server metrics service if exposed; validate actual names/labels and sample presence. Draft PromQL for unsynced apps per project: count by (project) (argocd_app_info{sync_status="OutOfSync"} == 1). Rule YAML is design-only unless Prometheus Operator is installed; validate on instructor Prometheus and adjust missing metrics/labels.
Propose an SLO for approved release to healthy verification and freshness, define numerator/denominator/window, identify data sources and alert owners. Estimate monthly cost and compare per-team vs shared control planes. Draft notification routing without real chat tokens.

## Evidence and reflection

Submit metric observations, one actionable alert and SLO/cost assumptions.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="28" />

<LessonComplete course="argocd" id="28" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
