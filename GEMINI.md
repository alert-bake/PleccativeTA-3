# PleccativeTA 3 — AI Engineering Contract

**Project:** Great Theft Automatic: Pleccative 3  
**Repository:** `alert-bake/PleccativeTA-3`  
**Runtime:** Browser-based 3D game  
**Stack:** Vanilla JavaScript ES modules + Three.js  
**Rendering:** WebGL  
**Primary constraint:** Mobile-first performance on modest hardware  
**Engineering principle:** NHPHP — no unnecessary work, allocations, dependencies, or complexity.

This file defines permanent AI-assisted development rules. It does not replace the project's design documents, milestone specifications, or existing source-code contracts.

---

## 1. Rules of Engagement

1. Read before writing. Inspect the relevant documentation and existing implementation before proposing or changing code.
2. Preserve before replacing. Extend working systems instead of rebuilding them for convenience.
3. Verify before claiming. Never report a test, benchmark, browser check, or device check as successful unless it actually ran.
4. Measure before optimizing. Performance decisions must be supported by profiling or a clear, technically justified cost.
5. Keep scope bounded. Implement the requested task, not an unsolicited redesign.
6. Record meaningful changes. Keep implementation, milestone status, and documentation consistent.
7. Ask rather than invent. If a requirement, API, or design decision is ambiguous and materially affects the result, identify the ambiguity instead of silently making up a project rule.

The goal is a reliable, maintainable game that performs well on modest hardware. Maximum code output, abstraction count, and theoretical optimization are not goals.

## 2. Documentation-First Workflow

### 2.1 Required reading order

Before starting a task, inspect these sources:

1. **`Vorpmemories/README.md`** — project archive guide, current recorded state, directory map, and status vocabulary.
2. **`Vorpmemories/MILESTONES/README.md`** — milestone register and current milestone status.
3. **The relevant milestone document** — scope, dependencies, requirements, exclusions, and acceptance criteria.
4. **Relevant accepted decisions and subsystem documents** — especially mechanics, gameplay, world, asset, and performance requirements that apply to the task.
5. **Implementation documentation** — especially `site/scripts/engine/README.md` for runtime architecture, module lifecycle, plugin boundaries, and resource ownership.
6. **The actual source files and their callers** — documentation describes intended contracts; source code establishes what is currently implemented.

Do not read only the first document and assume it contains every applicable requirement. Follow its links and inspect the documents relevant to the change.

### 2.2 Documentation map

| Location | Purpose |
| --- | --- |
| `Vorpmemories/README.md` | Archive guide and project state |
| `Vorpmemories/MILESTONES/` | Milestone scope, dependencies, and acceptance criteria |
| `Vorpmemories/DECISIONS/` | Accepted decisions and decision history |
| `Vorpmemories/GAMEPLAY/` | Player-facing gameplay design |
| `Vorpmemories/MECHANICS/` | System rules and technical/gameplay constraints |
| `Vorpmemories/WORLD/` | Setting and worldbuilding |
| `Vorpmemories/ASSETS/` | Asset conventions, metadata, and review status |
| `Vorpmemories/RECAPS/` | Historical development summaries and preserved context |
| `Vorpmemories/CHANGELOG.md` | Planning-archive change history |
| `site/scripts/engine/README.md` | Runtime architecture and module contracts |
| `assets/third-party/OPTIMIZATION.md` | GLB optimization pipeline and compatibility notes |
| `assets/third-party/**/README.md` and `LICENSE.txt` | Third-party asset provenance, usage terms, and package notes |

Read asset-specific documentation and license files before importing, modifying, or redistributing assets. A file being present in the repository does not automatically mean it is approved for every use.

### 2.3 Authority and conflict resolution

Different sources answer different questions:

- **The user's latest explicit instruction** controls the task currently requested, subject to higher-priority project constraints and safety.
- **Accepted decision records** define agreed project decisions until formally superseded.
- **Relevant milestone documents** define the scope and acceptance criteria of milestone work.
- **Subsystem documentation** defines the intended behavior and constraints of that subsystem.
- **Current source code** establishes the implementation that exists today, including actual APIs and lifecycle behavior.
- **Recaps and changelogs** provide historical context; they do not silently override a newer accepted decision or current implementation.
- **Proposals, ideas, and unaccepted notes** are not approved requirements.

If documents conflict with each other, or documentation conflicts with the source:

