# HITL Workflow — Agent Operating Contract

One operating contract for every project in this workspace — no per-project variants.

Applies to every project scaffolded from `web-starter`. Exercises are out of scope.

Canonical copy: `web-starter`. Project copies are synced byte-for-byte; do not edit a project copy independently.

## Project types

Project folder names encode their shape:

- `*-page` — **page**: a ui-only project. The ui track and integration apply: pipeline is stages 1 → 3 → 4 → 7. core, wiring, and type migration are out of scope unless interactive behavior is explicitly added (then treat it as an app).
- No suffix — **app**: an interactive browser project. The full pipeline applies: ui + core + wiring, plus integration.

These are browser projects; `app` does not imply a server.

## Purpose

This document defines the human-in-the-loop workflow for building projects in this workspace. AI accelerates production; the human owns decisions, approvals, and behavior. The workflow is staged: each stage produces one reviewable artifact and ends at a human approval gate.

## Roles

- **Human (decision owner):** approves every gate, authors the core logic and wiring logic, reviews commit plans.
- **Advisory AI (chat):** drafts specifications, runtime contracts, and type migrations. Proposes options; never decides or commits.
- **Implementation agent (this repository):** executes approved stages 3, 4, and 7. Does not author core logic or wiring logic (may scaffold mechanical wiring glue only on explicit request). Does not cross a gate without explicit approval.

If asked to act as advisory AI, follow that stage's drafting rules and produce only the requested artifact; do not implement ahead of the gate.

## Pipeline

| Phase | Track | Stage | Lead | Artifact | Gate |
|---|---|---|---|---|---|
| Specification | ui | 1. Structural specification | Advisory AI + human | `emmets/<page>.emmet` | Structure approved |
| | core + wiring | 2. Runtime contract | Advisory AI + human | core contract (`src/core/consts.js`, `states.js`) + wiring contract (`src/core/elems.js`) | Contract approved |
| Construction | ui | 3. Markup realization | Implementation agent | `index.html` structural layer | Markup approved |
| | ui | 4. Presentation pass | Implementation agent | utility-classed HTML | Visual result approved |
| Behavior | core | 5. core logic | Human | DOM-free hand-written modules in `src/core/` | Behavior approved |
| | wiring | 5. wiring logic | Human (agent may scaffold mechanical glue on explicit request) | DOM refs, event listeners, render/init wiring modules | Behavior approved |
| | core + wiring | 6. Type migration | Advisory AI + human | incrementally typed modules | Typecheck clean |
| Integration | integration | 7. Commit decomposition | Implementation agent | commit plan → commits | Plan approved |

No stage begins before its predecessor's gate is approved. Stage numbers and gates stay sequential; tracks are logical groupings, not a mandate for parallel execution. `*-page` projects use stages 1, 3, 4, and 7; `app` projects use all stages.

## Global invariants

1. **Artifacts, not chat history, are the handoff boundary.** Every stage ends with a file.
2. **Emmet ↔ HTML structure.** The Emmet specification and the HTML structure must stay consistent in both directions. A structural change to either is incomplete until the other reflects it.
3. **Framework-only styling.** Use the project's existing utility framework. Do not invent utility classes, add raw values, or create one-off styling when an existing utility covers the need. Report gaps instead.
4. **Human authorship of behavior.** The implementation agent never writes the project's core logic or wiring logic behavior.
5. **Gate discipline.** Stop at every gate and request explicit approval.
6. **Atomic, check-passing commits.** No commit without an approved plan; every commit leaves the project buildable and typecheck-clean.

## Stage contracts

### Stage 1 — Structural specification

**Input:** project brief, page inventory, behavior requirements.

**Artifact:** `emmets/<page>.emmet`, one plain Emmet file per HTML page, mirroring the page tree.

**Content:** the non-presentational `<body>` structure of each page — element hierarchy, nesting, text content, semantic attributes, and behavior hooks. Presentational classes are excluded. `<head>` is template-managed and outside the artifact.

**SSOT:** the `.emmet` artifact is the single source of truth (SSOT) for the non-presentational `<body>` structure. Presentational classes, `<head>`, behavior, and styling are outside its scope.

