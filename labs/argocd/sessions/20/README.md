# Session 20: Final project: multi-environment GitOps platform

**Goal:** Promote the same immutable multi-arch image through dev, stage and prod with rendered, reviewed and live evidence.

Start from the previous session; use the disposable k3d cluster `gitops-mid`.

## Verify the release artifact

From `labs/argocd`, in Bash, use the Session 09 Argo CD login and run `kubectl config current-context`. Stop unless it prints `k3d-gitops-mid`. This lab needs Docker Buildx and `jq` as well as the existing tools. Use the published nginx image already used by the demo, but pin its **index** digest rather than the mutable tag or a single-platform manifest. Inspect the pin before changing Git:

```bash
IMAGE=$(bash sessions/20/release.sh image)
docker buildx imagetools inspect --raw "$IMAGE" |
  jq -e '[.manifests[].platform | select(.os == "linux") | .architecture] | unique |
    select(index("amd64") != null and index("arm64") != null)'
kubectl --context k3d-gitops-mid get nodes -L kubernetes.io/arch
```

Require both `amd64` and `arm64` and check that the index covers your node architecture. If registry access or the pin fails, stop and resolve it with the instructor; do not silently use a tag or choose a different digest per environment.

## Three sequential promotion PRs

Keep the existing fork and its history. Start on a clean worktree; stop and commit or otherwise preserve unrelated learner changes before proceeding. Do not recreate or reset `main`. The script adds an image pin to **only** the selected overlay and updates its website heading from Release 1 or 2 to `Release 3 (digest promotion)`. It preserves the base, environment label, replica count, and other overlay patches. If the overlay already has a custom release or image rule, inspect it and make the equivalent adjustment manually; `release.sh render ENV` must still pass.

Run this block first with `ENV=dev`; after completing the PR and live gate below, repeat with `ENV=stage` and finally `ENV=prod`. Stop on any unexpected command failure.

```bash
ENV=dev  # then stage, then prod; complete the live gate before advancing
git status --short
git switch main
git pull --ff-only origin main
git switch -c "capstone/digest-$ENV"
bash sessions/20/release.sh prepare "$ENV"
git diff -- "intermediate/overlays/$ENV"
bash sessions/20/release.sh render "$ENV"
git add -- "intermediate/overlays/$ENV/kustomization.yaml" "intermediate/overlays/$ENV/release.yaml"
git commit -m "Promote pinned nginx release to $ENV"
git push -u origin "capstone/digest-$ENV"
```

Open a PR to `main`. Include the index reference and rendered Deployment image, replica count, and website release/environment marker. Have a peer or instructor review the overlay diff and rendered output. For stage and prod, link the prior environment’s passing live check and compare the **exact** image string. Merge only after review; wait for the Session 18 check if wired into this fork. Repeat neither the image selection nor the digest resolution from a tag.

### Live gate after each merge

```bash
git switch main
git pull --ff-only origin main
bash sessions/20/release.sh render "$ENV"
argocd app get "gitops-web-$ENV" --refresh
argocd app sync "gitops-web-$ENV" --revision "$(git rev-parse HEAD)"
argocd app wait "gitops-web-$ENV" --health --sync --timeout 300
bash sessions/20/release.sh verify "$ENV"
```

Run this gate before any further merges to `main`: the Applications track that branch and will compare against newer commits later. If `main` advances during the gate, inspect the changes, pull and re-render, then rerun the gate on the reviewed revision. The gate checks the synced/healthy revision, 1/2/3 ready replicas, the exact image reference in the Deployment and Pods, runtime image IDs, and the HTTP body from every ready Pod. The runtime image ID may identify the platform-specific image rather than the index; record it, but compare the declared image reference to the index pin. Keep each gate's output and PR link.

## Policy and recovery

Confirm the ApplicationSet still owns stage/prod. Reuse Session 07's negative destination pattern with `course-mid` and a namespace outside `mid-dev`, `mid-stage` and `mid-prod`; do not alter the working Applications. Show a denied manual production sync and authorized release as in Session 17 (remove only the lab window before the live gate). Demonstrate ignored-field behavior or drift correction on dev and show controlled failure recovery; restore all test changes. If a recovery requires changing Git, use a reviewed correction and re-verify the final pins and site.
## Cleanup only after grading
The ApplicationSet deliberately preserves workloads if generated Applications are deleted. Verify the current context is still `k3d-gitops-mid` and the Argo CD login uses the Session 09 port-forward. On the dedicated lab cluster, first delete the ApplicationSet, then inspect remaining applications and namespaces. Delete the standalone applications explicitly if present; destroy only your k3d cluster:
```bash
kubectl delete applicationset gitops-web-environments -n argocd
argocd app list
argocd app delete gitops-web-dev --cascade
argocd app delete mid-shared --cascade
k3d cluster delete gitops-mid
```
Stop any port-forwards, revoke any optional test credentials and keep Git history for later courses.

## Checkpoint
Submit three reviewed PR links; the index reference and platform check; per-environment rendered and live evidence (revision, sync/health, replica count, declared image, Pod image IDs and served page marker); policy and recovery evidence; and an architecture diagram, authorization matrix and incident/maintenance runbook.

## Continue to Level 3
Keep your fork and Git history after cleanup. Begin [Session 21](../21/README.md) using the complete learning-path repository.
