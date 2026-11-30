# Rampart release check — docs vs deployed build

Purpose: catch drift between public claims and the deployed devnet program. A tester who stops at the first claim they cannot verify is doing the job correctly.

## When to run

- Before any public claim about a new program ID or upgrade.
- After every devnet deployment or pin change.
- After docs or public-site changes.
- Before a release candidate.

## Procedure

1. Use a fresh tester. Give them the `README.md` quickstart only. Do not brief them on known issues, expected answers, or which file is wrong.
2. Record the repo commit, date and tester handle.
3. Run `python3 scripts/verify-deployment.py --json`. Record program ID, deployment slot, authority and ELF digest.
4. Open `https://rampart.pxxl.click/api/status`. Record `deployment.matchesPin` and the reported digest.
5. From `README.md`, copy every claim that says a control is live, deployed or enforced on-chain. For each claim, mark one of:
   - `VERIFIED` — a command or on-chain read proves it against the pinned program.
   - `SOURCE-ONLY` — present in source/CI but explicitly not claimed as deployed.
   - `UNVERIFIABLE` — no reproducible check, wrong program ID, stale wording, or a claim that contradicts the pin.
6. Acceptable evidence for a `VERIFIED` claim:
   - verifier output from two RPCs;
   - `/api/status` with `matchesPin: true`;
   - a finalized signature in `docs/evidence/guard-matrix.md`;
   - an explorer link tied to the pinned program ID.
7. **Stop at the first `UNVERIFIABLE` claim.** Do not click through. Do not soften it. Record:
   - file and line;
   - exact claim;
   - expected value from docs;
   - observed value from chain/status;
   - proposed fix.
8. Fix the docs, site copy or verifier. Re-run `python3 scripts/verify-deployment.py`. Repeat the check with the same tester from step 1.
9. Release only when every deployed claim is `VERIFIED`, every source-only claim is labelled, and there are zero `UNVERIFIABLE` steps.

## Output template

```text
Release check — <date>
Tester: <handle>
Commit: <sha>

Verifier: PASS/FAIL
Program: <id>
Slot: <slot>
Authority: <authority>
Digest: <sha256>
/api/status matchesPin: true/false

First unverifiable step:
  File/line:
  Claim:
  Expected:
  Observed:
  Proposed fix:

Retest result: PASS/FAIL
```

## Exit criteria

- `python3 scripts/verify-deployment.py` passes on both RPCs.
- `/api/status` reports `deployment.matchesPin: true`.
- Public docs and web copy contain no stale deployment claims.
- The tester confirms every live claim with a reproducible command or on-chain read.

## Boundaries

Devnet only. No mainnet, no wallet, no keys, no token claims. This check validates words against the pinned build; it does not replace code review or an external audit.

## Sources

- `client/deployment-pin.json` — program identity and forbidden-claim list.
- `docs/evidence/guard-matrix.md` — finalized refusal evidence.
- `README.md` — public claims under test.