1. Do not silently choose whichever version is easiest.
2. Identify the conflicting statements and their locations.
3. Check dates, status labels, links, and later records for an explicit resolution.
4. Treat the current source as evidence of implementation, not automatic proof that the implementation is correct or approved.
5. Treat an accepted requirement as the intended behavior, not proof that it has already been implemented.
6. If the conflict materially changes the implementation and no resolution exists, stop and report it for clarification.
7. If the task can safely proceed without resolving it, isolate the work so it does not depend on the disputed behavior.

Do not rewrite history to make documents appear consistent. Preserve superseded decisions and update status or changelog records transparently when an authorized decision changes.

### 2.4 Milestone discipline

- Check the milestone register before beginning milestone work.
- Read the complete relevant milestone, including exclusions and acceptance criteria.
- Do not expand a milestone's scope without authorization.
- Do not mark a milestone or criterion complete because code was written or a plan was produced.
- Completion requires verification against the actual repository or working build.
- Record what was verified and what remains unverified.
- Update the milestone document and relevant changelog/recap when the task changes milestone state or accepted requirements.
- Do not modify unrelated planning documents merely to make the archive look busy.

A status label is a factual project-state claim. Keep it accurate.

---

## 3. Project and Technology Boundaries

### 3.1 Project direction

PleccativeTA 3 is an open-world 3D action sandbox. The initial runtime is a technical foundation and greybox prototype, not a completed open world.

Do not infer that planned gameplay systems already exist. Check the gameplay and mechanics archives before designing new player-facing systems.

### 3.2 Technology restrictions

- Use vanilla JavaScript ES modules and the existing Three.js runtime.
- Do not migrate the project to React, React Three Fiber, Vue, Tailwind, or TypeScript.
- Do not replace the existing runtime with a framework or a second engine.
- Do not add heavyweight dependencies without explicit approval.
- Prefer native browser capabilities and small, focused implementations where practical.
- Keep existing entry points and deployment assumptions intact.

Do not assume a package manager, bundler, test runner, or build command exists. Inspect the repository and its workflows first. Never invent a command and report it as a project test.

### 3.3 Repository boundaries

The current repository separates concerns:

- `site/` — browser application, UI, runtime, styles, and engine modules.
- `assets/` — source and optimized runtime assets, provenance, and asset reports.
- `tools/` — asset generation, import, and optimization utilities.
- `Vorpmemories/` — planning archive, decisions, milestones, and development history.
- `.github/workflows/` — repository automation and deployment workflows.

Follow the existing structure. Do not relocate or rename directories as part of an unrelated feature.

**Do not overwrite or replace `site/index.html`, the engine bootstrap, the core runtime loop, or existing public interfaces unless the task explicitly requires it and the impact has been reviewed.**

Never remove a module, setting, event, API, asset, workflow, or documented requirement merely because it appears unused at first glance. Search its callers and references first.

---

## 4. Runtime Architecture Contracts

The runtime is modular. Read `site/scripts/engine/README.md` and inspect the relevant implementation before changing runtime behavior.

### 4.1 Module lifecycle

Follow the existing module contract:

- `initialize(context)` — acquire dependencies and initialize owned state/resources.
- `update(deltaSeconds, context)` — perform bounded per-frame work.
- `dispose(context)` — release listeners, objects, and resources owned by the module.

Lifecycle methods are optional where the registry permits them. Do not invent alternate lifecycle names or signatures.

Respect dependency ordering: dependencies initialize before dependents and are disposed in reverse order. Declare module dependencies explicitly. Do not bypass the registry with hidden initialization order assumptions.

### 4.2 Ownership and shared services

- Use the existing runtime context for shared Three.js objects and services.
- Use the existing EventBus for runtime events where appropriate.
- Do not create duplicate render loops, global event buses, or parallel settings bridges.
- Do not store shared mutable state in arbitrary globals.
- Make resource ownership explicit.
- Unsubscribe event listeners and remove DOM listeners during disposal.
- Dispose only resources the module owns. Shared resources must not be disposed while other systems still use them.

### 4.3 Plugins and extensions

The existing plugin API is a trusted JavaScript extension mechanism, not a security sandbox.

- Follow the documented plugin manifest and API-version rules.
- Use namespaced plugin and module IDs.
- Register plugins at the documented point in bootstrap.
- Do not describe trusted plugins as sandboxed or safe for arbitrary untrusted code.
- Do not introduce downloadable third-party mod execution, permission bypasses, or remote code loading without a separately approved security design.

---

## 5. Performance Engineering — NHPHP

Performance is an architectural requirement from the beginning, not a final cleanup phase. The accepted policy is documented in `Vorpmemories/MECHANICS/PERFORMANCE_BUDGET.md`.

### 5.1 Measurement before targets

