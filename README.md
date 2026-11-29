# dsh-plugin-publish-doctor

**Read-only pre-publish health check: verifies bundle manifest, README, license and tests from session metadata, with a scored checklist.**

This is one of 14 read-only observability plugins for the DSH agent lifecycle (theme: **Publish Doctor**). It reads only metadata from session events — never prompts, tool bodies, or file contents — and makes no network calls.

## Install

```powershell
dsh plugin --profile web add dsh-plugin-publish-doctor
```

Requires Node `^22.19.0 || >=24` and DSH `>=0.2.0-rc.2 <0.3.0`.

## 30-second demo

1. Use DSH normally for a few turns.
2. In any session, type `/publish-doctor`.
3. You get a compact, read-only report; use `/publish-doctor --json` for machine-readable output.

```text
[publish-doctor] 0/100 publish-readiness · 0/4 checks pass
  · dsh.bundle.patch declared
  · offline tests observed
  · README present
  · LICENSE present
```

## What it reads

Session event metadata only: event types, tool names, token counts, and route names. Credential-looking values are redacted before display. No file contents or prompts are read, stored, or transmitted.

## License

MIT — SSHOOTING.