**Structure:** every `<main>` is composed of one or more `<section>` elements; each section has a unique `id`.

**Rules:**
- Advisory AI drafts; the human decides.
- The implementation agent may validate or format the approved Emmet, but must not add, remove, or reorder structure without approval.
- Every structural change to HTML routes back to this artifact; do not edit structure directly in generated HTML.
- The artifact contains Emmet code only. Do not add Markdown fences, comments, scope notes, or status lines; scope is defined here, and stage status is tracked outside the artifact.

**Emmet grammar conventions:**
- `element:type` expands to `element type="type"`; for example, `button:button` is `<button type="button">`.
- `{ }` is an explicit whitespace text node between inline siblings.
- Text inside `{...}` is literal; leading and trailing spaces are significant.
- `{&copy; }` denotes the copyright symbol; emit it as `©` or `&copy;`, never `&amp;copy;`.
- **Element order:** `tag:type#id[attr …]{text}` — tag first, then `:type`, then `#id`, then the attribute list, then `{text}` always last. Classes are excluded from `.emmet` artifacts.
- **Attribute order** (HTML body start tags; same order inside Emmet `[...]` where applicable): `type` → `id` → `for` → `name` → `value` → `placeholder` → `autocomplete` → `min` → `max` → `datetime` → `href` → `src` → `alt` → boolean state (`checked`, `selected`, `required`, `disabled`; bare word in Emmet) → `data-*` (alphabetical) → `aria-*` → `role` (reserved for later) → other attributes (alphabetical). Related pairs stay adjacent: `id`/`for`, `name`/`value`/`placeholder`/`autocomplete`, `min`/`max`, `href`/`src`/`alt`, boolean states. Future paired attributes are inserted next to their partner, not in the alphabetical fallback.
- **HTML body start-tag order:** attributes follow the order above, with `class` last (long utility class lists stay at the end; Emmet has no class attribute). Class tokens follow the framework class-order rule in Stage 4.
- **A11y attributes:** omit `aria-*` and `role` for now (reserved ordering slot above for later).

**Gate:** the human approves the structure before stage 2 begins.

**Exit:** the Emmet expands cleanly and all behavior hooks are unique.

### Stage 2 — Runtime contract

**Input:** the approved Emmet specification and the project brief.

**Artifacts:** the default runtime contract, split into two contracts and namespaced as objects:
- **core contract** — `src/core/consts.js`, `src/core/states.js`: fixed values, limits, durations, rule tables, and mutable domain/UI state.
- **wiring contract** — `src/core/elems.js`: keyed DOM references.

**Rules:**
- `elems` mirrors the Emmet structure and references elements through stable behavior hooks; do not scatter selectors through the logic.
- State and constants derive from behavior decisions, not from the markup.
- Keep every namespace aligned with a page region or feature.
- A project may start with empty namespaces, but all three modules must exist by default.
- Use JS-first file names for the draft (`consts.js`, `states.js`, `elems.js`); typing happens in Stage 6.

**Gate:** the human approves the contract before any implementation begins.

### Stage 3 — Markup realization

**Input:** the approved Emmet specification.

**Artifact:** the structural layer of `index.html`.

**Rules:**
- Generate deterministically from the approved Emmet. Do not invent elements, attributes, or text.
- Do not add presentational classes yet.
- Structural review feedback routes to stage 1; regenerate or reconcile from the Emmet source. Do not hand-edit structure in the generated HTML.

**Gate:** the human approves the markup. Style feedback waits for stage 4.

**Exit:** the HTML structure matches the Emmet specification.

### Stage 4 — Presentation pass

**Input:** the approved markup and the project's utility framework.

**Artifact:** utility-classed HTML.

