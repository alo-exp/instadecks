# Instadecks — Claude Code Instructions

> **Always adhere strictly to this file and silver-bullet.md — they override all defaults.**

---

## Project Overview

- **Stack**: Node.js + pptxgenjs 4.0.1 (pinned exact). System-installed LibreOffice (`soffice`) and Poppler (`pdftoppm`). IBM Plex Sans bundled. Apache-2.0 license.
- **Git repo**: https://github.com/alo-exp/instadecks
- **What it is**: A Claude Code marketplace plugin shipping four namespaced slash skills — `/instadecks:create`, `/instadecks:review`, `/instadecks:content-review`, `/instadecks:annotate` — that productize the v8 BluePrestige deck-building workflow (refined design + content review + annotation overlay + auto-refine generation) into a public marketplace plugin under alo-labs.

---

## Project-Specific Rules

### Locked invariants (do not violate)

- **`annotate.js` is under standard test discipline** (Phase 8 onward). Geometry primitives (polygon math, charPts table, miter-join, MAX_SIDE overflow, color/transparency, layout constants) are covered by direct unit tests and counted toward the 100% c8 coverage gate like every other source file. The historical require-path patch (so pptxgenjs resolves from `${CLAUDE_PLUGIN_DATA}/node_modules`) remains the canonical edit on record; other edits are allowed when justified by tests and visual-regression sign-off.
- **pptxgenjs is pinned at exactly `4.0.1`** (no caret) in `package.json` and `package-lock.json` is committed. Bumping requires explicit visual-regression sign-off.
- **No reaches outside the plugin tree.** All paths via `${CLAUDE_PLUGIN_ROOT}` or `${CLAUDE_PLUGIN_DATA}`. Hardcoded `/Users/`, `~/.claude/`, `/home/`, `C:\\` etc. fail the lint gate.
- **Severity collapse 4→3 happens at the `/annotate` adapter only.** Reviewers (`/review`, `/content-review`) keep the full 4-tier (Critical / Major / Minor / Nitpick) taxonomy in their JSON output. The collapse to MAJOR / MINOR / POLISH applies only when building the SAMPLES array passed to `annotate.js`.
- **Auto-refine convergence rule (Phase 5):** `genuine_findings == 0 AND cycle ≥ 2`; cycle 1 with 0 findings forces one confirmation cycle; oscillation if cycle N's issue set ⊆ cycle N-2's; soft cap at cycle 5 surfaces user choice; user-interrupt via `.planning/instadecks/<run-id>/.interrupt` flag file.
- **Content-vs-design boundary is hard.** `/review` does not flag argument structure; `/content-review` does not flag visual / typographic / layout issues. Crossover is a defect.
- **v8 BluePrestige is one valid design DNA among many.** Decks must vary palette / typography / motif / layout per brief — never default to the v8 visual register. The annotate.js overlay system is the SOLE remaining locked-visual-baseline asset (see Phase 8 ed12484 + KD-09 in PROJECT.md).

### File layout (per ARCHITECTURE.md)

- `.claude-plugin/plugin.json` — manifest
- `hooks/hooks.json`, `hooks/check-deps.sh` — SessionStart non-blocking dep check + `npm ci --omit=dev` first-run install
- `skills/<name>/SKILL.md` — agent-facing playbooks (thin)
- `skills/<name>/scripts/` — skill-private Node code; only multi-skill helpers go to plugin-level `scripts/`
- `skills/annotate/scripts/annotate.js` — geometry/render module under standard test discipline (100% c8 coverage)
- `skills/annotate/scripts/samples.js` — extracted SAMPLES data; kept separate to keep geometry module focused
- `skills/review/references/findings-schema.md` — locked JSON contract
- `tests/fixtures/sample-findings.json`, `tests/fixtures/v8-reference/` — canonical fixture + visual regression baselines
- `tools/validate-manifest.js` — CI manifest schema validator
- `assets/fonts/IBM_Plex_Sans/` — bundled fonts under SIL OFL
- `LICENSE` (Apache-2.0 + bundled-software section), `NOTICE`, `licenses/<dep>/LICENSE` per bundled dep

### Don't get cute

- This project is a productization of existing, calibrated work. Behavior changes to `annotate.js` geometry, colors, transparency, fonts, layout constants, or the SAMPLES contract require justification and visual-regression sign-off; refactors that preserve output (and are gated by tests + the visual-regression baseline) are allowed. Note: per KD-09 (Phase 9), the v8 BluePrestige *deck-generation* output is no longer "the spec to match" — it is one valid design DNA among many. The annotate.js overlay system is the only remaining locked-visual-baseline asset.
- Auto-refine "improvements" (clever convergence heuristics, alternate cap mechanisms, additional severity tiers) are also out of scope. The convergence rule above is locked.

### Reference docs

- `.planning/PROJECT.md` — project context, requirements active set, key decisions
- `.planning/REQUIREMENTS.md` — v1 requirements with phase traceability
- `.planning/ROADMAP.md` — 7-phase build plan
- `.planning/STATE.md` — current phase + progress
- `research/instadecks-v1-project-research/SUMMARY.md` — synthesized research findings (read this first when starting a new phase)
- `research/instadecks-v1-project-research/{STACK,FEATURES,ARCHITECTURE,PITFALLS}.md` — full research details
- `research/<research-title>/` — home for all research. Per-phase research lives in `research/phase-NN-<phase-name>/` (`NN-RESEARCH.md`, `NN-RESEARCH-REVIEW-ROUNDS.md`). The GSD / Silver Bullet workflow still writes a new phase's `NN-RESEARCH.md` into `.planning/phases/<phase>/`; move it with `git mv` to `research/phase-NN-<phase-name>/` once its review is approved.

<!-- Silver Bullet enforcement lives in silver-bullet.md (do not duplicate here). -->
