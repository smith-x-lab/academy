---
title: "Secrets and software supply chain"
description: "Design provenance gates and demonstrate scoped image admission."
prev: {"text":"24. Security and trust model","link":"/courses/argocd/senior/session-24"}
next: {"text":"26. Multi-tenancy and onboarding","link":"/courses/argocd/senior/session-26"}
---

# 25. Secrets and software supply chain

<LessonMeta course="argocd" id="25" />

## Learning objectives

Design provenance gates and demonstrate scoped image admission.

## Concepts

Trust must span the distributed CLI, Git revision, rendered configuration and workload image. Immutable digests identify content but do not certify origin. Signature and attestation verification need trusted identities and separate policy enforcement. Prefer destination-side secret resolution and short-lived scoped credentials; render-time plaintext may enter caches and logs. Admission applies to requests regardless of delivery tool.

## Hands-on lab

Run a scoped digest syntax policy against dry-run Pod requests; design signed-source, release-verification and secret rotation controls.

<LabFiles course="argocd" id="25" />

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

## Evidence and reflection

Submit accepted/rejected requests and a chain-of-trust review; never submit real secrets.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="25" />

<LessonComplete course="argocd" id="25" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
