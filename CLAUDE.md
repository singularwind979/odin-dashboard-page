# HITL Workflow — Agent Operating Contract

One operating contract for every project in this workspace — no per-project variants.

This document defines the human-in-the-loop (HITL) workflow for building projects in this workspace. AI accelerates production; the human owns decisions, approvals, and behavior. The workflow is staged: each stage produces one reviewable artifact and ends at a human approval gate.

Applies to every project scaffolded from `web-starter`. Exercises are out of scope.

Canonical copy: `web-starter`. Project copies are synced byte-for-byte; do not edit a project copy independently.

## At a glance

Work moves through numbered stages. Each stage ends with a concrete artifact — a file, or a commit plan — and a **gate**: a checkpoint where the human explicitly approves before the next stage begins.

**Who does what:**

- **Human** — approves every gate, authors the core and wiring logic, reviews commit plans.
- **Advisory AI (chat)** — drafts specifications and runtime contracts; proposes options, never decides or commits.
- **Implementation agent** — executes approved stages 3, 4, and 6 (see **Roles** for the default-role rule).

**Two project shapes:**

- **`page`** (`*-page` folder) — stages 1 → 3 → 4 → 6.
- **`app`** (no folder suffix) — all stages 1 → 6.

**Terms used below:** **Emmet** is a temporary structural shorthand used only while discussing and agreeing on the HTML structure; it lives in an uncommitted working `.emmet` file or chat and is discarded once the HTML structure is determined. **SSOT** means single source of truth: once generated, `index.html` is the structural SSOT. **core logic** is DOM-free behavior (rules, state transitions, calculations); **wiring logic** connects core logic to the DOM (references, events, rendering, initialization); **behavior hooks** are the stable identifiers (such as `id` or `data-*` attributes) that link markup to wiring.

Use **Project types** and **Pipeline** to see how a project flows, **Request routing** to find the stage that owns a task, **Stage contracts** for each stage's rules, and **Project statements and vocabulary** when working on README, package, or page metadata.

## Roles

Three roles share every project.

- **Human (decision owner):** approves every gate, authors the core logic and wiring logic, and reviews commit plans.
- **Advisory AI (chat):** drafts specifications and runtime contracts. Proposes options; never decides or commits.
- **Implementation agent (the agent working in the project repository):** executes approved stages 3, 4, and 6. Does not author core logic or wiring logic behavior (may scaffold mechanical wiring glue only on explicit request). Does not cross a gate without explicit approval.

**Default role:** when you are a coding agent reading this file in a project repository, you are the **implementation agent**. The exception is when the human explicitly asks you to act as advisory AI: follow that stage's drafting rules, produce only the requested artifact, and do not implement ahead of the gate.

## Global invariants

These six rules apply across every stage.

1. **Artifacts, not chat history, are the handoff boundary.** Every stage ends with a file.
2. **HTML source owns structure.** Emmet is a temporary, uncommitted shorthand for discussing structure only; once v1 `index.html` exists, structural changes edit HTML directly and no emmet file is kept. Browser DevTools is a live experiment loop; accepted changes must be written back to source files.
3. **Framework-only styling.** Use the project's existing utility framework. Do not invent utility classes, add raw values, or create one-off styling when an existing utility covers the need. Report gaps instead.
4. **Human authorship of behavior.** The implementation agent never writes the project's core logic or wiring logic behavior.
5. **Gate discipline.** Stop at every gate and request explicit approval.
6. **Atomic, check-passing commits.** No commit without an approved plan; every commit leaves the project buildable and passing the project's checks.

## Project types

Project folder names encode their shape; the project type fixes which pipeline applies.

- `*-page` — **page**: a ui-only project. The ui track and integration apply: the pipeline is stages 1 → 3 → 4 → 6. Core and wiring are out of scope unless interactive behavior is explicitly added (then treat the project as an app).
- No suffix — **app**: an interactive browser project. The full pipeline applies: ui + core + wiring, plus integration.

These are browser projects; `app` does not imply a server.

## Pipeline

Stages are grouped into four logical tracks:

- **ui** — structural bootstrap, markup realization, and presentation.
- **core** — DOM-free behavior: rules, state transitions, calculations.
- **wiring** — DOM references, event listeners, rendering, and initialization that connect ui hooks to core state.
- **integration** — commit decomposition.

The table below lists every stage, who leads it, the artifact it produces, and the gate that closes it.

