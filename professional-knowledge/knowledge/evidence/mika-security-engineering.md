---
type: evidence
slug: mika-security-engineering
claim: At Mika, David designs and runs application security, identity and access control, audit logging, IT change control, and handles security incidents.
confidence: confirmed
evidence_type: repository
title: Mika security engineering (SapForge)
company: mika
verified_at: 2026-12-02
source_path: /Users/daveclintonn/dawda-workspace/sapforge
---

# Mika security engineering (SapForge)

Source checked in the SapForge monorepo (`authorization/`, `itchanges/`, `ops/`) and the
systems handbook on 2026-12-02. About 130 of SapForge's ~795 commits touch authentication,
authorization, audit or access. Security incident handling is the user's own confirmation
(2026-12-02); no incident details are recorded here, and none should be published, because
this repo is public.

## What the source shows

- **Authorization engine.** SapForge's `authorization` app is the single runtime source of
  access: principal, tenant membership, application membership, role assignment, and explicit
  scopes (tenant, region, branch, warehouse, document). Every layer must be active and unexpired;
  scope inheritance is opt in. The legacy role model was retired with no fallback
  ("complete authorization cutover", Sep 2026).
- **Least privilege provisioning.** All access changes go through one provisioning service that
  requires a reason, checks the actor's delegation permission and scope ceiling, bumps the
  target's authorization version (invalidating cached access), and cascades revocation to child
  grants. Superuser bootstrap is logged under its own decision code, not an API bypass.
- **Immutable audit trail.** Append only audit events record every authorization decision
  (allow or deny, reason code, policy) and every access change, exposed through a tenant
  scoped audit API.
- **Identity.** Microsoft company account sign in and hashed one time email codes with attempt
  limits and expiry; short lived tickets in http only, path scoped cookies; OTP sign in for
  customers; password update flow; company email domains only for IT change and training forms.
- **IT change control.** An IT change request workflow (Nov 2026): head of department review,
  IT review, implementation, and sign off, with every step recorded as a signed event (who, how
  they were verified, when, what they said). Plus a training sign off checklist per application.
- **Dual control.** A second person must confirm a hub to rider cash and stock handover.
- **Operational security.** Hardcoded credentials stripped from inherited apps, secrets kept out
  of source, redacted environment inspection scripts (`ops/show-env-redacted.sh`), CORS limited
  to console origins, separate LAN and DMZ entry points with TLS at the DMZ, Workload Identity
  Federation for CI instead of stored keys, HMAC webhook signature checks.
- **Change and incident runbooks.** The systems handbook documents how to make, test, activate
  and verify a production change safely, written from a real incident fix.
