# Session 28: Observability, SLOs and cost

**Goal:** Build evidence-based indicators and reason about operational costs.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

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
Stop that port-forward when done. Inspect repo-server metrics if exposed. The Prometheus Operator example is separate from the standalone drill below; do not apply it without the CRD.

## Fire and resolve a real scrape alert

Use only the disposable senior cluster. This installs one temporary Prometheus pod, no Operator, no Alertmanager and no public endpoint. Its dedicated Service scrapes the real Argo CD application controller without changing the existing metrics Service or workloads. Coordinate exclusive use of these lab object names. Verify none already exist before creating them; do not overwrite another run.

```bash
bash senior/scripts/check-context.sh
k() { kubectl --context k3d-gitops-senior -n argocd "$@"; }
k get service/course-alert-target configmap/course-alert-prometheus deployment/course-alert-prometheus --ignore-not-found
# Continue only if the command succeeded and returned no objects.
k create -f sessions/28/alert-lab.yaml
k rollout status deployment/course-alert-prometheus --timeout=180s
```

In a separate terminal run `kubectl --context k3d-gitops-senior -n argocd port-forward deployment/course-alert-prometheus 19090:9090`. Open `http://localhost:19090`. Query `up{job="argocd-course"}` (must return **1**) and `argocd_app_info{job="argocd-course",name="team-a-web"}` (must return at least one series). Under **Alerts**, verify `ArgoCDCourseScrapeDown` is inactive. If the queries are empty, confirm the port-forward is ready, then inspect **Targets**, Service endpoints and actual metric labels; an empty result is not a healthy baseline.

In the first terminal, add a nonmatching selector **only to the lab Service**:

```bash
k patch svc course-alert-target --type merge -p '{"spec":{"selector":{"course.example.org/scrape-disabled":"true"}}}'
```

Within about 30 seconds, verify `up` returns **0** (not an empty result) and the named alert is **firing**. Record UTC time, the query result and the alert state. If it does not fire, inspect **Targets** and rule state; do not count a page or scrape error alone as evidence.

```bash
k patch svc course-alert-target --type merge -p '{"spec":{"selector":{"course.example.org/scrape-disabled":null}}}'
```

Within about 30 seconds verify `up` returns **1**, the Argo CD series returns, and the alert goes back to **inactive**. Record the UTC time and state; this proves rule evaluation and resolution, not notification delivery. Stop port-forward and clean up on completion or failure, deleting only objects your run created:

```bash
k delete -f sessions/28/alert-lab.yaml --ignore-not-found
```

Propose an SLO for approved release to healthy verification and freshness, define numerator/denominator/window, identify data sources and alert owners. Estimate monthly cost and compare per-team vs shared control planes. Draft notification routing without real chat tokens.

## Checkpoint
Submit the initial metric observations, firing and resolved alert evidence with timestamps, and SLO/cost assumptions.
