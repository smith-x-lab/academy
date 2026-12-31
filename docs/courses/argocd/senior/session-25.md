---
title: "Secrets and software supply chain"
description: "Compare admission results for a tag and a digest-form reference in scoped dry-run requests."
prev: {"text":"24. Security and trust model","link":"/courses/argocd/senior/session-24"}
next: {"text":"26. Multi-tenancy and onboarding","link":"/courses/argocd/senior/session-26"}
---

# 25. Secrets and software supply chain

<LessonMeta course="argocd" id="25" />

## Learning objectives

- Compare admission results for a tag and a digest-form reference in scoped dry-run requests.
- Distinguish immutable content identifiers from proof of origin.
- Design controls for signed source, trusted images, and destination-side secret rotation.

## Concepts

- **A digest identifies content.** It does not certify the publisher or prove a signature was checked.
- **Admission applies regardless of delivery tool.** The lab policy checks digest syntax in a dedicated namespace using dry-run requests; it does not verify the image.
- **Build the trust chain.** Verify trusted release and signing identities, and favor destination-side secret resolution and short-lived credentials over render-time plaintext.

## Hands-on lab

Run a scoped digest syntax policy against dry-run Pod requests; design signed-source, release-verification and secret rotation controls.

<LabFiles course="argocd" id="25" />

### Before you start

- Use your learner repository and the dedicated senior cluster. The admission drill requires support for ValidatingAdmissionPolicy.
- The requests are server-side dry runs. No container starts and the test digest is fictional.

### 1. Install the policy in the test namespace

```bash
bash senior/scripts/check-context.sh
kubectl create namespace policy-test
kubectl label namespace policy-test course.example.org/digest-policy=enabled
kubectl apply -f sessions/25/image-policy.yaml
kubectl get validatingadmissionpolicy course-digest-only
```
**Expected:** The policy is listed. Wait for evaluation to become active; if unsupported, record the Kubernetes version and use a dry-run design review instead.

### 2. Test rejection and acceptance

The following are dry-run API requests only; no image is actually started:
```bash
kubectl run tag-test -n policy-test --image=nginx:1.28-alpine --restart=Never --dry-run=server -o yaml
kubectl run digest-test -n policy-test --image="nginx@sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" --restart=Never --dry-run=server -o yaml
```
**Expected:** The tag is rejected and the syntactically valid digest is accepted. This does not verify an image or signature. The policy covers regular containers in this labeled namespace only.

### 3. Remove the lab policy and design the trust chain
```bash
kubectl delete validatingadmissionpolicybinding course-digest-only
kubectl delete validatingadmissionpolicy course-digest-only
kubectl delete namespace policy-test
```
Complete trust-review.md: verify the installed release artifact if available, design a signed Git revision policy and image signature admission, and distinguish rotation through External Secrets from render-time injection. Signature enforcement and external-secret integrations are design-only here and require instructor setup to exercise.

## Evidence and reflection

### Verify your result

- Record the dry-run denial and acceptance, or the reason the lab cluster does not support the policy and the design review you performed instead.
- Document what the syntax policy actually checked and what signature, provenance, and secret controls you would add. Do not include secrets.

### Reflect

What could still be wrong with an image reference that passes the digest-syntax policy?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="25" />

<LessonComplete course="argocd" id="25" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