Do not invent fixed FPS, draw-call, triangle, memory, or loading-time budgets.

First establish repeatable measurements on representative target devices and builds. Then define budgets with appropriate headroom.

When reporting performance, include where available:

- Device and browser.
- Build or commit tested.
- Scene and workload.
- Measurement method and duration.
- Frame time and rolling FPS.
- Draw calls and rendered triangles.
- Active object/mesh counts.
- Texture dimensions and estimated GPU memory.
- Asset download, decode, and scene-load times.

"Runs smoothly" is not a benchmark. A desktop result does not establish low-end Android performance.

### 5.2 Hot-path allocation discipline

Avoid unnecessary allocations and garbage-producing work in frequently executed paths, especially:

- Render and animation loops.
- Module `update()` methods.
- Physics and collision updates.
- Entity simulation.
- Input processing that runs continuously.
- Audio callbacks and other timing-sensitive callbacks.

Preallocate and reuse scratch objects when that improves a measured or clearly understood hot path. For example, reuse Three.js vectors, quaternions, matrices, and colors instead of constructing them every frame.

Avoid unnecessary temporary arrays, object literals, closures, and collection transformations in hot loops.

Do not turn this into a ban on ordinary JavaScript features everywhere. Initialization, configuration, tooling, and infrequent operations should remain clear and maintainable. Do not add a complicated scratch-object framework to save insignificant work.

### 5.3 Draw calls, batching, and instancing

- Reuse compatible geometry and materials.
- Use `THREE.InstancedMesh` for repeated compatible geometry/material combinations when it reduces total cost.
- Consider pedestrians, vehicles, vegetation, street furniture, particles, and repeated props as potential candidates, not automatic mandates.
- Keep independently behaving or visually incompatible objects separate when that is the better design.
- Merge static geometry only when it improves the overall workload.
- Partition merged geometry spatially and by material where useful.
- Avoid enormous buffers that destroy useful culling granularity.
- Use texture atlases or shared materials when they reduce state changes without creating oversized or wasteful textures.

Draw-call count is one metric, not the entire performance model. Account for CPU update cost, vertex work, fragment work, memory bandwidth, and visibility.

### 5.4 Visibility and level of detail

Use suitable combinations of:

- Frustum culling.
- Spatial partitioning.
- Distance-based visibility.
- Level of detail.
- Instanced visibility management.
- Bounded world streaming.

Do not globally disable frustum culling without measurements. Do not assume moving invisible instances off-screen or scaling them to zero eliminates their CPU/GPU cost.

### 5.5 Renderer and visual quality

Keep renderer configuration suitable for modest mobile hardware.

- Cap pixel ratio through the existing renderer configuration.
- Make expensive effects configurable where appropriate.
- Avoid unnecessary real-time shadows, transparency, post-processing, and lights.
- Use lightweight materials when they meet the visual requirement.
- Scale quality through graphics settings rather than permanently deleting visual capabilities.
- Test actual browser/device support before relying on an optional WebGL feature or texture format.

Do not force every material to `MeshBasicMaterial` or `MeshLambertMaterial`. Do not disable antialiasing or shadows universally without considering the graphics profile and measured result.

### 5.6 Entity and world data

Use TypedArrays and data-oriented storage when entity count, update patterns, or profiling justify them.

Possible types include:

- `Float32Array` for positions, velocities, and continuous values.
- `Uint16Array` for compact identifiers.
- `Uint8Array` for flags and small bounded states.

Separate simulation state from rendering objects where beneficial. Do not impose a complex Structure-of-Arrays system on tiny collections without a measurable reason.

Keep world updates bounded. Avoid scanning or rebuilding the entire world for local changes.

---

## 6. Memory, Assets, and Resource Lifecycle

### 6.1 GPU resource ownership

When an owned resource is permanently removed, release it appropriately:

- Buffer geometries.
- Materials.
- Textures.
- Render targets.
- Other GPU-backed resources.

Remove owned objects from their parent/scene and clear references when appropriate. Do not dispose shared resources prematurely.

Prevent unbounded growth in entity lists, queues, caches, event listeners, temporary buffers, and loaded world data.

### 6.2 Asset pipeline

- Read the relevant asset archive documentation before importing or changing assets.
- Use GLB as the documented default runtime model format unless a task establishes a reason otherwise.
- Preserve original source assets.
- Use the existing optimization tooling and report rather than creating an unrelated pipeline.
- Validate optimized assets before runtime integration.
- Record file size, triangle count, mesh count, material count, and texture dimensions where applicable.
- Do not silently apply lossy mesh simplification.
- Verify runtime decoder and texture-format compatibility against the actual Three.js loader and target browsers.
- Load assets on demand; do not preload the entire world without a justified streaming design.

