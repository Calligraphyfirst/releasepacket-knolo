# ReleasePacket — exact document release manifest rules

An original knowledge pack and local reference checker designed for Knolo Open-Source Challenge, lane 3, issue #294. The pack, reference cards, implementation and two fictional manuals were created and tested with an AI assistant (OpenAI Dot/Codex). The repository is licensed under Apache-2.0; the human account owner is the entrant responsible for the submission. No human-only authorship, separate human review, actual client work, production approvals or real customer data are claimed.

## What it addresses

A release packet with all expected filenames can still contain an outdated reviewed revision, changed bytes under the same revision, a duplicate figure label, or a cross-document reference to the wrong version. Five small searchable cards cover scope completeness, exact reviewed identity, document-local labels, versioned cross-references, and the meaning and limits of a HOLD or PASS.

The fictional manifest has GUIDE R2 referring to APPENDIX R1:APP-1. The JSON fixture uses valid-format synthetic digest strings. An additional byte-level fixture hashes the two included text files and reconciles their declared approvals; changing GUIDE bytes without updating the synthetic approval raises STALE_APPROVAL. All sample approvals and documents are fictional. Labels and references are declared, not automatically extracted.

## Check the evidence

Node v24.24.0; npm 11.21.3; official pinned packages @knolo/box 0.1.2, @knolo/cli 6.2.11 and @knolo/mcp 0.2.4 (lockfile included). Node reference tests: 23/23 pass. Original-byte comparison PASS and changed bytes HOLD. Five actual local MCP rule queries retrieved expected original source cards. The mounted image and five portable redacted receipts verified and cited with the official CLI. A one-byte image mutation was rejected. Initial metadata-only search was corrected and excluded from the five evidence bundles. A later independent replay of this exact image and fixture confirmed the same 23/23 tests, five receipt verification/citation pairs and five fresh local MCP queries.

- Image SHA-256: `d5155007109549cff41b5daf88b8cb5a6107a788f01b4a86562d78065585d236`
- State root: `sha256-86bf7b40f247656de16b59eeb3f66dcda6c8f1aeed09c944435e5f3cb97df963`

Run from the project root:

```bash
npm ci --ignore-scripts --no-audit --no-fund
node --test checker.test.mjs
node verify-fixture.mjs
python3 setup_receiver.py
export HOME="$PWD/receiver"
node_modules/.bin/knolo verify evidence/skills.v5
for key in scope approval labels xref decision; do
  node_modules/.bin/knolo receipt verify "evidence/$key.receipt.json" --pack evidence/skills.v5
  node_modules/.bin/knolo receipt cite "evidence/$key.receipt.json" --pack evidence/skills.v5
done
python3 mcp_demo.py
```

The last command performs new local MCP queries and writes new local audit records (not the originally recorded receipt IDs). Dependency installation may need internet; verification and replay are local. To rebuild instead of verifying the shipped image, run python3 build_config.py, set HOME and GROK_HOME to the newly created publisher directory and use node_modules/.bin/knolo-box build --config publisher/box.config.json. Fresh images and pins may differ; use corresponding newly generated receipts, never match old receipts with a new image. The configuration scopes only these original cards and deliberately empty files, memory and transcript roots. Never export private scopes.

A receipt establishes integrity and replay for the pinned query, not independent proof that a document, its contents, file inventory or approver are correct. The checker is a narrow manifest reconciliation tool: no PDF/Word parsing, semantic proof, actual authorization check, production release or automatic edits. No user, patent or customer files, private conversations, credentials or real approvals are included. See LICENSE for the Apache-2.0 license.
