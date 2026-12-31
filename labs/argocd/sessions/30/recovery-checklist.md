# Recovery drill record
1. Classify drill: actual isolated import, Git bootstrap, or tabletop. Start timer; scope impact to management plane vs workload plane; record incident owner and stakeholder update.
2. Match Argo CD version and validate backup source/permissions. Never commit or submit backups.
3. Restore to isolated context; recreate destination namespaces and validate approved repo and cluster credentials.
4. Record distinct source and recovery context names; verify the recovery environment had no Applications before import. Verify manual sync and project constraints, then sync a controlled application and verify workload readiness at the recorded revision.
5. Record recovery time, recovered revision and gaps. Real recovery includes workload data protection outside Argo CD, external cluster credentials, and external secret stores. Compare observed RTO and backup age to agreed objectives.
6. Clean up restored test environment and local backup securely according to lab policy.
