# Session 25: Secrets and software supply chain

**Goal:** Design provenance gates and demonstrate scoped image admission.

## Before you start

- Use your learner repository and the dedicated senior cluster. The admission drill requires support for ValidatingAdmissionPolicy.
- The requests are server-side dry runs. No container starts and the test digest is fictional.

## 1. Install the policy in the test namespace

```bash
bash senior/scripts/check-context.sh
kubectl create namespace policy-test
kubectl label namespace policy-test course.example.org/digest-policy=enabled
kubectl apply -f sessions/25/image-policy.yaml
kubectl get validatingadmissionpolicy course-digest-only
```
**Expected:** The policy is listed. Wait for evaluation to become active; if unsupported, record the Kubernetes version and use a dry-run design review instead.

## 2. Test rejection and acceptance

The following are dry-run API requests only; no image is actually started:
```bash
kubectl run tag-test -n policy-test --image=nginx:1.28-alpine --restart=Never --dry-run=server -o yaml
kubectl run digest-test -n policy-test --image="nginx@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" --restart=Never --dry-run=server -o yaml
```
**Expected:** The tag is rejected and the syntactically valid digest is accepted. This does not verify an image or signature. The policy covers regular containers in this labeled namespace only.

## 3. Remove the lab policy and design the trust chain
```bash
kubectl delete validatingadmissionpolicybinding course-digest-only
kubectl delete validatingadmissionpolicy course-digest-only
kubectl delete namespace policy-test
```
Complete trust-review.md: verify the installed release artifact if available, design a signed Git revision policy and image signature admission, and distinguish rotation through External Secrets from render-time injection. Signature enforcement and external-secret integrations are design-only here and require instructor setup to exercise.

## Checkpoint
Submit accepted/rejected requests and a chain-of-trust review; never submit real secrets.
