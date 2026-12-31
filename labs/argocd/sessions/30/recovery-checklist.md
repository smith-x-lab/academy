# Recovery drill record
1. Start timer; scope impact to management plane vs workload plane; record incident owner and stakeholder update.
2. Match Argo CD version and validate backup source/permissions. Never commit or submit backups.
3. Restore to isolated context; recreate destination namespaces and validate approved repo and cluster credentials.
4. Import only into the isolated environment, verify manual/automated policy and project constraints, then sync a controlled application.
5. Record recovery time, recovered revision and gaps. Real recovery includes workload data protection outside Argo CD, external cluster credentials, and external secret stores. Compare observed RTO and backup age to agreed objectives.
6. Clean up restored test environment and local backup securely according to lab policy.