| Phase | Track | Stage | Lead | Artifact | Gate |
|---|---|---|---|---|---|
| Specification | ui | 1. Structural bootstrap | Advisory AI + human | `emmets/<page>.emmet` (temporary, uncommitted) | Structure approved |
| | core + wiring | 2. Runtime contract | Advisory AI + human | runtime contract (`src/index.ts`: constants, state, DOM refs) | Contract approved |
| Construction | ui | 3. Markup realization | Implementation agent | `index.html` structural layer (structural SSOT after markup approval) | Markup approved |
| | ui | 4. Presentation pass | Implementation agent | utility-classed HTML | Visual result approved |
| Behavior | core | 5. Core logic | Human | DOM-free hand-written core logic in `src/index.ts` | Behavior approved |
| | wiring | 5. Wiring logic | Human (agent may scaffold mechanical glue on explicit request) | DOM refs, event listeners, render/init wiring in `src/index.ts` | Behavior approved |
| Integration | integration | 6. Commit decomposition | Implementation agent | commit plan → commits | Plan approved |

No stage begins before the preceding applicable stage's gate is approved. Stage numbers and gates stay sequential. Tracks are logical groupings, not a mandate for parallel execution.

## Request routing

Use this table to find which stage owns a request. It identifies ownership only: it does not bypass prerequisites or gates, and it does not grant a role permission it does not have.

| Request | Owning stage or action |
|---|---|
| Add, remove, reorder, or rewrite page structure — elements, nesting, text, semantic attributes, behavior hooks | During initial bootstrap: Stages 1 → 3 (draft a temporary, uncommitted `emmets/<page>.emmet`, then generate `index.html` and delete the draft). Once HTML exists: edit `index.html` structure directly; no emmet file is kept. |
| Generate initial page markup from the bootstrap Emmet | Stage 3 |
| Use Emmet as a chat DSL / structural outline | Optional: propose shorthand in chat while discussing structure, apply accepted changes to `index.html`; never commit emmet. |
| Define or change the runtime contract — constants, state, DOM references | Stage 2 |
| Apply or change presentation — styling, utility classes | Stage 4. If the change alters structure, edit the structural part directly in `index.html` (Stage 3). |
| Add or change behavior — core logic or wiring logic | Stage 5 (for a page project, only after interactive behavior is explicitly added and the project is treated as an app) |
| Commit changes | Stage 6: propose a commit plan and wait for approval before committing. |
| Edit the project statement | Update all locations together, as defined in **Project statements and vocabulary**. |
| Add a missing framework utility or token | Stop and report the gap. Do not patch a project copy; author framework additions in `web-starter` first, then sync them into the project. |
| Edit this contract | Edit the canonical copy in `web-starter`, then sync it byte-for-byte to every project copy. Never edit a project copy independently. |

## Stage contracts

Each stage below lists its inputs, artifact, rules, gate, and exit condition where one exists. Stage leads and required approvals are listed in the **Pipeline** table.

### Stage 1 — Structural bootstrap

**Input:** project brief, page inventory, behavior requirements.

**Artifact:** `emmets/<page>.emmet`, one plain Emmet working file per HTML page, mirroring the page tree for the initial bootstrap only. It is temporary and must not be committed.

**Scope:** the bootstrap `.emmet` working file defines the initial non-presentational `<body>` structure: element hierarchy, nesting, text content, semantic attributes, and behavior hooks. It is a one-way bootstrap input; once Stage 3 generates `index.html`, HTML becomes the structural source of truth and the draft is removed. Presentational classes, `<head>` (template-managed), behavior, and styling are outside its scope.

**Structure:** every `<main>` is composed of one or more `<section>` elements; each section has a unique `id`.

**Rules:**

- Advisory AI drafts; the human decides.
- The implementation agent may validate or format the approved Emmet, but must not add, remove, or reorder structure without approval.
- The bootstrap file is a temporary working artifact for the initial build only. Never commit it. Delete the draft once Stage 3 has generated and approved `index.html`; after that, structural changes edit HTML directly.
- The file contains Emmet code only. Do not add Markdown fences, comments, scope notes, or status lines; scope is defined here, and stage status is tracked outside the file.

**Emmet notation conventions (temporary bootstrap drafts and chat):**

- `element:type` expands to `element type="type"`; for example, `button:button` is `<button type="button">`.
- `{ }` is an explicit whitespace text node between inline siblings.
- Text inside `{...}` is literal; leading and trailing spaces are significant.
- `{&copy; }` denotes the copyright symbol; emit it as `©` or `&copy;`, never `&amp;copy;`.

**Element order:** write each element as `tag:type#id[attr …]{text}` in this slot order:

1. `tag`
2. `:type`
3. `#id`
4. `[attr …]`
5. `{text}` — always last when present

Classes do not occur in `.emmet` drafts.

