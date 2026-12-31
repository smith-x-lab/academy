# Session 22: High availability and failure modes

**Goal:** Classify control-plane outages and demonstrate recovery without destroying workloads.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

Check the context and healthy baseline. In terminal A run the guarded drill:
```bash
bash senior/scripts/check-context.sh
bash sessions/22/fault-drill.sh repo
```
Type DRILL only on the disposable cluster. In terminal B, while component is stopped:
```bash
argocd app get team-a-web --refresh
kubectl --context kind-gitops-senior get deployment,pods -n platform-a
```
The refresh may fail, timeout or use cached information. Observe the distinction; no assurance of a specific error within 30 seconds. The drill restores replicas through a shell exit trap. If interrupted by a machine crash, use kubectl scale to restore the original count displayed by the instructor/observed baseline; then rollout status.
Repeat with `bash sessions/22/fault-drill.sh controller` and note status freshness. Wait for recovery and verify both apps. Compare the non-HA lab with official HA architecture; sketch independent node placement and Redis quorum, and write out-of-band recovery for a self-managed instance.

## Checkpoint
Submit an impact matrix, before/during/after evidence and a short incident update.