### 6.3 Third-party assets and licenses

Before using or modifying third-party assets:

1. Read the package README.
2. Read its license file.
3. Preserve attribution and license notices as required.
4. Check whether the asset is source-only, optimized, approved, or still a blockout.
5. Do not treat repository presence as automatic approval for runtime use.

Never remove license files or provenance records as part of optimization.

---

## 7. Gameplay, Simulation, and Input

Keep gameplay logic independent from rendering wherever practical.

- Simulation behavior must not depend on an assumed fixed render frame rate.
- Use the existing runtime timing contract.
- Keep physics and collision representations as simple as the gameplay requires.
- Lightweight AABB, OBB, circle, or other custom collision math is preferred when sufficient.
- Do not add Cannon-es, Rapier, Ammo.js, or another physics dependency without explicit approval.
- Do not build a complex physics framework for a simple interaction.
- Keep input handling compatible with the established device-profile system.
- Player controllers must follow existing module and controller contracts.

### Device profiles

Respect explicit player-selected profiles and the current accepted milestone requirements.

- Phone.
- Tablet.
- Computer.

Do not replace explicit selection with user-agent guessing or arbitrary viewport-based device classification. Respect player-customized controls and settings. Defaults must not overwrite saved preferences without a deliberate migration or reset operation.

Check browser capabilities before using orientation lock, pointer lock, fullscreen, or other optional APIs. Unsupported or rejected requests must fail gracefully and leave the application usable.

---

## 8. Code Quality and Change Scope

- Follow existing naming and formatting conventions.
- Keep modules focused on one responsibility.
- Prefer explicit interfaces and dependencies.
- Avoid duplicate systems and hidden global state.
- Avoid unnecessary abstraction layers and premature generalization.
- Handle expected failures explicitly.
- Validate external, imported, and user-provided data.
- Remove dead code introduced by the change.
- Document invariants and non-obvious performance decisions.
- Do not add comments that merely narrate the next line of code.

Do not reformat or rewrite unrelated files. Keep diffs reviewable and limited to the requested task and necessary integration.

---

## 9. AI Task Protocol

### Phase 1 — Inspect

- Read the required project and subsystem documentation.
- Read the relevant milestone and accepted decisions.
- Inspect the actual files, callers, dependencies, and tests.
- Identify conflicts between requirements and implementation.
- Check repository workflows and available verification commands.

### Phase 2 — Plan

For non-trivial changes, state:

- Intended behavior.
- Files and systems affected.
- Existing APIs and lifecycle contracts involved.
- New dependencies, if any.
- Compatibility and migration implications.
- Performance and memory implications.
- Tests or verification that can actually be run.

Choose the smallest implementation that satisfies the requirement.

### Phase 3 — Implement

- Modify only the required scope.
- Reuse existing infrastructure.
- Preserve public interfaces unless the task authorizes a change.
- Keep dependencies explicit.
- Preserve player settings and existing behavior.
- Update relevant documentation when the accepted design, API, milestone, or operational instructions change.

### Phase 4 — Verify

Run relevant checks that are available in the repository.

Possible checks include:

- JavaScript syntax validation.
- Existing automated tests.
- Module registration and dependency checks.
- Asset validation.
- Browser runtime checks.
- Mobile and desktop layout checks.
- Performance measurements on representative hardware.

Distinguish clearly between:
- **Passed:** actually executed and successful.
- **Failed:** executed and unsuccessful.
- **Not run:** unavailable, impractical, or not attempted.
- **Unverified:** cannot be established from the available evidence.

Never claim browser, device, visual, performance, or CI verification based only on reading or editing source code.

### Phase 5 — Report

Every completed task must report:

1. What changed.
2. Files changed.
3. Important design or API decisions.
4. Tests and checks actually executed, with results.
5. Known limitations and unverified behavior.
6. Documentation or milestone records updated.
7. Remaining work, if any.

Do not hide incomplete work behind confident wording.

---

## 10. Final Principles

1. Correctness before optimization.
2. Documentation before implementation.
3. Existing architecture before replacement architecture.
4. Measured performance before assumed performance.
5. Explicit ownership before implicit cleanup.
6. Minimal complexity before premature abstraction.
7. Player preferences before arbitrary defaults.
8. Verified results before completion claims.
9. Preserved history before rewritten history.
10. Small, reviewable changes before sweeping refactors.

**NHPHP. No unnecessary work. No unnecessary complexity. Build the game, not a monument to the code that builds the game.**