**Attribute order:** use this sequence in HTML body start tags, and in Emmet `[...]` when using it for bootstrap or chat/view proposals:

```text
type → id → for → name → value → placeholder → autocomplete
→ min → max → datetime → href → src → alt
→ boolean state (checked, selected, required, disabled)
→ data-* (alphabetical) → aria-* → role (reserved)
→ other attributes (alphabetical)
```

- Skip any attribute that does not apply.
- Related pairs stay adjacent: `id`/`for`, `name`/`value`/`placeholder`/`autocomplete`, `min`/`max`, `href`/`src`/`alt`, and the boolean states.
- Future paired attributes are inserted next to their partner, not in the alphabetical fallback.
- In bootstrap/chat Emmet, boolean states are bare words.
- HTML body start-tag order: attributes follow the sequence above, with `class` last (long utility class lists stay at the end; Emmet has no class attribute). Class tokens follow the framework class-order rule in Stage 4.
- **A11y attributes:** omit `aria-*` and `role` for now. Their slots above are reserved for later, not permission to emit them now.

**Gate:** Structure approved.

**Exit:** the bootstrap notation is unambiguous, all behavior hooks are unique, and it is ready to generate the initial HTML structure; the draft is deleted after markup approval.

### Stage 2 — Runtime contract

**Input:** the approved page structure (bootstrap Emmet or realized HTML) and the project brief.

**Artifacts:** the default runtime contract in `src/index.ts`, split into two contracts and namespaced as objects:

- **core contract** — constants and state: fixed values, limits, durations, rule tables, and mutable domain/UI state.
- **wiring contract** — keyed DOM references (`elems`).

**Rules:**

- `elems` mirrors the page structure and references elements through stable behavior hooks; do not scatter selectors through the logic.
- State and constants derive from behavior decisions, not from the markup.
- Keep every namespace aligned with a page region or feature.
- In app projects, the runtime contract must exist by default; namespaces may start empty.
- Keep all project source in `src/index.ts`; do not split it into additional source files yet (the `src/dom.ts` helper is the exception).

**Gate:** Contract approved.

### Stage 3 — Markup realization

**Input:** the approved bootstrap Emmet draft (temporary and uncommitted).

**Artifact:** the structural layer of `index.html`; once markup is approved, `index.html` becomes the structural SSOT.

**Rules:**

- Generate the initial structural layer from the approved bootstrap Emmet. Do not invent elements, attributes, or text during bootstrap.
- Delete the working `.emmet` draft once the HTML structure is determined; never commit it.
- Do not add presentational classes yet.
- Structural review feedback before initial markup approval routes to Stage 1; once HTML exists, structural changes are edited directly in `index.html` and no emmet file is kept or synced.
- Style feedback waits for Stage 4.

**Gate:** Markup approved.

**Exit:** the initial HTML structure matches the approved bootstrap notation, all behavior hooks are unique, and HTML owns the structure from this point.

### Stage 4 — Presentation pass

**Input:** the approved markup and the project's utility framework.

**Artifact:** utility-classed HTML.

**Rules:**

- Class tokens follow this order — framework groups first, then page-local:

| Order | Group | Source |
|---|---|---|
| 1 | layout | `styles/utilities/layouts.css` |
| 2 | boxes | `styles/utilities/boxes.css` |
| 3 | typography | `styles/utilities/typos.css` |
| 4 | colors | `styles/utilities/colors.css` |
| 5 | fonts | `styles/assets/fonts.css` |
| 6 | icons | `styles/assets/icons.css` |
| 7 | page-local | `<style>`, in declaration order |

- Within each CSS file, rule/declaration order (top-to-bottom) is authoritative.
- Page-local `<style>` classes follow framework classes, in declaration order.
- Ties are alphabetical.
- Unresolved classes are errors.
- Re-sort synced class lists when framework rule order changes.
- Use only existing framework utilities and tokens.
- If a required utility does not exist, stop and report the gap. Do not invent a class or fall back to inline styles.
- Framework additions are authored in `web-starter` first, then synced into the project; do not patch a project copy directly.
- Page-local `<style>` is reserved for what the framework deliberately excludes (for example grid area names, keyframes, and component glue); it is not a substitute for utilities.
- Styling must not alter structure. If it does, route the structural part to direct HTML structure edits in `index.html` (Stage 3).

**Gate:** Visual result approved.

**Exit:** every class resolves and the layout matches the approved design.

### Stage 5 — Core logic / wiring logic

**Input:** the runtime contract and the project brief.

**Artifacts:** hand-written behavior code in `src/index.ts`, organized by track:

