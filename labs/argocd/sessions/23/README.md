# Session 23: Scaling and performance

**Goal:** Measure bottlenecks, model capacity and compare safe tuning choices.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl get pods -n argocd
kubectl logs -n argocd deploy/argocd-repo-server --tail=40
argocd app get team-a-web --hard-refresh
python3 sessions/23/capacity.py --apps 1000 --interval 180 --workers 4 --render-seconds 1.2 --cache-miss .2
kubectl annotate application team-a-web -n argocd 'argocd.argoproj.io/manifest-generate-paths=/labs/argocd/senior/tenants/team-a;/labs/argocd/intermediate/base' --overwrite
```
Path annotation covers both overlay and base. Record baseline metrics using Session 28's metrics procedure; optional kubectl top if metrics-server exists. Capture whether the parallelism key exists before modifying it:
```bash
kubectl get cm argocd-cmd-params-cm -n argocd -o yaml
kubectl patch cm argocd-cmd-params-cm -n argocd --type merge -p '{"data":{"reposerver.parallelism.limit":"2"}}'
kubectl rollout restart deploy/argocd-repo-server -n argocd
kubectl rollout status deploy/argocd-repo-server -n argocd --timeout=180s
argocd app get team-a-web --hard-refresh
argocd app get team-b-web --hard-refresh
```
Compare the same observations; no large load test. Restore the original value or null if absent; restart and wait. Explain why illustrative capacity formula ignores I/O and bursts, and why one large cluster is not helped by cluster sharding. Discuss Git webhooks, rate limits and cache invalidation; do not expose public webhooks from the local lab.

## Checkpoint
Submit a before/after measurement, capacity assumptions and a scaling decision.
