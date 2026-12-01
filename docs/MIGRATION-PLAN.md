# Migration Plan: v1 devnet → v2 corrected devnet

## Status
- Plan only, not in effect yet.
- No transactions, no wallet, no keys, no token.

## Upgrade path
- Upgrade in place on the same devnet program ID.
  - Program: `6Ea4SqpMwVE57cghBU4LqhZBSs573cQ8o8FXDitKUHEr`
  - ProgramData: `H8Yu9Big2ui1fUfLLhppew7WErFGDW2E4v9Huvt9d74Z`
  - Authority: `2QXP…`
- Expected outcome:
  - Same program ID, ProgramData, authority
  - New slot
  - New ELF digest
  - Existing vault PDAs stay as-is
  - No account migration needed

## What changes
- Pyth decoder offsets
- Feed pin enforcement
- 150-slot staleness
- Epoch zero rejection
- `refresh_reference`
- `guarded_dbc_transfer`
- Error codes 6025, 6026, 6027

## What does not change
- Mainnet
- Wallet
- Keys
- Token
- Automatic migration
- Owner/agent custody model

## Post-upgrade steps
1. Update `client/deployment-pin.json` with new slot and digest.
2. Run `python3 scripts/verify-deployment.py` → PASS.
3. Rerun guard matrix.
4. Update docs and changelog.
5. Confirm `/api/status` shows `matchesPin: true`.

## Rollback
- Do not claim the old binary is safe.
- Keep the old program ID readable and deprecated.
- Restore only with explicit owner approval and a written limitation notice.