- **core logic** (`core` track) — DOM-free code: rules, state transitions, calculations.
- **wiring logic** (`wiring` track) — DOM references, event listeners, rendering, and initialization that connect ui hooks to core state.

**Rules:**

- The human authors the core logic and wiring logic behavior. The implementation agent must not write behavior.
- On explicit request, the agent may scaffold mechanical wiring glue — imports, module wiring, initialization order — without implementing behavior.
- Core logic must not depend on the DOM; all DOM access belongs to wiring logic.

**Gate:** Behavior approved.

**Exit:** the behavior matches the brief and the project runs without errors.

### Stage 6 — Commit decomposition

**Input:** the completed, reviewed changes.

**Artifact:** an approved commit plan, then the commits themselves.

**Rules:**

- Propose the plan before committing. The human approves it before any commit is created.
- The plan states, per commit: the message, the files or domains touched, the rationale, and the check run.
- Commits are atomic and concern-scoped:
  - A structural change edits the HTML structure in `index.html`; no emmet file is committed.
  - A style-only change touches the HTML classes and styles, never the structure.
  - A logic change includes the source and the rebuilt `dist/` output.
- Every commit leaves the project buildable and passing the project's checks. Run the project's available checks (its `package.json` scripts) before committing.
- Do not create a commit whose message or scope does not match the approved plan.

**Gate:** Plan approved.

#### Commit message format

One commit-message rule for every project governed by this contract — no per-project variants.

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
- Domains: `project` (cross-cutting), `index` (`index.html`), `root` (README, package configs, `.nojekyll`, `CLAUDE.md`), `styles`, `assets`, `src`, `dist`.
- A domain is never a project name.
- Multiple domains in one commit are fine: list each as its own bullet.

**Footer**

- Blank line, then `Co-Authored-By: Claude Code <noreply@anthropic.com>`.

**Principle**

- Type and domain are orthogonal: the header says *what kind* of change, the bullets say *where*. Do not encode a domain in the header or a type in the bullets.

## Project statements and vocabulary

Every project has one project statement. It appears in exactly three places, with identical rendered wording — change all three together so they never drift:

- `README.md`, as the first paragraph, with the link wrapping `The Odin Project's <project title> project` and pointing to its lesson.
- `package.json`, as `description`, in plain text.
- `index.html`, as `<meta name="description">` and `<meta property="og:description">`, in plain text.

Format, for page and app alike:

`<A|An> <project term> built as my solution to The Odin Project's <project title> project.`

Rules:

- Choose `A` or `An` by sound.
- Use the project's canonical term from the table below.
- Use The Odin Project's exact project title, capitalized as written there.
- Say "built as my solution to", never "built for".
- Add no descriptors: no "responsive", "browser-based", "browser", or similar modifier.

The vocabulary has separate facets — do not merge them:

- **Project type** — `page` or `app` only. This is the workflow shape and pipeline, fixed by the folder suffix (see **Project types**). It describes how the project is built, not what it is, and never appears in the statement. Words such as `form`, `game`, and `tool` are not types: a form may begin as a page and become an app when behavior is added, a game is a subject, and "tool" overlaps with calculator. They may only form part of a project term.
- **Project term** — one canonical noun phrase per project, used in the statement. Do not substitute synonyms or abbreviations.
- **Project title** — The Odin Project's exact lesson title, used after "The Odin Project's" and before "project".

Preferred wording over alternatives:

| Use | Avoid |
|---|---|
| project statement | description, tagline, or summary |
| `page` / `app` for type | form, game, tool, or site |
| no descriptor | responsive, browser-based, browser, or web-based |
| The Odin Project | TOP or Odin Project |
| built as my solution to | built for, made for, or Foundations curriculum |

Current projects:

| Folder | Type | Project term | Project title |
|---|---|---|---|
| `odin-landing-page` | page | landing page | Landing Page |
| `odin-recipe-page` | page | recipe page | Recipes |
| `odin-dashboard-page` | page | admin dashboard | Admin Dashboard |
| `odin-signup-page` | page | sign-up form | Sign-up Form |
| `odin-calculator` | app | calculator | Calculator |
| `odin-etch-a-sketch` | app | Etch-a-Sketch | Etch-a-Sketch |
| `odin-rock-paper-scissors` | app | Rock Paper Scissors game | Rock Paper Scissors |
| `odin-library` | app | library | Library |
| `odin-tic-tac-toe` | app | Tic Tac Toe game | Tic Tac Toe |

## Future gates

Not yet in force. When added, each becomes a check attached to its stage:

- Testing and constraints → stages 5–6.
- CI/CD → stage 6.
- CS146S practices → automated gate checks across the pipeline.

## Future work

Nothing deferred yet.
