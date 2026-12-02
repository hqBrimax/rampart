# Rampart

On-chain policy vaults for trading agents on Solana.

The agent signs. The program decides. Funds sit in program-owned PDAs, and the policy is enforced in the instruction that moves them. A compromised agent key can request a drain. It cannot sign one.

Live demo: [rampart.pxxl.click](https://rampart.pxxl.click)

First commit 22 September 2026 (`e993972`, the policy vault and CI). Submitted to Colosseum World's Fair on 9 October 2026. No earlier history.

## Tech stack

| Layer | Stack |
|---|---|
| On-chain program | Rust 2021, Anchor 1.2, Solana CLI 4.3, `litesvm` tests |
| Client / demo | TypeScript, Node 22, pnpm 12.9, Vite, Express, `tsx` |
| Verification | Python 3, two-RPC deployment pin verifier |
| CI | GitHub Actions: SBF build + Rust tests, TypeScript check, deployment pin, adversarial guard matrix |
| Network | Devnet only. No mainnet deployment or main-wallet access. |

The deployable unit is the long-running Express/SPA image in `client/Dockerfile`. `docker-compose.yml` at the repo root builds that same image; it is a convenience wrapper, not a second deploy path.

## What is live

| The devnet program is pinned to deployment slot `528389725`, ProgramData `H8Yu9Big2ui1fUfLLhppew7WErFGDW2E4v9Huvt9d74Z`, and ELF digest (bytes from offset 45) `fcef1faaa2f5573556355fe31612dd5154bbb658b6e14fbb494b115a7b73a456`.

The upgrade authority is **not** the system program. On-chain, the authority Option tag is `1` (Some) and decodes to `2QXPxqAR41JEDdPgdQp2MX3S4F26xNAX4uDn2sqtvS5h`. Earlier versions of this README claimed `solana program deploy --final` with a system-program authority; that claim was wrong and has been corrected. Treat the binary as upgradeable: verify the digest before relying on any statement about deployed behavior. `scripts/verify-deployment.py` does this against two independent RPCs.

| | Source | CI | Devnet `6Ea4Sq…` |
|---|---|---|---|
| `guarded_transfer` and the guard stack below | yes | yes | yes |
| `guarded_dbc_transfer` and the 20–80% curve band | yes | yes | no |

The DBC path needs a new program id. It is not in the binary a judge hits.

Verify the deployed payload: `python3 scripts/verify-deployment.py` (or `pnpm --dir client verify:deployment`). It reads ProgramData from two independent RPCs and checks the slot, authority and ELF digest above. It runs on every push, PR and daily in CI. `/api/status` also reports the live pin match. The same scan checks the public web source (`client/web/src/App.tsx`, `main.tsx`, `pages.tsx`, `changelog.ts`) for stale deployment claims. Do not describe the program as immutable.

Documentation lives on a separate site at https://nathanoyewole.github.io/rampart-docs-site/ . The whitepaper lives at https://nathanoyewole.github.io/rampart-whitepaper-site/ . The product site keeps only external Docs/Whitepaper links with an arrow; legacy `/docs` and `/whitepaper` paths redirect to those sites. The in-app docs and whitepaper components were removed.
## Deployment checklist & migration plan

This repo now includes a deployment checklist and migration plan for the next corrected devnet binary deployment:

- `docs/DEPLOYMENT-CHECKLIST.md` — step-by-step verification before and after an upgrade.
- `docs/MIGRATION-PLAN.md` — ownership, upgrade path (upgrade in place on the same program ID), and boundaries.

Before any program upgrade:
1. Confirm the current pinned binary matches the values in `client/deployment-pin.json`.
2. Run `python3 scripts/verify-deployment.py` → expect PASS.
3. Run `cargo test -p rampart` and `pnpm --dir client run typecheck`.
4. Carry out the steps in `docs/DEPLOYMENT-CHECKLIST.md` as the upgrade proceeds.
5. After the upgrade, re-pin slot, ProgramData, authority and ELF digest; verify with `scripts/verify-deployment.py`; update `docs/verification.md`, `docs/guard-matrix.md`, and `docs/evidence/guard-matrix.md`.

Migration boundaries:
- Devnet only. No mainnet, no wallet, no keys, no token.
- Same program ID; existing vault PDAs stay as-is; no account migration.
- Source-only capabilities stay source-only until deployed.

Before calling a build release-ready, run the fresh-tester release check in `docs/RELEASE-CHECK.md`: a tester gets only the quickstart, matches every live claim to the pinned build, and stops at the first claim they cannot verify.

## Guards

On the live instruction, before lamports move:

- destination allowlist
- per-tx USD cap
- per-epoch USD cap (a ~15 minute rate limit, despite the `DailyCapExceeded` name)
- Pyth price checks are **not claimed as reliable on the deployed binary**; the deployed decoder predates the corrected offsets (see `AUDIT.md` and `docs/gaps.md`)
- owner freeze
- timelock on policy changes (~24 seconds; a defence-in-depth control, not the trust boundary)
- agent cannot withdraw (withdraw requires the owner signature; the transaction is never sent)

Observed refusals from the devnet demo:

| Refusal | Code |
|---|---|
| `DestinationNotAllowed` | 6004 |
| `PerTxCapExceeded` | 6007 |
| `DailyCapExceeded` | 6008 |
| `VaultFrozen` | 6001 |
| `PolicyNotEffective` | 6016 |

The deployed program's Pyth decoder was found to read incorrect fields. The corrected decoder, feed pinning, staleness window, and reference refresh are source-only. Until a new binary is deployed and verified, do not rely on the deployed Pyth checks as a security boundary. See `AUDIT.md` and `docs/gaps.md`.

## Accounts

| Account | Seeds | Holds |
|---|---|---|
| Vault | `rampart_vault`, owner | owner, frozen, reference price, timelock |
| Policy | `rampart_policy`, vault | caps, slippage, allowlist, pending policy |
| SpendTracker | `rampart_spend`, vault | epoch spend |
| Agent | `rampart_agent`, vault, agent | registry |
| Treasury | `rampart_treasury`, vault | the capital |

## DBC guard

In source and CI only. Four checks before funds move: real Meteora pool and config, owner-allowlisted pool, curve progress between 20% and 80%, price impact inside `max_slippage_bps`.

It gates and releases capital. It does not call Meteora. A swap needs `pool_authority` to sign, and that second signer is not worth the custody.

`PoolTooLate` is 6025. Existing codes were not renumbered.

## Demo

[rampart.pxxl.click](https://rampart.pxxl.click) runs the live stack against devnet. Changelog and status are `/changelog` and `/status`.

| | |
|---|---|
| Program | `6Ea4SqpMwVE57cghBU4LqhZBSs573cQ8o8FXDitKUHEr` |
| Oracle mock | `2xbNzbkEZ65hLzi9TgdMBcncup6a5CA1qi3QLVTrwQ2p` |
| Sponsor | `2QXPxqAR41JEDdPgdQp2MX3S4F26xNAX4uDn2sqtvS5h` |

Each run funds a fresh runner from the sponsor and sweeps it back. A run is about 0.015 SOL in fees and rent. The deposit defaults to 0.4 SOL. Caps scale with it.

```bash
cd client
pnpm install
pnpm run build:web
pnpm start
```

RPC is `RAMPART_RPC`, else Helius devnet from `HELIUS_API_KEY`. Do not point this demo at the public devnet RPC.

## Host

`client/Dockerfile` is the deploy. Long-running process, not a serverless function. A run holds confirmations open for longer than a function timeout.

Local container build:

```bash
docker compose up --build
```

This builds `client/Dockerfile`; it does not add a second runtime path. Secrets stay in the host environment and are never written into the image.

| Var | |
|---|---|
| `RAMPART_WALLET_B64` | sponsor keypair, base64 JSON or raw bytes |
| `HELIUS_API_KEY` or `RAMPART_RPC` | `RAMPART_RPC` wins |
| `RAMPART_RUN_TOKEN` | operator-only gate for RESET; public RUN is rate-limited, not token-gated |
| `PORT` | host-assigned |

Base directory on the host is `client`. `/healthz` redacts `api-key`. If `RAMPART_RUN_TOKEN` is unset, anyone who can open the URL can spend the sponsor's devnet SOL.

## Adversarial guard matrix

`client/redteam.ts` exercises every deployed guard with fresh owner and agent keypairs, raw transactions and `skipPreflight`, so refusals land on-chain. All 10 cases were independently confirmed finalized on `api.devnet.solana.com` and `devnet.rpcpool.com` with matching error codes. Evidence: `docs/evidence/guard-matrix.md`.

| Guard | Code | Guard | Code |
|---|---|---|---|
| baseline success | 0 | early `applyPolicy` | 6016 |
| destination not allowlisted | 6004 | destination = treasury | 6005 |
| amount zero | 6006 | epoch cap exceeded | 6008 |
| per-tx cap exceeded | 6007 | agent inactive | 6003 |
| frozen vault | 6001 | epoch cap first transfer | 0 |

The price path (6013) is excluded: the deployed decoder reads the wrong fields, so a result would not establish whether the guard works. Feed identity (6026), staleness (6027), `refresh_reference` and `guarded_dbc_transfer` are source-only.

Reproduce:

```bash
cd client
RAMPART_RPC=https://api.devnet.solana.com ./node_modules/.bin/tsx redteam.ts
python3 ../scripts/verify-deployment.py
```

CI: `.github/workflows/guard-matrix.yml` runs weekly (Mon 04:23 UTC) and on manual dispatch. It verifies the pin before spending devnet SOL, runs the matrix from a dedicated keypair stored as `RAMPART_REDTEAM_KEYPAIR`, confirms all signatures on two RPCs, and uploads the result as an artifact.

## Tests

Rust tests run in `.github/workflows/build-sbf.yml`; the deployment verifier runs in `.github/workflows/verify-deployment.yml` on push, PR and daily; the guard matrix runs in `.github/workflows/guard-matrix.yml` weekly and on manual dispatch. Check the latest Actions runs for current status.

Reproduce locally:

```bash
cargo-build-sbf --manifest-path programs/rampart/Cargo.toml
cargo-build-sbf --manifest-path programs/oracle-mock/Cargo.toml
cargo test -p rampart
pnpm --dir client run typecheck
python3 scripts/verify-deployment.py
```

Test names are the functions in `programs/rampart/tests/`. The TypeScript check covers the client and demo. The verifier checks the deployed identity against two independent RPCs; it does not assert immutability.

## Layout

```
programs/rampart/src/     program
programs/oracle-mock/     deterministic feed for the demo
client/                   SDK, demo, API, SPA
client/Dockerfile         deploy image
docker-compose.yml        local build wrapper for client/Dockerfile
client/deployment-pin.json  program identity pin
client/redteam.ts           adversarial guard-matrix runner
scripts/verify-deployment.py  two-RPC pin verifier + docs scan
docs/evidence/guard-matrix.md  verified guard results
docs/RELEASE-CHECK.md      fresh-tester docs-vs-deployed check
docs/gaps.md              what is not built
```

## Not built

Feed identity is not pinned. There is no staleness window. The reference price is not re-snapped. No mainnet. No swap execution.
