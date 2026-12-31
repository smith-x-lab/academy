---
title: "Observability, SLOs and cost"
description: "Observe Argo CD metrics and verify a dedicated scrape alert fires and resolves."
prev: {"text":"27. Governance and change control","link":"/courses/argocd/senior/session-27"}
next: {"text":"29. Upgrades and migrations","link":"/courses/argocd/senior/session-29"}
---

# 28. Observability, SLOs and cost

<LessonMeta course="argocd" id="28" />

## Learning objectives

- Observe Argo CD metrics and verify a dedicated scrape alert fires and resolves.
- Define a platform service objective with a measurable signal and an owner.
- Estimate operating costs with explicit resource, storage, and network assumptions.

## Concepts

- **Measure the service and its components.** Merge-to-healthy time and desired-state freshness reflect user experience. Queue length, render errors, and CPU help explain the cause.
- **Verify alerts with a real signal.** Choose an owner and response action. Firing and resolving a rule does not prove notification delivery.
- **Make cost assumptions visible.** Resources, storage, and network traffic vary. Treat illustrative values as estimates.

## Hands-on lab

Scrape live Argo CD metrics with standalone Prometheus, interrupt and restore a dedicated lab scrape target, and observe an alert fire and resolve. Define a platform SLO and estimate cost.

<LabFiles course="argocd" id="28" />

### Before you start

- Use your learner repository and the dedicated senior cluster with `team-a-web` available.
- Have Python 3 and curl available, and coordinate exclusive use of the temporary Prometheus lab objects.

### 1. Inspect live metrics and estimate cost

```bash
bash senior/scripts/check-context.sh
kubectl get services -n argocd
```
In a separate terminal start `kubectl --context k3d-gitops-senior port-forward -n argocd svc/argocd-metrics 8082:8082`.
```bash
curl -fsS localhost:8082/metrics | grep '^argocd_app_info' | head -10
curl -fsS localhost:8082/metrics | grep '^argocd_app_reconcile' | head -10
python3 sessions/28/cost.py --monthly-compute 300 --monthly-storage 30 --monthly-network 20 --teams 10 --apps 100
```
**Expected:** The Argo CD endpoint returns application and reconcile metric samples, and the calculator prints a cost estimate.

Stop that port-forward when done. Inspect repo-server metrics if exposed. The Prometheus Operator example is separate from the standalone drill below; do not apply it without the CRD.

### 2. Establish a healthy Prometheus baseline

Use only the disposable senior cluster. This installs one temporary Prometheus pod, no Operator, no Alertmanager and no public endpoint. Its dedicated Service scrapes the real Argo CD application controller without changing the existing metrics Service or workloads. Coordinate exclusive use of these lab object names. Verify none already exist before creating them; do not overwrite another run.

```bash
bash senior/scripts/check-context.sh
k() { kubectl --context k3d-gitops-senior -n argocd "$@"; }
k get service/course-alert-target configmap/course-alert-prometheus deployment/course-alert-prometheus --ignore-not-found
# Continue only if the command succeeded and returned no objects.
k create -f sessions/28/alert-lab.yaml
k rollout status deployment/course-alert-prometheus --timeout=180s
```

In a separate terminal run `kubectl --context k3d-gitops-senior -n argocd port-forward deployment/course-alert-prometheus 19090:9090`. Open `http://localhost:19090`. Query `up{job="argocd-course"}` and `argocd_app_info{job="argocd-course",name="team-a-web"}`, and check **Alerts**.

**Expected:** `up` is **1**, the application query returns at least one series, and `ArgoCDCourseScrapeDown` is inactive. If the queries are empty, confirm the port-forward is ready, then inspect **Targets**, Service endpoints and actual metric labels; an empty result is not a healthy baseline.

### 3. Fire and resolve the scrape alert

In the first terminal, add a nonmatching selector **only to the lab Service**:

```bash
k patch svc course-alert-target --type merge -p '{"spec":{"selector":{"course.example.org/scrape-disabled":"true"}}}'
```

**Expected:** Within about 30 seconds, `up` returns **0** (not an empty result) and the named alert is **firing**. Record UTC time, the query result and the alert state. If it does not fire, inspect **Targets** and rule state; do not count a page or scrape error alone as evidence.

Restore the lab Service selector:

```bash
k patch svc course-alert-target --type merge -p '{"spec":{"selector":{"course.example.org/scrape-disabled":null}}}'
```

**Expected:** Within about 30 seconds, `up` returns **1**, the Argo CD series returns, and the alert goes back to **inactive**. Record the UTC time and state; this proves rule evaluation and resolution, not notification delivery.

### 4. Remove the lab objects and draft an SLO

Stop port-forward and clean up on completion or failure, deleting only objects your run created:

```bash
k delete -f sessions/28/alert-lab.yaml --ignore-not-found
```

Propose an SLO for approved release to healthy verification and freshness, define numerator/denominator/window, identify data sources and alert owners. Estimate monthly cost and compare per-team vs shared control planes. Draft notification routing without real chat tokens.

## Evidence and reflection

### Verify your result

- Record timestamps and `up` values for the inactive, firing, and resolved states. Confirm the Argo CD series returns when scraping recovers.
- State the service indicator, its measurement window and owner, and the assumptions behind the cost estimate.

### Reflect

How can the scrape alert be inactive while releases still miss the merge-to-healthy objective?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="28" />

<LessonComplete course="argocd" id="28" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