**Rules:**
- Class tokens follow the framework class order: `layout` (`styles/utilities/layouts.css`) → `boxes` (`styles/utilities/boxes.css`) → `typography` (`styles/utilities/typos.css`) → `colors` (`styles/utilities/colors.css`) → `fonts` (`styles/assets/fonts.css`) → `icons` (`styles/assets/icons.css`); within each CSS file the rule/declaration order is authoritative (top-to-bottom). Page-local `<style>` classes follow framework classes in declaration order. Ties alphabetical; unresolved classes are errors; re-sort synced class lists when framework rule order changes.
- Use only existing framework utilities and tokens.
- If a required utility does not exist, stop and report the gap. Do not invent a class or fall back to inline styles.
- Framework additions are authored in `web-starter` first, then synced into the project; do not patch a project copy directly.
- Page-local `<style>` is reserved for what the framework deliberately excludes (for example grid area names, keyframes, and component glue); it is not a substitute for utilities.
- Styling must not alter structure. If it does, route the structural part to stages 1 and 3.

**Gate:** the human approves the rendered result.

**Exit:** every class resolves and the layout matches the approved design.

### Stage 5 — core logic / wiring logic

**Input:** the runtime contract and the project brief.

**Artifacts:** hand-written behavior modules, split by track:
- **core logic** (`core` track) — DOM-free behavior modules in `src/core/`: rules, state transitions, calculations.
- **wiring logic** (`wiring` track) — DOM references, event listeners, rendering, and initialization that connect ui hooks to core state.

**Rules:**
- The human authors the core logic and wiring logic behavior. The implementation agent must not write behavior.
- On explicit request, the agent may scaffold mechanical wiring glue — imports, module wiring, initialization order — without implementing behavior.
- Core logic must not depend on the DOM; all DOM access belongs to wiring logic.

**Gate:** the human approves the behavior.

**Exit:** the behavior matches the brief and the project runs without errors.

### Stage 6 — Type migration

**Input:** the working JavaScript modules from both core logic and wiring logic.

**Artifact:** incrementally typed TypeScript modules.

**Rules:**
- The advisory AI proposes the migration; the human decides scope and order.
- Introduce type aliases, type guards, and type declarations incrementally, one module at a time.
- Migration must not change behavior.
- The typecheck must remain clean.

**Gate:** the human approves each module's migration and the full typecheck passes.

### Stage 7 — Commit decomposition

**Track:** integration

**Input:** the completed, reviewed changes.

**Artifact:** an approved commit plan, then the commits themselves.

**Rules:**
- Propose the plan before committing. The human approves it before any commit is created.
- The plan states, per commit: the message, the files or domains touched, the rationale, and the check run.
- Commits are atomic and concern-scoped:
  - A structural change includes both the Emmet source and the corresponding HTML structure.
  - A style-only change touches the HTML classes and styles, never the structure.
  - A logic change includes the source and the rebuilt `dist/` output.
  - A type migration includes the source and the rebuilt `dist/` output, with no behavior change.
- Every commit leaves the project buildable and typecheck-clean. Run the project's available checks before committing.
- Do not create a commit whose message or scope does not match the approved plan.

#### Commit message format

One commit-message rule for every project in this workspace — no per-project variants.

**Shape**

```text
<type>: <subject>

- <domain>: <change>
- <domain>: <change>

Co-Authored-By: Claude Code <noreply@anthropic.com>
```

**Header — type only**

- Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `perf`, `build`, `ci`, `style`.
- Imperative, lowercase after the colon, no trailing period, ~72 characters max.
- No scope or parentheses in the header — never `chore(project):` or `chore(rps):`.

**Body — domains**

- One bullet per domain touched, formatted `- domain: change`.
- Domains: `project` (cross-cutting), `emmet` (`emmets/`), `index` (`index.html`), `root` (README, package configs, `.nojekyll`, `CLAUDE.md`), `styles`, `assets`, `src`, `dist`.
- A domain is never a project name.
- Multiple domains in one commit are fine: list each as its own bullet.

**Footer**

- Blank line, then `Co-Authored-By: Claude Code <noreply@anthropic.com>`.

**Principle**

Type and domain are orthogonal: the header says *what kind* of change, the bullets say *where*. Do not encode a domain in the header or a type in the bullets.

## Future gates

Not yet in force. When added, each becomes a check attached to its stage:

- Testing and constraints → stages 5–6.
- CI/CD → stage 7.
- CS146S practices → automated gate checks across the pipeline.
