# Deployment Checklist: v1 → v2 corrected devnet

## Before touching code
- [ ] Verify current deployed binary on two RPCs
  - Program: `6Ea4SqpMwVE57cghBU4LqhZBSs573cQ8o8FXDitKUHEr`
  - ProgramData: `H8Yu9Big2ui1fUfLLhppew7WErFGDW2E4v9Huvt9d74Z`
  - Slot: `502362992`
  - Authority: `2QXPxqAR41JEDdPgdQp2MX3S4F26xNAX4uDn2sqtvS5h`
  - ELF digest: `78655ed3c76acc7291c832790daabdf103c87898f7bbcff4d6b63f5052cace59`
- [ ] Confirm `client/deployment-pin.json` matches the above
- [ ] Run `python3 scripts/verify-deployment.py` → expect PASS
- [ ] Run `cargo test -p rampart` and `pnpm --dir client run typecheck` → expect green

## Source changes
- [ ] Fix Pyth decoder offsets:
  - `agg.price` at `0xD0`
  - `agg.status` at `0xE0`
  - `agg.pub_slot` at `0xE8`
- [ ] Pin price feed at `initVault`
- [ ] Require pinned feed on all spend paths
- [ ] Enforce 150-slot staleness
- [ ] Reject `epoch_len_slots == 0` in `initVault` / `applyPolicy`
- [ ] Add owner-only `refresh_reference`
- [ ] Add `guarded_dbc_transfer` with allowlist, 20–80% band, `PoolTooLate` 6025
- [ ] Add errors: `FeedMismatch` 6026, `StalePrice` 6027, DBC errors 6025
- [ ] Update `oracle-mock` to real Pyth v2 layout

## Build & test
- [ ] `cargo build-sbf`
- [ ] `cargo test -p rampart`
- [ ] `pnpm --dir client run typecheck`
- [ ] Record new ELF digest

## Pre-deploy verification
- [ ] Run guard matrix against fresh devnet install
- [ ] Add feed pin, staleness, refresh, DBC cases where possible
- [ ] Save finalized signatures and error codes

## Deploy
- [ ] Upgrade in place via authority `2QXP…`
- [ ] Record new slot and new ELF digest
- [ ] Update `client/deployment-pin.json`
- [ ] Run `python3 scripts/verify-deployment.py` → PASS

## Post-deploy evidence
- [ ] Rerun guard matrix on new binary
- [ ] Update:
  - `docs/guard-matrix.md`
  - `docs/verification.md`
  - `docs/oracle.md`
  - `docs/dbc.md`
  - `docs/errors.md`
  - `docs/migration.md`
  - `docs/roadmap.md`
  - `docs/gaps.md`
- [ ] Whitepaper: appendix values, "source-only" → "deployed" where true
- [ ] Product site: status pin check, changelog entry, README + CHANGELOG same commit
- [ ] Confirm `/api/status` shows `matchesPin: true`

## Hard stop
- [ ] Must be devnet only
- [ ] No mainnet
- [ ] No wallet, no keys, no token
- [ ] No automatic migration
- [ ] No secrets in chat or repo
