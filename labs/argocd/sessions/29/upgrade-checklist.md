# Upgrade change record
- Baseline version, target version, compatibility, release signatures/checksums, every intervening upgrade guide.
- Export configuration privately and validate recoverability. Record checksum only, not backup content.
- Identify install customizations, explicit tracking method and RBAC behavior, integrations and feature maturity.
- Check CRDs and full upstream install through server-side apply dry run; rehearse on staging with matching version/CLI.
- Verify login, source rendering, sync, critical resource preservation, notification routing and owner approval.
- Define rollback decision and restoration steps. A downgrade can have CRD or data compatibility constraints; verify the documented procedure instead of assuming reverse apply is safe.
