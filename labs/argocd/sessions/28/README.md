# Session 28: Observability, SLOs and cost

**Goal:** Build evidence-based indicators and reason about operational costs.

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

## Checkpoint
Submit metric observations, one actionable alert and SLO/cost assumptions.
