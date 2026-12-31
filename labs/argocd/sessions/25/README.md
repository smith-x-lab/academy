# Session 25: Secrets and software supply chain

**Goal:** Design provenance gates and demonstrate scoped image admission.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl create namespace policy-test
kubectl label namespace policy-test course.example.org/digest-policy=enabled
kubectl apply -f sessions/25/image-policy.yaml
kubectl get validatingadmissionpolicy course-digest-only
```
Wait for policy evaluation to become active; if unsupported, record Kubernetes version and use a dry-run design review instead. The following are dry-run API requests only; no image is actually started:
```bash
kubectl run tag-test -n policy-test --image=nginx:1.28-alpine --restart=Never --dry-run=server -o yaml
kubectl run digest-test -n policy-test --image="nginx@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" --restart=Never --dry-run=server -o yaml
```
Expected tag rejection and syntactically valid digest acceptance; the digest is fictional and not a verified image. Policy covers regular containers in this labeled namespace only. Clean up:
```bash
kubectl delete validatingadmissionpolicybinding course-digest-only
kubectl delete validatingadmissionpolicy course-digest-only
kubectl delete namespace policy-test
```
Complete trust-review.md: verify installed release artifact if available, design signed Git revision policy and image signature admission, distinguish rotation through External Secrets from render-time injection. Actual signature and external-secret integrations require instructor setup.

## Checkpoint
Submit accepted/rejected requests and a chain-of-trust review; never submit real secrets.
