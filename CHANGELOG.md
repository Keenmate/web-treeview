# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [2.0.0-rc07] - 2026-11-03

### Internal (2026-12-07)

- core ^1.1.0 (was rc29); the input table uses core's value lists: `tooltip-placement` = `toEnum(PLACEMENTS)` (`/positioning`, was a local copy of the 12 placements), `labels` validates with `isLabels` (`/locale`). Core ^1.1.1 (`isLabels` accepting an unset key, the CEM reading core lists as unions) — done, bumped from npm.
- Dev tooling (2026-12-08): devkit `^1.0.0-rc23`, Vite 8, `@playwright/test ^1.65`, `engines.node` (the devkit's range) — devkit rc23 needs `vite ^8.4.1`, so the examples image's fresh `npm install` failed with ERESOLVE. `kmwc sync` adds `.github/workflows/release.yml` (a GitHub Release per pushed version tag) and refreshes `Makefile` / `CLAUDE.md`. The lazy-load rejection test names its provoked error with `expectConsoleErrors` (rc23 fails a test on any unclaimed `console.error`).

### Changed — example pages follow the devkit's building blocks (2026-12-08)

- Every live chapter is a `<kmwc-demo>` (its markup and script shown under it, in tabs): switches sit above the tree
  (a control panel with Reset when there are many), what to watch — read-outs, logs — below it; controls set the
  tree's attributes (`data-kmwc-attribute`), buttons call its methods (`data-kmwc-call`), logs and read-outs are the
  kit's (`data-kmwc-event-log`, `data-kmwc-value-readout`, `appendLogLine`); every control is remembered per page.
  Code blocks that copied a demo are gone; data and callbacks live in the demos' scripts and `examples-data/*.js`.
  Chapter codes are unchanged.
- Basic: BU01 a row-offset control panel (kit CSS-variable sliders + presets); attribute and markup-call controls
  everywhere; copied snippets gone.
- Context menu: CM01/02/06/07 live demos; CM02 logs `action` events; CM06 offsets are attribute fields; CM07 groups its
  15 variables with Reset and a CSS read-out, and its colours start at the component default (the menu was forced
  white in dark mode).
- Custom layouts: every example a live demo with its own script and shadow CSS; CL04 loading / empty as markup
  switches, CL05 a `toggle-icon-mode` switch; CL09 actions above, statistics below.
- Data: DS01–DS09 live demos with member attributes in the markup; branch removals, rename and collapse are markup
  calls; the DS07 data dump is a kit read-out.
- Drag & drop: DD01 a control panel of attribute switches on both trees (kit persistence instead of the page's
  `dropZoneConfig` key), selection read-outs and logs below the trees; DD02 read-outs; copied code blocks gone.
- Icons: IC01's align switch is an attribute control; the members are markup attributes.
- Interaction: IN01 a control panel of attribute switches with kit read-outs; key bindings / presets / checkbox policy
  as attribute controls, navigation and state methods as markup calls; IN05's buttons above each tree.
- Localization: LO07 is a live demo (its `translateCallback` shown, the search buttons markup calls); LO01–LO06 keep
  the shared shape (snippets marked as reference, LO05 radio ids).
- Logging: LG01 is one live registry section — a control panel of the type and category levels, the instance actions,
  the trees and the registry panel below them (no more patching of the logging methods); LG02 / LG03 are retired into
  it (codes not reused); LG04's perf switches are a remembered checkbox and select.
- Performance: PF01 / PF02 are control panels (remembered, Reset); PF04 is the live demo with the benchmark harness in
  its script; PF03's metrics moved below it, with a log line per measurement.
- Responsive: read-outs below the tree, `node-title-overflow` as a radio group, no top-level `await` (it blanked the
  built page).
- Search: SF02–SF04 settings are attribute controls (`search-term`, `enable-internal-search-index`, the five
  `filter-scope` trees in markup); SF05's switches in a control panel with a kit log.
- Theming: no top-level `await`; TH01 / TH04 / TH06 / TH10 switches set attributes or CSS variables through the kit and
  are remembered; the TH01 winning-signal line and the TH10 switches follow the order rule; the TH03 editor no longer
  blacks out its colours at load.
- Tooltips: placement / delay / offset / follow-cursor as attribute switches, the width variables as CSS-variable
  controls with a read-out, the theme as a `data-theme` radio group.
- Tree editor: TE01's toolbar is a control panel and an action row above the tree; TE02's buttons above each tree
  (Copy / Cut as markup calls); TE04's tabs and actions above the trees.

### Internal (2026-12-08)

- Example pages: devkit `^1.0.0-rc23`, Vite 8; a Vite alias resolves `@keenmate/web-treeview` to `src/index.ts`, so
  the shown scripts import the package by its name (they showed `/src/index.ts`).

### Changed — BREAKING: `checkboxMode` defaults to `cascade` (2026-12-06, = svelte-treeview)

- `checkboxMode` defaults to `cascade` (was `independent`), matching web-multiselect; set `checkbox-mode="independent"` to keep per-node checks.
- e2e `lifecycle.spec.ts` ("checkbox-mode defaults to cascade").

### Changed — BREAKING: hidden checkboxes no longer turn the selection into the checked set (2026-12-06, = svelte-treeview)

- With checkboxes hidden, the checked set no longer copies the selection: row clicks change only `selectedPaths` (`selection-change`), `checkedPaths` / `checked-change` change only through checks (`checkNode(s)`, `checkedPaths`, data), with the same cascade rules as with visible checkboxes. A tree without checkboxes that read `checkedPaths` / listened to `checked-change` reads `selectedPaths` / `selection-change`. e2e `events.spec.ts` ("checkboxes hidden: selected and checked stay independent").

### Changed — one focus color for every focus mark (2026-12-01, = svelte-treeview)

- New `--wtv-focus-color`: the contract's `--base-focused-outline-color` (base-css-variables 2.3.0), else web-multiselect's 3:1 formula on the accent. The row ring (`--wtv-focused-outline`), the checkbox ring (`--wtv-checkbox-focus-ring-color`, was a 25 % accent tint) and the ⓘ button (new `:focus-visible` ring; it had the browser default) draw with it. The `--base-outline-width` fallback is the contract's 2px (was 1px).

### Fixed — the PERF logger and an engine container's `data-theme` (2026-12-01, final audit)

- `TREEVIEW:PERF` was forced to `silent` when the module loaded, overriding a level persisted in localStorage and the page-wide `window.components.logging` switch. It now starts at its category's default like every other logger; `enablePerfLogging()` / `disablePerfLogging()` are unchanged.
- Destroying a programmatic `TreeViewEngine` removed `data-theme` from YOUR container (the tree never sets it there).

### Internal (2026-12-01, final audit)

- Core options instead of own wrappers: the drop pads' / touch ghost's layer takes `customStylesOptions` (custom CSS now also follows a page write while a layer is open), the pointer drag reads `ctx.pressEvent` and a per-press `threshold(event)` (no stashed press), `ENGINE_DEFAULTS` = core `getInputDefaults`. The state inputs (`expandedPaths` / `selectedPaths` / `checkedPaths`) mean "never set" with `null` instead of a shared frozen `[]` sentinel — read before the build and before any assignment, they return `null`.
- Core helpers instead of own copies: `readScrollBehavior` (programmatic scroll behaviour), `createId` (the auto tree id, now `wtv-…`), `isDeepInside` (blur on disable), the element's `this.log` for the engine (no getter wrapper), the instance RENDER logger in the render coordinator (`createRenderCoordinator(n, { log })`). Dropped: the registerComponent cast, a native-contextmenu swallow core's menu already does, two dead `10000` z-index fallbacks.

### Changed — shortcuts use the platform's modifier: Ctrl, or ⌘ / Option on macOS (2026-12-01, = svelte-treeview)

- Copy / cut / paste and select-all are core `Mod` shortcuts: `Mod+C` / `Mod+X` / `Mod+V` / `Mod+A` = ⌘ on Apple platforms, Ctrl elsewhere. Before, Ctrl **and** Meta worked everywhere — Ctrl+C copied on a Mac and Win+C was claimed on Windows. The CUA aliases (Ctrl+Insert, Shift+Insert, Shift+Delete) stay.
- Delete also answers to `Mod+Backspace` (⌘⌫, like Finder): a Mac keyboard's "delete" key sends Backspace, so the tree's Delete needed Fn.
- A copy-drag (`allow-copy`) reads Option on Apple platforms (Finder's copy modifier; Ctrl+press there is the secondary click), Ctrl elsewhere.

### Internal (2026-12-01)

- core ^1.0.0-rc29

### Fixed — resetting a callback with `undefined` kept the old one (2026-12-01)

- `el.sortCallback = undefined` (reset to the default) left the custom sort in place — only `null` cleared it. The element forwarded an unset callback to the engine as `undefined`, which `setOptions` reads as "unchanged". Every callback the element forwards now goes as `null` when unset, and the tree's rebuild check treats `null` and unset as the same, so re-sending "no callback" doesn't rebuild the tree. e2e `sorting.spec.ts` ("resetting it (undefined or null)").

### Added — drops from outside the tree: `enable-external-drop` + `external-drop` (2026-11-30, = svelte-treeview)

- The tree's drag is a pointer drag, which never leaves its page — and nothing from outside could be dropped on a tree. `enable-external-drop` (`isExternalDropEnabled`, default off) accepts native browser drops: files from the desktop, text, a link or HTML from another page or app. The `external-drop` event (twin `onExternalDrop`) carries `{ target, position, external: { types, files, data }, event }` (`target` null = the tree root; `data` = every non-file type's string) — the library inserts nothing. The drop lands on the node under the pointer (its allowed positions apply, floating pads too), else the tree root; the usual glow / pads / empty-zone visuals show while dragging over. The `getIsExternalDropAllowedCallback(ctx)` property can refuse by target or type (only `ctx.types` is known before the drop). Off with `drag-drop-mode="none"`, disabled or read-only. New types `ExternalDropData`, `ExternalDragOverContext`, `ExternalDropContext`, `ExternalDropEventDetail`. e2e `external-drop.spec.ts` + `test/external-drop.html`.

### Changed — core `^1.0.0-rc28` (was rc25) (2026-11-30)

- `el.setAttributes(props)` → **`el.setProperties(props)`** (core rc26; same batch, same return value).
- The `highlight-on-page-drag` state is **`drop-active`** (core rc26, = web-dropzone): the `drop-active` attribute + `:state(drop-active)` (was `armed`), `el.isArmed` → **`el.isDropActive`**, tokens `--wtv-drop-placeholder-bg-armed` / `-border-color-armed` → **`--wtv-drop-placeholder-bg-drop-active`** / **`-border-color-drop-active`**. svelte-treeview renamed its mirror the same way.
- Re-exports: `getMenuChildren` → **`loadMenuChildren`**, type `RenderLoaderCallback` → **`RenderLoadingCallback`**.
- The loader hook's ctx (`renderLoadingCallback`, instance or page-wide) carries `labels`, `isReadonly` and `isDisabled`, like the other render callbacks.
- From core, no code change here: a hovered node tooltip hides when a scroll moves its row; the phone context-menu sheet is modal; a label key with no text anywhere shows the key instead of nothing.
- Internal: the core renames adopted — `KeyChord.is*Pressed` (key-bindings.ts), `createSelection` mode `'multiple'` + `onSelectionChange`, `animateOut` `afterExitCallback`, `createPointerDrag` `beforeStartCallback` / `onDragMove` / `onDragCancel`, `runAction` `dispatchAction`, `renderLoader` state options, `getEngineConfig()`, `layer.reconcileTheme()`, `createMenuPresentationInputs()` / `getMenuPresentationOptions()`, `setDropActiveState()`. Manifests regenerated (they now also list `controller`, `on()` and `isLoggingEnabled`).

### Changed — the package ships only this version's release notes (2026-11-30, rulebook C-RN-8)

- `package.json` `files` lists `release-notes/2.0.0-rc07.md` instead of the whole `release-notes` folder. `/publish` step 2 now says to point that entry at the version being published (`.claude/commands/publish.md`, copied from the canonical publish-command spec — rulebook C-PC-12).

### Fixed — a cross-tree drop's `source.parent` / `source.siblings` came from the wrong tree (2026-11-30, both libraries)

- For a node dragged in from another tree, `node-drop`'s `source.parent` and `source.siblings` were looked up by path in the **target** tree — `null` / `[]`, or the target's own nodes when it has the same paths. They are now built by the tree that owns the node (through the tree registry), like `dragged[]` already was. svelte-treeview's `ctx.dragged[]` had the same problem and is fixed the same way. Guarded by e2e `drag-cross-tree.spec.ts` (A-File and B-File share path 1.1).
- How event refs behave is now documented (usage.md → "Event refs are live"): they are the tree's own nodes, not copies — read them during the callback, change data through `updateNode()` / `moveNode()` / `removeNode()`, and keep the `path` (or your id) rather than the node.
- examples-drag-drop.html DD08: the pantry demo no longer says a cross-tree ref has `node = null`; it reads the basket node from the ref.

### Docs — `allow-copy` describes what it does (2026-11-30)

- The attribute was described as "Allow the copy clipboard operation", but it only turns on Ctrl+drag copying; the clipboard copy (Ctrl+C, the `copy` menu action) never depended on it. The description now says so (inputs.ts → custom-elements.json, web-types.json, vscode.html-custom-data.json).

### Removed — unused drag-over / drop-validity classes (2026-11-30, both libraries)

- `.wtv__node-content--drag-over`, `--drop-valid` and `--drop-invalid` were styled but never applied by the tree, so they did nothing. Removed with the variables only they read: `--wtv-drag-over-border`, `--wtv-drag-over-glow-bg`, `--wtv-drop-valid-border-color`, `--wtv-drop-invalid-bg`, `--wtv-drop-invalid-border-color`. The drop-target look is `dragOverNodeClass` (`--dragover-highlight` / `--dragover-glow`) and the glow / floating drop zones; `--wtv-drop-valid-bg` stays (`--wtv-drag-over-bg` falls back to it).

### Fixed — a moved row showed its old order value (2026-11-29, both libraries)

- A before / after move or drop with `order-member` writes a new order value into the node's data, but the row was not re-rendered, so a `renderNodeCallback` that shows the value kept the old number until something else touched the row. The node's revision is now bumped with the write. e2e `mutation-api.spec.ts`.

### Changed — a before / after placement without `orderMember` lands where it sorts (2026-11-28, both libraries)

- In a tree that auto-sorts (the default) and has no `orderMember`, a before / after drop, paste or `insertNode` / `insertBranch` used to keep the exact spot — until the next re-sort of that parent quietly undid it. It now lands where it sorts, like svelte-treeview's moves and pastes already did. To keep a position of your own: `order-member` (the tree writes an order value between the neighbours, which you can save) or `enable-sorting="false"` (no auto-sort; with `order-member` the values are still written). The default stays sorting on.

### Fixed — a duplicate path keeps the first row (2026-11-28, = svelte-treeview)

- Of two rows with the same path, `insertArray` (the `nodes` property) and `addBranch` now keep the **first in input order** and report the later ones in `failed` (`Duplicate path: …`). Before, the rows were sorted first — siblings by label — so the survivor was whichever label sorted first (the data fixture had to name its duplicate "X Duplicate Path" to sort last). e2e `data.spec.ts`, `branch-operations.spec.ts`.

### Documented — `getDisplayValueCallback` runs after the member (2026-11-28)

- Its description (inputs, `custom-elements.json`, `web-types.json`, docs/usage.md) said it overrides `displayValueMember`; the member wins when set and present on the node, the callback covers the rest, then `labels.noDisplayValue`. No behavior change; same order as svelte-treeview. `examples-data.html` DS02 spells it out.

### Added — `navigation-preset`: the WAI-ARIA arrow keys (2026-11-27, = svelte-treeview)

- New attribute / property `navigation-preset` / `navigationPreset`: `'classic' | 'wai-aria'`. `'classic'` (default) is the behavior so far: → opens a node and moves into it, ← goes to the parent without collapsing. `'wai-aria'` is the WAI-ARIA tree pattern screen-reader users expect: → on a closed node opens it and keeps focus, on an open node moves to its first child; ← on an open node collapses it and keeps focus, on a closed node or a leaf moves to the parent; `*` expands every sibling. Enter, Backspace, Space, Home / End and PageUp / PageDown are the same in both; in a `dir="rtl"` tree ← / → swap as before. Three new navigation methods carry it — `expandOrFocusFirstChild`, `collapseOrFocusParent`, `expandSiblings` — on the element, `el.controller` and `navigationOverrides`; type `NavigationPreset`. docs/accessibility.md; guarded by e2e/keyboard-nav.spec.ts (`?preset=wai-aria`).
- New attribute / property `key-bindings` / `keyBindings` rebinds keys on top of the preset: a key chord in the context-menu shortcut syntax (`'Plus'`, `'Shift+End'`, `'*'`) → the NAME of a navigation action, or `null` (the tree ignores the key). The names are a closed set (`NAVIGATION_ACTIONS`); anything else is warned about and ignored, so a binding never runs code of its own — what an action does stays `navigationOverrides`' job. Merged per chord over the preset; the built-in maps are exported frozen (`CLASSIC_KEY_BINDINGS`, `WAI_ARIA_KEY_BINDINGS`, `KEY_BINDING_PRESETS`) to spread into your own preset. A binding can also claim Ctrl+A, Space or Escape. Types `NavigationAction`, `TreeKeyBindings`. Guarded by e2e/keyboard-nav.spec.ts ("keyBindings").
- The navigation keys now match their modifiers exactly: Ctrl+ArrowDown, Alt+Home, Shift+ArrowRight … no longer move focus as if the modifier weren't held (bind them in `key-bindings` if you want them).

### Documented — `click-behavior` modes (2026-11-27)

- `'expand'`: a plain click on a folder only expands / collapses (selection + focus stay), a leaf is selected + focused, Ctrl / Shift select on any row. That was already this library's behavior; svelte-treeview now does the same (it ignored every non-expanding click). docs/usage.md; e2e/interaction.spec.ts.

### Changed — node labels are regular weight; `--wtv-node-label-font-weight` (2026-11-27, = svelte-treeview)

- The built-in label (`.wtv__node-label`) was drawn at medium weight (500, `--wtv-font-weight-medium`) and looked heavier than the same tree in svelte-treeview — and the `selected-bold` highlight (700) stood out less. It's now `--wtv-node-label-font-weight`, default `--wtv-font-weight-normal` → `--base-font-weight-normal` (400). Set `--wtv-node-label-font-weight: 500` (or `var(--wtv-font-weight-medium)`) for the old look. Guarded by e2e/basic.spec.ts.

### Documented — the library places a cross-tree copy drop; check `dropped` (2026-11-27)

- A cross-tree COPY drop (Ctrl+drag, or `beforeDropCallback` returning `{ operation: 'copy' }`) is inserted by the library (`shouldAutoHandleCopy`, default `true`), and the `node-drop` detail's `dropped` holds the new copies. An app that still inserts the dragged nodes itself on `node-drop` gets two copies per drop. Insert only when `dropped` is `null`, or set `shouldAutoHandleCopy = false` to keep placing them yourself. A cross-tree MOVE is unchanged: `dropped` is `null` and the app places the nodes. docs/usage.md `node-drop`.

### Changed — the event order of a click (2026-11-27, = svelte-treeview)

- A node click now fires, synchronously and in this order: `node-click` → `selection-change` (+ `checked-change` without checkboxes) → `focus-change` → with `click-behavior="expand-and-focus"`, `node-expand` / `node-collapse` + `expanded-change`. Before, `selection-change` came before `node-click`, `focus-change` arrived on a microtask after the click, and the expand events came first of all. The state (focus, selection) is applied before any of them, so every handler reads the new values — like a native click → change. Guarded by e2e/events.spec.ts.

### Documented — `--wtv-toggle-icon-width: 0` hides the chevrons (2026-11-27)

- A zero toggle column is a supported look (navigation-style trees): the chevrons disappear, labels stay aligned, a row click and Enter still toggle (with `click-behavior="select"` only a double-click or the keyboard expands). docs/theming.md, examples BU01; guarded by e2e/basic.spec.ts. Same in svelte-treeview.

### Changed — faster built-in sibling sort (2026-11-26)

- The built-in sibling rule (`orderMember`, then the display value) reads each node's order / display value once per sort instead of in every comparison. svelte-treeview now also calls `sortCallback` once per parent on the initial load (as this library always did) and shares the same code.

### Fixed — Enter / Space on the ⓘ full-label button (2026-11-25)

- The tree's keydown took Enter / Space on a focused ⓘ (or a button / link a `renderNodeCallback` draws) as its own expand / select and swallowed it, so keyboard users couldn't open the full label. They go to the control now. Same fix in svelte-treeview. (e2e/parity.spec.ts.)

### Fixed — `moveNode` gave two batched moves the same path (2026-11-25)

- When both the segment and the id collided under the new parent, the `<segment>_<timestamp>` fallback wasn't re-checked, so two moves in the same millisecond got the same path (two nodes answering to one path). It now counts up until free. (svelte-treeview REVIEW "plausible" list; e2e/regressions.spec.ts.)

### Changed — `getCheckedNodes()` is the folded set; new `allCheckedPaths` / `getAllCheckedNodes()` (2026-11-24)

- **One name per meaning for the checked set (REVIEW-2026-11-19 D-NC-14).** `checkedPaths` / `getCheckedNodes()` are the checked set as the tree reports it — folded by `cascadeCheckPolicy` — on every surface; the new read-only `allCheckedPaths` / `getAllCheckedNodes()` list every node that shows a tick (folders and their children), never folded. Before, `checkedPaths` was folded but `getCheckedNodes()` returned every ticked node. The element and the controller gain `allCheckedPaths` (read-only) and `getAllCheckedNodes()`. Engine: `checkedPaths` getter = folded, `allCheckedPaths` = unfolded (`_allCheckedPaths`; the `emittedPaths` getter is gone); the render snapshot field is `allCheckedPaths` (was `checkedPaths` — custom renderers read it to draw ticks). Same in svelte-treeview.

### Changed — BREAKING (renames, no aliases): internal verbs per rulebook D-NC-30 (2026-11-26)

- `TreeViewState.syncVirtualScrollTop(scrollTop)` → `reconcileVirtualScrollTop(scrollTop)` (the renderer's silent scroll-position write; only a custom renderer calls it).
- `EventEmitter.emit(event, data)` → `dispatch(event, data)` (also on `TreeViewState`, which extends it; D-NC-30: no `emit*` method names — the element's core `emit()` is unchanged). Subscribing with `on()` is unchanged; only code that fires events on a state / emitter itself needs the new name.
- The rest of the C-NC-16 pass renamed private methods only.

### Changed — one context type per event; `VisualState` values (2026-11-24)

- `VisualState` values are `'checked'` / `'unchecked'` / `'indeterminate'` (were `'true'` / `'false'`, which read like the node's `isChecked` boolean in a log). It is the checkbox look the tree computes — data still feeds `isChecked` through `isCheckedMember`, so a `true` / `false` / `null` column is unaffected; only code comparing `node.visualState` to the raw strings `'true'` / `'false'` needs `VisualState.checked` / `.unchecked`. Same in svelte-treeview.
- One context type per event, no shared names: `onCheckedChange` takes `CheckedChangeContext` (was `SelectionChangeContext`, which stays for `onSelectionChange`), `beforeCutCallback` takes `BeforeCutContext` (was `BeforeCopyContext`, which now says `operation: 'copy'`), `onNodeCopy` / `onNodeCut` / `onNodeDelete` (`node-copy` / `node-cut` / `node-delete`) take `NodeCopyContext` / `NodeCutContext` / `NodeDeleteContext` (`ClipboardEventContext` is gone; delete's ctx has no `operation`). Same fields as before — only the type names change. Public twins: `NodeCopyEventDetail` / `NodeCutEventDetail` / `NodeDeleteEventDetail` (were `NodeClipboardEventDetail`), `CheckedChangeEventDetail` (`checked-change`), `BeforeCutCallbackContext`. Same in svelte-treeview.

### Changed — `removeNode(path)`, `removeBranch(path, { shouldKeepParent })` (2026-11-24)

- `removeNode(path)` — its second parameter `includeDescendants` is gone: it never did anything (the node always left with its whole subtree). `removeBranch(path, options?)` takes `RemoveBranchOptions` `{ shouldKeepParent? }` instead of a bare boolean `keepParent` (no positional booleans — svelte-treeview REVIEW-2026-11-19 §2b). A boolean is not accepted (no deprecated aliases in a major): `removeBranch(path, true)` → `removeBranch(path, { shouldKeepParent: true })`. Same in svelte-treeview.

### Internal — handler names (2026-11-24)

- Private handlers are `_handle*` (`_handleBodyClick` / `_handleBodyKeydown` / `_handleBodyContextMenu`, `_handleVirtualScroll`, `_handleStateChange` / `_handleConfigChange`, `_handleTreeChange` / `_handleDataChange`, `_handleSelectionGesture`, `_handleCheckboxToggle`, `_handleNodeContextMenu`, `_handleNodeSelectClick`); `NodeCallbacks` members `handleNodeSelectClick` / `handleNodeContextMenu` / `handleCheckboxToggle`; `calculateDropPositionFromEvent` → `computeDropPositionFromEvent`. Same as svelte-treeview.

### Changed — public names follow the BlissFramework naming guideline (2026-11-23)

- Renamed, same as svelte-treeview: `applyChanges` → `processChanges` (+ `ApplyChangesResult` → `ProcessChangesResult`), `shouldHandleKeyboardShortcuts` / `handle-keyboard-shortcuts` → `isKeyboardShortcutsEnabled` / `enable-keyboard-shortcuts`, `shouldUseInternalSearchIndex` / `use-internal-search-index` → `isInternalSearchIndexEnabled` / `enable-internal-search-index`, `searchResultLimit` / `search-result-limit` → `maxSearchResultCount` / `max-search-result-count`, `rowAnimationLimit` / `row-animation-limit` → `maxAnimatedRowCount` / `max-animated-row-count`, events `tree-change` → `nodes-change` (`onNodesChange`) and `nodes-reorder` → `nodes-sort` (`onNodesSort`, `NodesSortContext` / `NodesSortEventDetail`), `SelectionModifiers.ctrl` / `.shift` → `isCtrlPressed` / `isShiftPressed`, state `isContextMenuVisible` → `isContextMenuOpen`, engine `runDeleteCommand` → `deleteNodes`.

### Added — `deleteNodes(paths?)` on the element and the controller (2026-11-23)

- The user's Delete command (as the Delete key / the `delete` menu action): `beforeDeleteCallback` may narrow or block it, `node-delete` fires with the pre-removal nodes; default = the selection, else the focused node. Was engine-only (`runDeleteCommand`); svelte-treeview has it on `<Tree>`.

### Internal — private names follow the BlissFramework verb registry (2026-11-23)

- Same renames as svelte-treeview: `_dispatchSelectionChange` / `_dispatchCheckedChange` (were `_emit*Change`), `dispatchDrop`, `_reconcileFilteredCheckState`, `_reconcileCheckedFromSelection`, `_computeEmittedCheckedPaths`, `_expandFromToggle`, `_animateExpand`, `_commitPendingCollapses`, `_checkBeforeExpand`, `_isRowAnimationEnabled`, `_getPathsWithDescendants`, `_validateDragManifest`, `_processDropGroups`, `_show*BlockedIndicator`, `_searchWithLimit`, `_getRealNode`, `_startRenderPass` / `_completeRenderPass`; the ltree's `_emitTreeChanged` folded into `refresh()`.

### Fixed — a copy placed between two adjacent order values no longer duplicates one (2026-11-23)

- With `orderMember`, `duplicateNode(…, siblingPath, position)` gave the copy `floor((prev + sibling) / 2)`: between siblings ordered 3 and 4 that is 3 again. It now places through the same `_placeRelative` rule as `moveNode` / `insertNode` (whole numbers while the gap allows, else a fraction — 3.5). Same fix in svelte-treeview's `moveNode`.

### Fixed — the search index falls back to `getSearchValueCallback` (2026-11-23)

- With a `searchValueMember` set, the indexer read only that field, so a row without it was never searchable even when a `getSearchValueCallback` was given. The indexer and `getNodeSearchValue` now share one resolver: the member when the row has it, else the callback. Same fix in svelte-treeview.

### Fixed — a non-collapsible node stays open on collapse (2026-11-23)
- `collapseAll()` under a node that `getIsCollapsibleCallback` / `isCollapsibleMember` keeps open animated that node's rows out, and then they snapped back. Now only the rows that really hide animate: below a non-collapsible node, the search goes on to its expanded children.
- `collapseNodes()` collapsed a non-collapsible node. The toggle and `collapseAll()` never did. Now it stays open: nothing animates and no `node-collapse` fires. Same in svelte-treeview (B11 there).

### Fixed — every option built into the LTree rebuilds it; a rebuild keeps the other options (2026-11-23)
- `isSelectableMember`, `isSorted`, `treePathSeparator`, `indexerBatchSize` and `indexerTimeout` changed after setup were ignored (a new `treePathSeparator` switched the separator without re-reading the paths); like every other member / mapping they now rebuild the LTree from the current data. The rebuild reads the merged options: one built from a partial `setOptions` (a single changed key) used to drop the options that were not in it — `orderMember`, `sortCallback`, `isCollapsibleMember`, `getIsCollapsibleCallback`, `getAllowedDropPositionsCallback`, the indexer settings and `expandLevel` (later data then loaded with nothing expanded).
- A new `isExpandedMember` / `getIsExpandedCallback` re-seeds the expansion from the data (like `expandLevel`), and a new `isCheckedMember` / `getIsCheckedCallback` the checks; any other rebuild keeps both by path, as before. Same rules as svelte-treeview (its REVIEW §3.1, B17). Guarded by `e2e/regressions.spec.ts` "options after setup".

### Changed — BREAKING: labels read the spot's context (`{ctx.*}`, `ctx.count`) (2026-11-23)
- Every dynamic label passes its context as `{ ctx }` (core `/locale` dotted paths, rulebook D-NC-24): templates read
  `{ctx.count}`, `{ctx.name}`, `{ctx.target}`, `{ctx.searchTerm}`; bare `{count}` / `{name}` / `{target}` are no longer
  filled (no aliases). A `translateCallback` gets the same object as `params.ctx` — `ctx.count` is the number the noun
  agrees with, for the app's plural forms (core never pluralizes). New exported plain-data contexts:
  `SearchResultsLabelContext` `{ count, searchTerm }` (`ariaLabels.searchResults` / `searchNoResults`),
  `DropLabelContext` `{ name, target, count }` (`movedInto` … `copiedAfter`), `DropItemsLabelContext` `{ count }`
  (`dropItems`), `DropDeniedLabelContext` `{ target }` (`dropDenied`).
- English defaults avoid a plural noun after a number: `ariaLabels.searchResults` "Results: {ctx.count}" (was
  "{count} results"), `ariaLabels.dropItems` "Items ({ctx.count})" (was "{count} items"). `ariaLabels.searchResultsOne`
  is removed (the app's i18n picks the singular from `ctx.count`).
- Render callbacks keep `ctx.labels` (core `createLabelsView`); its JSDoc shows `ctx.labels.text(key, { ctx })`.
  Guarded by `e2e/announce.spec.ts` "labels read the spot context"; `announce` / `locale-input` / `examples` specs
  assert the new English.
- Localization page: LO03 is now the generic i18next bridge (`{ ...params, count: params.ctx?.count }`, Slovak
  `ariaLabels.searchResults_one` / `_few` / `_other`; the page itself picks the forms with `Intl.PluralRules`), and the new
  LO07 announces a search in Czech plural forms ("1 výsledek / 3 výsledky / 5 výsledků") via the tree's own
  `translateCallback` — asserted in `e2e/examples.spec.ts`.

### Fixed — a 'before' / 'after' paste lands next to the target (2026-11-23)

- `pasteNodes(target, transform, 'before' | 'after')` appended every pasted root to the target's parent; now the first lands right before / after the target and the rest follow in source order — the placement `duplicateNodes` (copy-drop) always had. As with any placement, it applies with `orderMember` or `enable-sorting="false"`; otherwise the sort decides. Guarded by `e2e/regressions.spec.ts` "B12" (fails on the old code). Same as svelte-treeview.

### Changed — one transform context for paste and copy-drop (2026-11-23)

- Paste and `duplicateNodes` now run the same insert, so the input transform sees the same context from both: a ROOT gets `target` = the anchor + the requested `position`; a DESCENDANT gets `target` = its new parent + `position: 'child'` (a copy-drop used to hand descendants the drop anchor). `source` is always `nodeRef`'s: a top-level copy-drop source now has `siblings` = the top-level nodes (was `[]`).
- `PasteResult.skipped` counts the nodes refused (transform `null`, add failed, the self-paste guard), not the descendants that go with them.
- `duplicateNode`'s transform context gains `targetParentPath` (where that node lands).

### Internal — clipboard on the shared subtree insert (2026-11-23)

- `pasteNodes` rebuilds each clipboard entry as a detached node tree (`_snapshotTree`) and runs `_duplicateSubtrees` — the insert behind `duplicateNodes` — instead of its own add-node loop; `copyNodes` / `cutNodes` are one `_captureToClipboard(operation)`; `_leafAwareTarget`, `_nodeRefIn`, `_anchorRef` exist once. Same as svelte-treeview (REVIEW-2026-11-19 §3.4).

### Fixed — state follows a removal or move (2026-11-23)

- Removing nodes (`removeNode`, `removeBranch`, `replaceBranch`, `applyChanges`, the source of a cut-paste — same tree or another one) now drops them from the selection, the checked set and the cut set, and unfocuses a removed focused node; `selectedPaths` / `checkedPaths` / `focusedNode` used to keep reporting deleted nodes. In cascade mode the parents re-derive after any change to the tree: removing a checked child clears the parent's [-], removing the last unchecked one checks the parent, and `moveNode` updates both the old and the new parent. `selection-change` / `checked-change` / `focus-change` fire for what changed. Guarded by `e2e/regressions.spec.ts` "B2" (svelte-treeview REVIEW-2026-11-19 B2).

### Internal — one set of path + walk helpers (2026-11-23)

- `helpers/ltree-helpers.ts` gains `getAncestorPaths`, `getPathChain`, `isSelfOrDescendant`, `getTopLevelPaths`, `forEachDescendant`, `getDescendantPaths` and `bumpRev`; `TreeViewState` and the ltree use them instead of their own copies (ancestor loops, `startsWith(path + sep)` tests, `_topLevelOf` / `_getTopLevelSelectedPaths`, `_getDescendantPaths`, `_rev` bumps). No behaviour change. Same as svelte-treeview.

### Internal — one bracket around every tree mutation (2026-11-23)

- Every `TreeViewState` method that changes the tree (move / add / remove / insert / branch / paste / duplicate / sort / `applyChanges`) runs inside `_mutate(run)`: it announces the change (`tree-change`) and, after the outermost one, reconciles the path-keyed state (`_reconcileAfterMutation`). The mutations no longer set `_skipInsertArray` (a `TreeViewState.data` assigned right after one was ignored until the next microtask; the element was not affected — it batches `nodes`). Same as svelte-treeview.

### Fixed — a tree renamed after setup is found by a drag from another tree (2026-11-22)
- `el.treeId = …` (or `setOptions({ treeId })`) after construction left the tree in the cross-tree registry under
  its generated id, and its nodes kept the old `treeId`. With the pointer drag (which finds the target tree by its
  container's `data-tree-id` through that registry) a drop onto such a tree was handled by the SOURCE tree — DD01
  logged "Cannot drop at root level in source tree" — and hovering it lit up the source tree's row at the same
  path. A rename now re-registers the tree, re-stamps every node (`Ltree.setTreeId`) and re-renders the
  container's `data-tree-id`. Guarded by `e2e/drag-cross-tree.spec.ts` "trees renamed after setup" (`?late-ids`).

### Changed — drag and drop is ONE pointer drag for mouse, pen and touch (2026-11-22)
- Mouse and pen drags were native HTML5 drag-and-drop; only touch ran on core `createPointerDrag` (since
  2026-11-18). Now every pointer type does: a mouse / pen press on a draggable row's content starts after a 5px
  move, touch after the long press (`touch-drag-delay`). The renderer wires core `createPointerDrag` once
  (`_attachPointerDrag`); the state's `pointerDragStart` / `pointerDragMove` / `pointerDragDrop` /
  `pointerDragCancel` own the tree side — `beforeDragStartCallback`, the multi-drag set and its manifest,
  `node-drag-start` / `node-drag-over`, the glow / floating-pad visuals, Ctrl copy, the tree drop zone, the
  empty-tree zone, `node-drop-reject`, the selection sync and its restore on Escape / a drop that lands nowhere.
  Same model as svelte-treeview.
- Cross-tree drops no longer travel in a `dataTransfer`: the pointer's target tree is found by its container's
  new `data-tree-id` through the tree registry, and the dragged set + placement manifest through the shared drag
  set (kept until the drop settles, so an async `beforeDropCallback` can't lose it).
- Touch gains everything the touch path lacked: before / after / child positions (it always dropped as child),
  the glow / floating pads, multi-drag, `beforeDragStartCallback`, `node-drag-start` / `node-drag-over`, Ctrl
  copy and cross-tree. The touch-only `wtv__node-content--dragover-highlight` default is gone (touch shows the
  glow like a mouse); a set `drag-over-node-class` is applied to the hovered row for every pointer type.
- `highlight-on-page-drag` arms from the shared drag set (a node drag in any tree on the page) instead of core
  `watchPageDrag`, which only sees HTML5 drags.
- Removed with the HTML5 path: the state's `startDrag` / `dragOver` / `dragLeave` / `drop` / `dropAt` /
  `clearRefusedDropHover` / `announceRefusedDrop` / `handleTreeZoneDragOver` / `handleTreeZoneDrop` /
  `handleEmptyTreeDrag*` / `handleTreeDragEnter` / `_onNodeDragEnd` and the `touchDrag*` methods (renamed
  `pointerDrag*`, `isTouchDragDenied` → `isPointerDragDenied`); `NodeCallbacks` loses its five drag members; the
  `draggable` attribute on rows; the document `dragend` listener. The drag contexts' `event` is a `PointerEvent`
  (was `DragEvent`). `cancelDrag()` stays.
- Tests: the synthesized drags in `test/drag-visuals.html` / `test/drag-cross-tree.html` dispatch pointer
  events; `drag-esc-cancel` is a real mouse drag + Escape; the Windows-WebKit "no HTML5 drop" skips are gone —
  the drag specs run on Chromium, Firefox and WebKit.

### Fixed — checkbox cascade follows paths `beforeCheckboxToggleCallback` adds (2026-11-22)
- A path the callback ADDS to a toggle now re-derives its own parents too (they kept their old checked / [-]
  state — only the clicked node's ancestors were walked). A check / uncheck also assigns the canonical checked
  set once instead of once per ancestor walk. The click and `checkNode(s)` / `uncheckNode(s)` share one
  cascade core (`_setChecked`). Same fix in svelte-treeview 5.0.0-rc18.

### Changed — `TreeViewState`'s `beforeCheckboxToggleCallback` takes a context object (2026-11-22)
- The headless state's option was the last positional callback: `(node, isChecked, affectedPaths)` →
  `({ node, isChecked, affectedPaths })`, the shape the element and `TreeViewEngine` already passed. No alias.

### Removed — `isFlatRenderingEnabled` / `enable-flat-rendering` (2026-11-22)
- Flat rows are the only rendering mode, so the input had nothing to switch: `false` only dropped the row
  indent and the progressive batching. Rows are always indented by `flat-indent-size`; batching is
  `enable-progressive-render`'s alone. svelte-treeview removed it in 5.0.0-rc16. No alias.

### Changed — `copyNodeWithDescendants` → `duplicateNode` (2026-11-22)
- One verb for "make a copy in the tree without the clipboard": `duplicateNode` (one subtree) next to
  `duplicateNodes` (a batch). `copy*` stays the clipboard's (`copyNodes` / `cutNodes` / `pasteNodes`). Same
  arguments and result; on the element, `el.controller` (it was missing from the facade), `TreeViewEngine` and `LTree`. Same in svelte-treeview
  (5.0.0-rc18); `duplicate` is now in the Keenmate verb glossary (D-NC-13). No alias.

### Changed — keyboard-navigation methods renamed: `nav*` → `focus*` / `extendSelection*` (2026-11-22)
- The 19 keyboard-navigation methods (on the element, `el.controller`, `TreeViewEngine`, the `TreeNavigation`
  interface and so the `navigationOverrides` keys) say what they do instead of the `nav` abbreviation (Keenmate
  naming guideline: moving the cursor is `focus`; Shift+key grows a range, so `extendSelection`). Same in
  svelte-treeview (5.0.0-rc18); no aliases. Behaviour unchanged.

| Key | Was | Now |
|---|---|---|
| (API) | `navTo(path)` | `focusAndSelectNode(path)` — focus + replace the selection + scroll into view (NOT `focusNode`, which only moves the focus) |
| (API) | `navNext` / `navPrev` | `focusNext` / `focusPrevious` |
| ↓ / ↑ | `navNextSibling` / `navPrevSibling` | `focusNextAtLevel` / `focusPreviousAtLevel` — the next visible row at the same depth, which can be a cousin in another branch |
| → | `navInto` | `focusFirstChild` (expands first if collapsed) |
| ← | `navOut` | `focusParent` |
| Backspace | `navBackOut` | `collapseParent` (collapses the parent, then focuses it) |
| Enter | `navToggle` | `toggleFocusedNodeExpanded` |
| Home / End | `navFirst` / `navLast` | `focusFirst` / `focusLast` |
| PageDown / PageUp | `navPageDown` / `navPageUp` | `focusNextPage` / `focusPreviousPage` |
| Shift+↓ / ↑ | `navSelectNext` / `navSelectPrev` | `extendSelectionNext` / `extendSelectionPrevious` |
| Shift+Home / End | `navSelectFirst` / `navSelectLast` | `extendSelectionToFirst` / `extendSelectionToLast` |
| Shift+PageDown / PageUp | `navSelectPageDown` / `navSelectPageUp` | `extendSelectionNextPage` / `extendSelectionPreviousPage` |

### Internal — base-variables sweep (C-BV-3 / C-BV-6) (2026-11-22)
- `component-variables.manifest.json` marks the 26 unset-by-design knobs `"input": true` (the 25
  `--wtv-context-menu-*` pass-throughs to core `--_km-menu-*`, `--wtv-font-family`) and the 6 `--base-*` read
  only by core's menu CSS (`--base-dropdown-bg` / `-border` / `-box-shadow`, `--base-line-height-normal`,
  `--base-overlay-bg`, `--base-touch-target-min`) `"readBy": "@keenmate/web-components-core"`; the obsolete
  C-BV-3 / C-BV-6 VALIDATION-NOTES entry is dropped.
- The RTL sign `--wtv-dir-sign` is internal (set by `.wtv__container:dir(rtl)`, never a theme knob) and is now
  the private `--_wtv-dir-sign`. No visual change.

### Added — render callbacks get `labels` / `isReadonly` / `isDisabled` and re-run when they change (2026-11-22)
- The ctx of `renderNodeCallback` and of the region callbacks (`renderHeaderCallback`, `renderFooterCallback`,
  `renderEmptyStateCallback`, `renderEmptyZoneCallback` — `ContainerRenderContext`) carries `labels` (core
  `createLabelsView`: `ctx.labels.text(key, params)` / `ctx.labels.html(key, params)`, the whole chain incl. both
  `translateCallback`s), `isReadonly` and `isDisabled` (the effective state, incl. a disabled `<fieldset>`).
- Rule: a render callback re-runs when something IT RECEIVES changes. A change of `labels`, `locale`,
  `translateCallback`, the page-wide `window.components.locale`, `isReadonly` or the effective disabled state re-runs
  the rendered `renderNodeCallback` rows and the region callbacks IN PLACE — same row / region elements; expansion,
  selection, checks and scroll kept (off-screen rows render fresh later). Any other input change re-runs none of them
  (602d239). A callback that returns a NEW element on each run (e.g. a fresh `<input>`) gets it replaced by such a
  re-run, so focus inside it moves; an unrelated input change keeps it focused.
- `RendererConfig.renderContextVersion` (custom `TreeViewRenderer`s): bumped by `TreeViewEngine` when one of those
  values changed — re-run the render callbacks then; unchanged = nothing they receive changed.

### Fixed — engine setOptions(partial) keeps the renderer settings it doesn't name (2026-11-22)
- A standalone `TreeViewEngine.setOptions(partial)` (e.g. `{ isReadonly: true }`) reset every renderer setting the
  partial didn't carry — `renderNodeCallback`, the header / footer / empty regions, the context menu renderers — to
  undefined. It now merges (rulebook C-CA-39): the renderer gets only the keys in the partial, mapped from the merged
  options; `null` still clears where documented. A `locale` / `translateCallback` change re-applies the label texts.
  `<web-treeview>` was unaffected (it sends its full config).
- A fresh-but-equal `tooltipDelay` object no longer counts as a node-config change (compared by value), so it doesn't
  rebuild the rows.

### Changed — node tooltips fade through core (2026-11-22)
- `.wtv__tooltip` drops its own opacity / visibility fade: core `createTooltip` fades it in AND out (`km-tooltip--hiding`,
  `--base-duration-fast`, follows `motion`) and sets `data-placement` (the resolved side) on it. `.wtv__tooltip--visible`
  is still the shown-state class (no rule of its own).

### Added — icons repaint when the page-wide icon hook changes (2026-11-22)
- Assigning `window.components.renderIconCallback` after the tree rendered repaints the node icons in place (core
  `iconsChanged()`, rulebook C-CA-40) — expansion, selection, checks, focus and scroll are kept.
- `TreeViewEngine.refreshIcons()`: re-sends `renderNodeIcon` to the renderer (`updateConfig`); the built-in renderer
  redraws the icons in place, a custom `TreeViewRenderer` repaints its icons there. `<web-treeview>` calls it from
  `iconsChanged()`; a standalone engine calls it itself.
- The repaint also re-runs `renderNodeCallback` on the rendered rows (its per-node cache is invalidated), so a custom
  node that draws icons through core `renderIcon` repaints too. Replacing the tree's own `renderIconCallback` takes the
  same in-place path (it used to rebuild every row) and re-sends `renderNodeIcon` to the renderer as well.
- Fixed: every input change rebuilt all rows (the engine re-emitted its node config on each config batch); it now
  re-renders the rows only when that node config actually changed, so focus and transient row state survive. With a
  `renderNodeCallback` the renderer also rebuilt every row (and redrew the header / footer) on each batch — `<web-treeview>`
  re-sends its full config; it now rebuilds the rows only when `renderNodeCallback` itself is replaced, and redraws the
  header / footer only when their callback is, so an unrelated input change keeps the row elements and focus.

### Docs — tooltip sizing demo (2026-11-21)

- `examples-tooltips.html` (tooltip sizing section): a `0` (or less) in the width / min-width / max-width fields counts as empty, like svelte-treeview's TT03. It used to set `--wtv-tooltip-width: 0px`, and a fixed width plus a `--wtv-tooltip-min-width` pins the box at the min-width, so the tooltip looked like the min-width didn't let it grow. The library was right: `--wtv-tooltip-width` must stay `auto` for the box to grow between min and max. The page remembers its control values, so a stray `0` used to stick.

### Internal — `custom-elements.json` carries only the public API (2026-11-21)
- Core's `blissAnalyzerConfig` (requires `@keenmate/web-components-core` ^1.0.0-rc25) keeps the manifest to the
  public API: it drops private / protected / `#…` / `_…` members (core hooks, `static inputs` / `events`, drag
  internals) and modules / declarations `src/index.ts` doesn't re-export (`src/inputs.ts`, helpers, `Indexer`, stray
  function-local declarations): 19 099 → 12 046 lines, the element's attributes / events / CSS properties unchanged.
  `custom-elements-manifest.config.mjs` has no local plugin for it.

### Changed — BREAKING: `TreeViewEngine` takes settings one way (2026-11-21)
- `TreeViewEngine.update(partial)` → `setOptions(partial)` (rulebook C-CA-39, the same shape as every Keenmate
  engine: `new TreeViewEngine(container, options)` → `setOptions(partial)` → `getOptions()`). Same behaviour —
  merges into the current options, `undefined` = back to the default. No alias.
- New `getOptions()`: the merged options (constructor + every `setOptions()`, missing keys = the element's
  defaults), a frozen copy.
- A partial `setOptions({ … })` keeps the tree: it maps the merged options. (The old `update(partial)` mapped the
  partial alone, so absent keys went in as `data: []` / `idMember: 'id'` / `pathMember: 'path'` and a standalone
  engine lost its tree; the element always sent its full config, so `<web-treeview>` was not affected.)
- BREAKING: the engine's settings type is `TreeViewEngineOptions<T>` (rulebook C-CA-39) — the constructor's
  `options`, `setOptions(partial: Partial<TreeViewEngineOptions<T>>)` and `getOptions(): Readonly<TreeViewEngineOptions<T>>`
  (was `Partial<TreeViewConfig<T>>`). It is the `TreeViewConfig` keys, every one optional — no alias. The element's
  config type keeps its name `TreeViewConfig`.
- `<web-treeview>` is unchanged (its `update()` is core's protected hook; it now calls `setOptions()`).

### Docs — example-page snippets marked as reference snippets (2026-11-21)
- The code blocks on the basic, context-menu, custom-layout, data, icons, localization, responsive and search pages
  are simplified excerpts of the page scripts (toggle-driven demos), so they carry `data-kmwc-snippet` (devkit:
  a reference snippet on purpose). Clears doctor's `[pages]` hand-copied-snippet warnings.

### Fixed — `TreeViewMethods` type lists only real methods (2026-11-21)
- The exported `TreeViewMethods` type still listed `update(props)`, which the element no longer has (batch writes are
  core's `el.setAttributes(props)`). Type only — no runtime change.

### Changed — BREAKING: the headless `TreeViewState` takes settings one way (2026-11-21)
- BREAKING (rulebook C-CA-39, like the engines): `TreeViewState.updateProps(partial)` → `setOptions(partial)`; new
  `getOptions(): Readonly<TreeViewStateOptions<T>>` (the merged options: the constructor's, missing keys = the
  element's defaults, + every `setOptions()` since — the live object, read-only). The settings type
  `TreeViewStateConfig` → `TreeViewStateOptions` (constructor, `setOptions`, `getOptions`). No aliases.
  `TreeViewStateSnapshot` / `TreeViewStateEvents` keep their names. `TreeViewEngine` / the element are unchanged.

### Added — `locale` input (2026-11-21)
- `locale` input (attribute + property, rulebook C-CA-38): BCP-47 locale for the numbers in labels — `{count}` in
  the `ariaLabels.searchResults` / `ariaLabels.dropItems` announcements, through core `formatNumber` — and the
  `locale` a `translateCallback` receives. Unset (default, or `auto`) = the page-wide `window.components.locale.locale`
  → the browser language. A change re-applies the texts live. Also a `TreeViewEngine` option with the same default
  (one source: the input table) — `setOptions({ locale })` re-formats. The tree formats nothing else. Localization page LO05.

### Docs — localization page (2026-11-21)
- `examples-localization.html` — the shared localization page (LO01–LO06: instance `labels`, page-wide dictionary,
  `translateCallback`, the `messages.loading` → `ariaLabels.loading` twin, `{count}` number formatting in the search
  announcement, `shouldEscapeLabels` — n/a, every tree label is text).

### Changed — the headless state is `TreeViewState` (2026-11-21)
- BREAKING: `TreeEngine` (the headless tree state every renderer mounts on) is renamed `TreeViewState` and is
  public; its types follow — no aliases:
  - `TreeEngine` → `TreeViewState` (`import { TreeViewState } from '@keenmate/web-treeview'`)
  - `TreeEngineConfig` → `TreeViewStateConfig`
  - `TreeEngineSnapshot` → `TreeViewStateSnapshot`
  - `TreeEngineEvents` → `TreeViewStateEvents`
  - `TreeViewRenderer.mount(container, controller: TreeEngine<T>, config)` →
    `mount(container, state: TreeViewState<T>, config)` (same object, renamed parameter)

  Before: `new TreeEngine({ data, idMember: 'id', pathMember: 'path' })` — after:
  `new TreeViewState({ data })`. The source file moved `src/controller/tree-engine.ts` →
  `src/controller/tree-view-state.ts`.
- BREAKING: `TreeViewEngine.getEngine()` → `getState()` (it returns the `TreeViewState`; no alias).
- `TreeViewState` gets the element's defaults (rulebook C-CA-37, one source: `ENGINE_DEFAULTS` from the input
  table, the same helper `TreeViewEngine` uses) for every config key it shares with the element: a bare
  `new TreeViewState({ data })` reads `id` / `path` / `displayValue` (before: no `idMember` / `pathMember` was a
  broken tree and a missing `displayValueMember` rendered "[N/A]"). `idMember` / `pathMember` are optional in
  `TreeViewStateConfig` now. Through `TreeViewEngine` / the element nothing changes (they already passed them).
- Docs: "Build your own UI" (`docs/usage.md`) shows the layers (`<web-treeview>` → `TreeViewEngine` →
  `TreeViewState` + renderer) and both levels — level 1 a custom renderer on `TreeViewEngine`, level 2 fully
  headless on `TreeViewState` (minimal example; CL06 the full-size one).

### Fixed — `TreeViewEngine` has the element's defaults (2026-11-20)
- A standalone `TreeViewEngine` now fills every option it isn't given (or given as `undefined`, also in
  `setOptions()`) with `<web-treeview>`'s default — one source: the input table moved to `src/inputs.ts`, and the
  engine reads `ENGINE_DEFAULTS` derived from it the same way the element seeds its config (rulebook C-CA-37).
  Before, a default that lived only in the element's input table was missing: an engine without
  `displayValueMember` rendered every row as "[N/A]". The element behaves exactly as before. The "Build your own
  UI" example no longer names `displayValueMember`; new e2e: an engine given only `nodes` renders like the element.

### Changed — the public engine is `TreeViewEngine` (2026-11-20)
- BREAKING: `WebTreeView` (the class behind `<web-treeview>`, exported for building your own UI) is renamed
  `TreeViewEngine` — no alias: `import { TreeViewEngine } from '@keenmate/web-treeview'`;
  `new TreeViewEngine(container, options, renderer?)` (same arguments, same methods). The UMD bundle's global
  namespace (`window.WebTreeView`) is unchanged — the class is `WebTreeView.TreeViewEngine` there.
- Docs: a "Build your own UI" section in `docs/usage.md` — what the engine does, what a `TreeViewRenderer`
  implements, a minimal custom renderer. The engine takes every per-element hook / setting the element has
  (`labels`, `translateCallback`, `renderIconCallback`, `renderLoadingCallback`, `menuPresentation`, …); new e2e
  `engine-custom-renderer.spec.ts` (engine + custom renderer, no element; own `translateCallback` beats the page-wide one).

### Added — instance `translateCallback` (2026-11-20)
- `translateCallback` (property, core `/locale` `TranslateCallback`): this tree's own translation hook, asked for every
  label key the instance `labels` did not set, BEFORE the page-wide `window.components.locale.translateCallback`
  (`null` / `undefined` = not mine → the page-wide hook → the page dictionary → English). One tree needs no
  `window.components` setup; assigning it re-renders the texts live (tree state kept). Also a plain `TreeViewEngine` option.

### Added — node icons through core `renderIcon` (2026-11-20)
- Node icons are drawn by core `renderIcon` (SPEC §12.33) into the `.wtv__node-icon` wrapper — the same rule as every
  Keenmate component: markup (`<svg …>`) as is → a built-in name (`check`, `user`, `settings`, … — the
  `--base-icon-*` glyphs, masked, never sent to a hook) → this tree's `renderIconCallback(name, ctx)` → the page-wide
  `window.components.renderIconCallback(name, ctx)` → a class list as an icon-font `<i class="wtv__icon …"
  aria-hidden="true">` → text. A hook answers markup (`''` = no icon) or `null` / `undefined` = not mine.
- `renderIconCallback` (instance) is asked before the page-wide hook, so one tree needs no `window.components`
  setup. `ctx` = `{ node, …render state (deviceClass, container, isExpanded, …), controller, element, component,
  prefix }`. Replacing / removing it re-paints the icons.

### Changed — node icons (2026-11-20)
- BREAKING: `renderIconCallback` takes the core shape `(name, ctx) => markup | null` instead of
  `(ctx) => void` filling `ctx.iconElement`. It is asked only for a node WITH an icon value (`iconMember` /
  `getIconCallback`) that is not markup or a built-in name; `ctx.value` / `ctx.iconElement` are gone (the value is
  the first argument). Per-node markup that used to be computed in the old callback now comes from
  `getIconCallback` returning markup:
  ```js
  // before
  tree.renderIconCallback = ({ node, iconElement }) => { iconElement.innerHTML = node.hasChildren ? FOLDER_SVG : FILE_SVG; };
  // after — per-node markup from the value …
  tree.getIconCallback = ({ node }) => (node.hasChildren ? FOLDER_SVG : FILE_SVG);
  // … or your own icon names mapped by the hook (null = not mine → the page-wide hook / icon font)
  tree.iconMember = 'icon'; // data: { icon: 'lucide-folder' }
  tree.renderIconCallback = (name) => (name.startsWith('lucide-') ? lucideSvg(name.slice(7)) : null);
  ```
- BREAKING: the icon element is always a `<span class="wtv__node-icon">` WRAPPER; the icon is inside it. A class
  list no longer goes on the wrapper (`<i class="wtv__node-icon fa-solid fa-user">`) but on an inner
  `<i class="wtv__icon fa-solid fa-user">` — CSS / tests that matched `.wtv__node-icon.fa-*` match
  `.wtv__node-icon .fa-*` now. Wrapper colour / `--wtv-node-icon-*` / `--aligned` are unchanged.
- BREAKING (core icon order): a one-word value that is a built-in name (`user`, `check`, `close`, `settings`,
  `delete`, …) renders core's masked glyph, not an icon-font class; any other one-word value (`gear`) is still a
  class (`<i class="wtv__icon gear">`). Name another set's icon differently (`'fa-solid fa-user'`, `'lucide-user'`).
- A node with no icon value has no wrapper (unless `shouldAlignNodeIcons` reserves the column) — a
  `renderIconCallback` alone no longer creates one on every node.

### Changed — label keys are flat `<elementType>.<name>` (2026-11-19)
- BREAKING: every `labels` key is renamed to the core `/locale` shape (rulebook D-NC-24): `messages.*`, `labels.*`,
  `ariaLabels.*`, `menuItems.*`. English defaults are unchanged. The `loading` string fed both the visible loading
  row of a lazy context submenu and the `aria-label` of the `isLoading` overlay; it is now two keys
  (`messages.loading` + `ariaLabels.loading`).
- BREAKING: the page-wide labels are one flat dictionary of full keys —
  `window.components.locale.labels['web-treeview.messages.noData']` instead of
  `labels: { 'web-treeview': { noData } }`. The instance `labels` take the short key (`messages.noData`) or the
  full key (`web-treeview.messages.noData`).
- BREAKING: the page-wide `formatLabelCallback` is now core's `translateCallback({ component, key, template, params,
  locale })`, `key` = the full key; return `null` / `undefined` to leave a label to the built-in formatting. It is
  never asked for a key the instance set.

| old key | new key |
|---|---|
| `noData` | `messages.noData` |
| `noResults` | `messages.noResults` |
| `dropHere` | `messages.dropHere` |
| `loading` | `messages.loading` (lazy submenu row) + `ariaLabels.loading` (overlay `aria-label`) |
| `noDisplayValue` | `labels.noDisplayValue` |
| `dropBefore` / `dropAfter` / `dropChild` | `labels.dropBefore` / `labels.dropAfter` / `labels.dropChild` |
| `treeLabel` | `ariaLabels.tree` |
| `showFullLabel` | `ariaLabels.showFullLabel` |
| `close` | `ariaLabels.closeSheet` |
| `back` | `menuItems.back` |
| `copy` `cut` `paste` `delete` `expand` `collapse` `expandSubtree` `collapseSubtree` `expandAll` `collapseAll` `sort` `sortSubtree` `sortAll` | `menuItems.<same>` |
| `announceSearchResults` / `announceSearchResultsOne` / `announceSearchNoResults` | `ariaLabels.searchResults` / `ariaLabels.searchResultsOne` / `ariaLabels.searchNoResults` |
| `announceMovedInto` / `Before` / `After`, `announceCopiedInto` / `Before` / `After` | `ariaLabels.movedInto` / `movedBefore` / `movedAfter`, `ariaLabels.copiedInto` / `copiedBefore` / `copiedAfter` |
| `announceDropItems` / `announceDropTreeRoot` / `announceDropDenied` | `ariaLabels.dropItems` / `ariaLabels.dropTreeRoot` / `ariaLabels.dropDenied` |

### Added — `expanded-paths` / `selected-paths` / `checked-paths` attributes (2026-11-18)
- `expandedPaths`, `selectedPaths` and `checkedPaths` are core input-table rows now (`getLiveValue`, SPEC §4.1)
  instead of hand-staged element state, so each is also an attribute: a JSON array (`checked-paths='["1.2"]'`) or a
  comma-separated list. An invalid value warns, fires `input-rejected` and keeps the previous set; removing the
  attribute after the build empties the set. Properties work as before (any iterable; reading returns the live set
  once built) — except that a read right after an assignment, before the coalesced update, returns the assigned
  value (core's read-after-write rule), and several sets assigned together go into one update. They take part in
  `setAttributes()` / `batch()`.

### Changed — search folds text like the other Keenmate components (2026-11-18)
- The built-in FlexSearch index folds indexed values and the query with core `normalizeSearchText` (SPEC §12.11) —
  the folding web-multiselect, the web-grid filter row and web-commandpalette use — as FlexSearch's `normalize`
  step; its `full` tokenisation, numeric split and dedupe are unchanged. 5000 nodes index in about the same time
  (ASCII ~17 ms vs ~18 ms, accented ~40 ms vs ~34 ms).
- BREAKING (search results): letters with no Unicode decomposition now fold too — `lodz` finds `Łódź`, `strasse`
  finds `Straße`, `aerobic` finds `Ærobic` (`ł ø đ ð ħ ı ß æ œ ŧ þ ĳ ŀ`). Plain accents already folded (`ces` finds
  `Český`). A custom `initializeIndexCallback` index keeps its own encoder.

### Changed — virtual-scroll window on core `computeVirtualRange` (2026-11-18)
- The flat render path's virtual window (snapshot + the per-frame scroll fast path) is core `computeVirtualRange`
  (SPEC §12.26) instead of the tree's own `scrollTop / rowHeight` math; index jumps (`revealNode`, `scrollToPath`)
  already ran on core `scrollContainerToBox`. Not `createVirtualWindow`: the engine owns the window and the renderer
  reconciles it on its own schedule (snapshot pipeline + scroll fast path, its own spacer / translated content), as in
  web-grid. No behaviour change; the nested render path is not virtual, as before.

### Fixed — svelte-treeview review batch (2026-11-19)
Mirrors of the shared-logic bugs from svelte-treeview's `docs/REVIEW-2026-11-19.md` (ids below); regression
tests in `e2e/regressions.spec.ts` (fixture `test/regressions.html`) and `e2e/drag-hooks.spec.ts`
("review 2026-11-19 regressions"). Same fix in svelte-treeview.
- **R1** `uncheckAll()` / assigning `checkedPaths` left an indeterminate `[-]` branch: the reset walked only the
  checked set (never contains a `[-]` branch); it now resets `isChecked` + `visualState` on the whole real tree.
- **R2** `pasteNodes` dropped grandchildren when `nodeInputTransformationCallback` minted ids: descendants were
  re-parented at `<new root> + <old relative path>`, but `addNode` names a segment after the NEW id. Each pasted
  node's new path is now tracked by its old relative path; a descendant that fails to land skips its subtree.
- **R3** A node removed / moved / added / sorted while a filter is active stayed in (or missing from) the rendered
  filtered view until the filter changed — edits already hit the real tree (path index), but the filtered copy was
  not rebuilt. Every ltree mutator now schedules one re-filter per microtask.
- **R5** Focus made while filtered pointed at the filtered COPY: `focusedNode` (+ the snapshot / `focus-change`)
  now returns the real node, and the internal focus re-resolves to the current view's node on every tree change.
- **B1** The Delete command reported the wrong paths to `node-delete` when a removal in the middle failed
  (`targets.slice(0, removed)`); it now reports the paths actually removed.
- **B3** Keyboard Enter / Space (`navToggle`) re-implemented the toggle — ignored accordion mode and
  `getIsCollapsibleCallback` / `isCollapsibleMember`; it now calls `toggleNodeExpanded`. Backspace (`navBackOut`)
  no longer collapses a non-collapsible parent.
- **B7** A curated `beforeDragStartCallback` manifest (holes) was lost whenever a `beforeDropCallback` was set: the
  drop paths reset the drag state right after calling `_handleDrop`, so after its `await` the override was `null`
  and whole subtrees moved. The override is now read before the await.
- **B9** A same-tree drag-COPY of a multi-selection copied locked (`getIsDraggableCallback` false) selected nodes
  the MOVE leaves out; both now share `_getDraggableTopLevelSelection`.
- **B18** Navigation keys (arrows, Home / End, Backspace, Enter / Space, Ctrl+A) fired while typing in an
  `<input>` a `renderNodeCallback` drew inside a row (the clipboard / Delete shortcuts were already guarded); the
  renderer now returns on core `isTypingTarget` after `beforeKeydownCallback`.
- **B19** `insertArray` counted a duplicate path as inserted (and queued it for the search index); it is now a
  failure (`Duplicate path: …`) in `insertResult.failed` (the first occurrence still wins; `e2e/data.spec.ts`
  "Insert Result and Validation" updated to 3 successful / 3 failed).
- **B20** `removeNode(path, false)` (the subtree goes with it) decremented `statistics.nodeCount` by 1;
  `statistics.filteredNodeCount` was always 0 (read a never-written closure flag).
- Checked, no change needed: R4 (the reconciler compares `data-expanded`, so an `expandedPaths` assignment
  re-renders the arrow), R7 (core `openMenu` matches item shortcuts with `matchesShortcut`), B6 (the touch drag
  never replaces the selection; the HTML5 path restores it on `dropEffect: 'none'`), B13 (the indexer already
  falls back to `setTimeout` without `requestIdleCallback`), double-click toggle (already `toggleNodeExpanded`).
- Found while mirroring (guarded in `e2e/drag-hooks.spec.ts`, `?start=solo-hole` / `?drop=veto`):
  - A ONE-entry `beforeDragStartCallback` manifest ignored its holes: `['folder']` with the folder's only child
    omitted took the single-node move and carried the child along. Any override now goes through `moveNodes`.
    (Also in svelte-treeview.)
  - A hole whose dragged root was top-level could not be re-homed: `moveNode(path, '', 'child')` failed with
    "Target node not found" (the path index has no entry for the root). `''` as a `'child'` target is now the root.
  - A mouse drop onto a valid node that `beforeDropCallback` vetoed (or that refused the drop, or failed) left the
    grabbed node selected: the drop reports `dropEffect: 'move'`, so `dragend` discarded the pre-drag selection.
    `drop()` now hands the snapshot to the drop's result and restores it unless the drop landed.

### Fixed — cascade checkbox leaves a middle branch `[-]` (2026-11-19)
- Three or more levels (root → region → country): check a country → region and root `[-]`; then check the ROOT →
  the region stayed `[-]` although all its children were now checked (same for `checkNode` / `checkNodes` /
  `uncheckNode` …). The cascade set `isChecked` on every descendant but re-derived `visualState` only for the
  clicked node and its ancestors; now every node it touched is re-derived, deepest first
  (`_rederiveVisualStates`; `e2e/checkbox-api.spec.ts` "cascade over three levels", fixture `?deep=1`).
  Same fix in svelte-treeview.

### Fixed — a refused touch hold no longer auto-scrolls (2026-11-18)
- A long press on a locked node (the held 🚫 badge) no longer auto-scrolls the tree when the finger slides to an
  edge: the pointer drag's `autoScroll.isEnabled` answers `false` while the hold is refused (core ccd12e1).
  `touchDragDelay` is now read on every press (core reads `longPressMs` per press), so the drag is no longer rebuilt
  when it changes.

### Changed — touch drag-and-drop runs on core `createPointerDrag` (2026-11-18)
- The touch drag (long press = `touch-drag-delay`, ghost, drop-target highlight, drop) is core `createPointerDrag`
  (SPEC §12.28) instead of the tree's own TouchEvent listeners; the hit test is core's shadow-piercing
  `deepElementFromPoint`. New with it: the tree auto-scrolls while the finger is near its edges, Escape cancels a
  touch drag, and a `touchDragDelay` change applies live.
  Unchanged: mouse / pen keep HTML5 drag-and-drop (it carries the cross-tree `dataTransfer`; the pointer drag
  answers touch only), a > 10 px move before the long press still scrolls, a locked node still plays the held 🚫
  badge + double-buzz until release, and `navigator.vibrate` still buzzes on a drag start.
- BREAKING (types): a touch drop's `event` (`onNodeDrop` / drop-callback contexts, `dropAt()`) is now the
  `PointerEvent` that ended it — `DragEvent | PointerEvent` (was `DragEvent | TouchEvent`). The internal
  `NodeCallbacks.onTouchDrag*` entries and the engine's `touchStart` / `touchMove` / `touchEnd` are gone.

### Fixed — every row has its own DOM id (2026-11-18)
- A row's element id is now `{treeId}-{node path}` (was `{treeId}-{node id}`; characters outside `A-Z a-z 0-9 . -`
  are written as `_<hex>_`). Node ids are the consumer's data and may repeat — a pasted copy keeps its source id
  unless `pasteNodeTransformationCallback` changes it — so two rows could share an id and `aria-activedescendant`
  pointed at the wrong one. The path is unique per tree, so every rendered row id is too. Code that looked rows up
  by `#{treeId}-{id}` should use `[data-tree-path]` (or the new id form).

### Accessibility — ARIA tree semantics (2026-11-18)
- The tree body is `role="tree"` (`aria-label` from the new `labels.treeLabel`, default `'Tree'`;
  `aria-multiselectable="true"` in `selection-mode="multiple"`) and every row is `role="treeitem"` with `aria-level`,
  `aria-posinset` / `aria-setsize` (counted over all visible siblings, so they stay right in a virtual window),
  `aria-expanded` (parents only), `aria-selected` and, with checkboxes, `aria-checked` (`mixed` for a tri-state parent).
- Focus stays on the body; the focused node is `aria-activedescendant` through core `/a11y` `createActiveDescendant`
  (SPEC §12.25, ARIA-only — every key binding is unchanged). Rows are flat, so there are no `role="group"` containers.

### Added — screen-reader announcements (2026-11-18)
- The tree speaks through core `announce()` (SPEC §12.23, the page's one polite live region shared by every
  component): a settled search ("12 results" / "1 result" / "No results found" — not while the index is still
  filling), a drop the tree placed ("Apricot moved into Banana", "… before / after …", "… copied …", "3 items moved
  …") and a refused drop with its reason ("Cannot drop here: Locked does not accept dropped items"). Each is a
  `labels` key (`announceSearchResults` / `announceSearchResultsOne` / `announceSearchNoResults`, `announceMoved*` /
  `announceCopied*` (`Into` / `Before` / `After`), `announceDropItems`, `announceDropTreeRoot`, `announceDropDenied`);
  counts go in raw (locale-formatted by core), and a label set to `''` stays silent. Selection and expand / collapse
  are not announced — they already carry ARIA state.

### Fixed — engine and search-index logs follow the element's own logging (2026-11-17)
- The tree engine's `INIT` / `UI` / `DRAG` lines and the search indexer's `INDEX` lines go through the element's
  instance loggers (`this.log`, handed to the engine / LTree / indexer) instead of the module-level ones: they read
  `[TREEVIEW:CAT] #id …` and `el.enableLogging()` / `el.disableLogging()` on one tree now switch them too. Same
  categories, same messages; standalone use (no element) falls back to the type loggers.

### Changed — selection runs on core `createSelection` (2026-11-17)
- The selected set, the Shift anchor and the click / Ctrl / Shift rules come from core `createSelection` (SPEC §12.27,
  the rules every Keenmate list / tree / grid shares); the range order is the visible rows (`range-selection-mode=
  "visual"`) or every node depth-first (`"logical"`). `selectedPaths`, `selectionAnchor`, the methods and the
  `selection-change` detail (`{ paths, nodes }`) are unchanged; checkboxes (`checkedPaths`, tri-state) stay the tree's own.
  Where treeview's old rules differed, the core rule now applies:
  - **Ctrl+Shift+click adds the range** to the selection (was: replaced it, like Shift+click).
  - **Clicking (or arrowing onto) an unselectable node leaves the selection as it is** — focus still moves (was:
    the selection was cleared).
  - **`selection-mode="single"`: Ctrl+click on the selected node clears it** (was: kept it); Shift is ignored as before.
  - **`selectAll()` / Ctrl+A are no-ops in single mode** (was: selected every visible node — NOTES #3, fixed).
  - **`selectNodes()` / `setSelectedPaths()` keep one path in single mode** (the first selectable one; was: all of them).
  - **Shift+click when the anchor isn't in the range order** (e.g. collapsed away) selects just the clicked node (was:
    nothing changed); Ctrl+Shift+click without an anchor adds the node (was: toggled it).
  - **A click / key that doesn't change the selection fires no `selection-change`** (clicking the already selected
    node; was: fired with the same paths). The methods (`selectNodes`, `clearSelection`, `selectAll`, …) announce as before.

### Changed — drop pads and the touch ghost are core layers (2026-11-17)
- The floating drop pads (`drop-zone-mode="floating"`) and the touch drag ghost render in core `createLayer()`
  layers (SPEC §12.29) — a `div.km-layer` in `<body>` (or the open modal / popover the tree sits in) with its own
  shadow root — instead of hand-built `position: fixed` elements inside the tree. An `overflow: hidden` / scrolling
  ancestor no longer clips the pads that stick out of the row (the first row's "before" pad), and a transformed
  ancestor no longer shifts them. Same look and positions: the `--wtv-drop-zone-*` / `--wtv-touch-ghost-*` /
  z-index tokens are copied from the host (instance overrides included), the theme attributes come along, and the
  element's `customStyles` / `getCustomStylesCallback` CSS is adopted into the layer too. The pad / ghost rules
  moved from `tree.css` to `css/layers.css`.
- The layers' text look (font family / size / weight, line height, colour) and writing direction now come from core
  `createLayer` (copied from the host, re-read on `syncTheme()`); treeview's own font-family / line-height / `dir`
  copy is gone. Same visuals; an RTL tree's pads still mirror.
- Page CSS or tests that looked for `.wtv__drop-zones` / `.wtv__touch-ghost` inside the tree's shadow root find
  them in the layer's shadow root now (`document.querySelector('.km-layer').shadowRoot`).

### Changed — render-callback results read by core `renderSlot` (2026-11-17)
- **BREAKING: `renderNodeCallback`, `renderHeaderCallback`, `renderFooterCallback`, `renderEmptyStateCallback` and
  `renderEmptyZoneCallback` RETURN their content instead of filling an element** (core `renderSlot`, SPEC §12.35):
  a string is HTML, a Node is mounted, `null` / `undefined` draws the built-in content (the node label, the
  `labels.noData` / `noResults` text, the `labels.dropHere` box; header / footer: empty), `false` hides the slot
  (emptied + `hidden`). `ctx.contentElement` / `ctx.containerElement` are gone from these callbacks — move
  `contentElement.innerHTML = html` to `return html`. Before, a callback that filled nothing left the slot empty.
- `renderNodeCallback` is re-run only when the node's path / version or its render state (expanded, checked,
  selected, focused, level, children, device class) changes — a repaint that changes none of them (cutting the node,
  a sibling's update) keeps the mounted content, so a focused input inside a custom node survives.
- Removing `renderNodeCallback` brings the built-in labels back (the rows kept the custom content before);
  removing `renderHeaderCallback` / `renderFooterCallback` empties the header / footer.
- `renderIconCallback` and `renderLoadingCallback` keep their shape (fill the given element, optional cleanup).

### Added — page-wide labels through core `/locale` (2026-11-17)
- Labels resolve through core `createLabels` (D-NC-24): per key the instance `labels` → the page-wide
  `window.components.locale.labels['web-treeview']` → English. Assigning `window.components.locale` re-renders the
  texts of every live tree (core `localeChanged()` → `WebTreeView.refreshLabels()`; expansion, selection, focus and
  scroll are kept); a page-wide `formatLabelCallback` (ICU / i18next) formats every label.
- New keys `dropBefore` / `dropAfter` / `dropChild` ("Before" / "After" / "Child") — the floating drop pads were
  hard-coded English.
- **BREAKING: the `resolveLabel()` export is gone** (core `/locale` is the seam now; `DEFAULT_LABELS` and
  `TreeViewLabels` stay). A custom renderer's `RendererConfig.labels` is now the core `Labels<TreeViewLabels>`
  object (`.text(key)`), not the partial map.

### Internal — keyboard shortcuts via core `/actions` (2026-11-17)
- The built-in clipboard / delete shortcuts (Ctrl/Cmd+C/X/V, Ctrl+Insert, Shift+Insert, Shift+Delete, Delete, Escape cancel-cut), Ctrl/Cmd+A and Shift+F10 / ContextMenu are matched with core's `matchesShortcut()` (one table, `TREE_SHORTCUTS`); the own key comparisons are gone. Same keys. Modifiers now match exactly (Ctrl+Shift+C no longer copies, Ctrl+Delete no longer deletes), and a key typed into a text field inside a node (`isTypingTarget`) is left to the field (Delete / Ctrl+C there no longer act on the selected nodes).

### Fixed — right-to-left pages (2026-11-17)
- In a `dir="rtl"` tree the indent, icon / label / checkbox gaps, drop pads, drop arrows and the drag-denied badge sat as in LTR. `tree.css` uses logical properties now (`inset-inline-*`, `margin-inline-*`), the flat-row indent is `padding-inline-start`, and the collapsed chevron, drop arrows, child-drop glow edge, selected brackets and scroll arrows mirror (`--_wtv-dir-sign`, `:dir(rtl)`). The drop position (before / after / child) is measured from the row's inline start (core `isRtl()`), and the keyboard context menu opens at the node's start corner.
- ArrowLeft / ArrowRight follow the reading direction (WAI-ARIA tree): in RTL ArrowLeft expands / moves into the first child and ArrowRight goes to the parent. Read per key, so a runtime `dir` change anywhere up the tree applies at once. LTR pages are unchanged.

### Internal — core helpers replace own copies (2026-11-17)
- Reduced motion: the own `@media (prefers-reduced-motion)` blocks (the `--wtv-transition-*` zeroing, the drop-zone icon bob) are gone — core's `MOTION_CSS` (adopted by `BlissElement`) zeroes `--base-duration-*` / sets `--base-scroll-behavior: auto`, which the `--wtv-*` tokens read. Same result.
- `TreeEngine.findScrollableAncestor()` removed — dead since scrolling went through core's `findScrollContainer()` (nothing called it; the exported class loses the method).
- Disabling a focused tree finds the focused element with core's `deepActiveElement()` (was the shadow root's `activeElement`); focus inside a nested shadow root in a node (a custom element in a node template) is now blurred too.
- `el.controller` (and `controller` on every ctx / event detail) is built by core's `createControllerFacade()` (SPEC §12.34) — same members, same empty answers before the first build, but the object is now **frozen**: adding or replacing properties on it is ignored (throws in strict mode). `selectionAnchor` stays settable.
- The tree body's scroll offset survives a DOM move through core's `keepScrollAcrossMove()` (SPEC §12.31); the renderer's own tracking + restore is gone.
- Perf timing (`enablePerfLogging()` / `setPerfThreshold()`) runs on core's `createPerfLogger('TREEVIEW')` (still `TREEVIEW:PERF`); the own timer / formatting code is gone. Lines read `<label> took <ms>` and log at `debug` (the `insertArray` summary is one line now).
- The progressive-render loop (`render-coordinator`) and the virtual-scroll handler schedule their frame through core's `createFrameScheduler()`; their own `requestAnimationFrame` bookkeeping is gone. The search indexer keeps its own `requestIdleCallback` loop (core has no idle scheduler).
- A node tooltip with no content is vetoed by `beforeShowCallback` returning `false` (core `createTooltip`); the show-then-hide-on-a-microtask workaround is gone.
- `node-title-overflow="info"` watches the labels through core's `createElementSizeObserver()` (the shared observer) instead of its own `ResizeObserver`.

### Internal — page-wide node drag via core `watchPageDrag` (2026-11-17)
- `highlight-on-page-drag` (the `armed` attribute / `:state(armed)`) now runs on core's `watchPageDrag({ types: ['application/svelte-treeview'] })` + `applyArmedState()` (SPEC §12.28); treeview's own copy (`src/page-node-drag.ts`) is gone. Same arming rules; after Escape the same drag no longer re-arms on its next `dragover`.

### Fixed — node paths escaped in the drag selectors (2026-11-16)
- The touch-drag drop-target highlight and the "can't drag" indicator built `[data-tree-path="…"]` selectors
  from the raw path; a path with a quote or a backslash threw a `SyntaxError` from `querySelector`. They
  use `CSS.escape()` now, like the other path lookups.

### Internal — core 1.0.0-rc24 (2026-11-16)
- **Requires `@keenmate/web-components-core` `^1.0.0-rc24`** (was `^1.0.0-rc22`): `readAnimationMs()` for the row animation, `menuPresentationInputs()` for the menu presentation.

### Added — row animation on expand / collapse, on by default (2026-11-16)
- Rows an expand reveals (toggle, keyboard, `expandNodes`, `expandAll`, accordion, a lazy load's children) now animate in: they fade in while sliding down from `--wtv-row-animation-distance` (`0` = a plain fade). **On by default, no on/off attribute** — core's rule (SPEC §12.16, rc24): `motion` is the one switch, so `motion="none"` (the element, a `data-motion` section, or page-wide `window.components.motion`) and OS reduced motion make it instant, and `--wtv-row-animation-duration: 0s` turns off just the rows. `row-animation-limit` (`rowAnimationLimit`, default `50`, `0` = none) caps how many rows animate per expand; the rest appear at once. Never on first render, a re-render, a data reload, a filter or a virtual-scroll move (only a row CREATED during the reveal gets `wtv__node--opening`). Timed by `--wtv-row-animation-duration` → `--wtv-transition-normal`. Same technique as core's menu sheet (`@keyframes wtv-row-in`, `--wtv-ease-out`); the reveal is cleared after the duration read back with core's `readAnimationMs()`. Same in svelte-treeview. Collapse animates too: the rows a collapse hides shrink in place and fade (`.wtv__node--closing` + `inert`, core `animateOut()` with `--km-exit-height`, `@keyframes wtv-row-out`, `--wtv-ease-in`), the rows below slide up with them, then the node really collapses — `node-collapse` / `expanded-change` fire then. `collapseNodes()` / `collapseAll()` return a Promise that settles after it. Toggling the node again mid-animation cancels it (it stays open); an expand that involves a collapsing node (`collapseAll(); expandNodes(x)`) applies the pending collapse at once, so call order still holds. Built-in menu `collapse` / `collapse-subtree` / `collapse-all` fire their action event after the collapse applied.
- `collapseNodes()` / `collapseAll()` (element, controller) return a Promise that settles after the collapse applied (they returned nothing). Code that reads `expandedPaths` or the visible rows right after a collapse should `await` it; `expanded-change` from a collapse fires when it applies.
- Examples: `examples-basic.html` BU07 · Row Animation — duration token (normal / slow / `0s`), plain fade (`--wtv-row-animation-distance: 0`), `row-animation-limit`, `motion`, and `await collapseAll()` with the time it settled. Same section in svelte-treeview's `/examples/basic` (BU08).

### Internal — core 1.0.0-rc22 (2026-11-13)
- **Requires `@keenmate/web-components-core` `^1.0.0-rc22`** (was `^1.0.0-rc21`).

### Documentation — example pages on devkit rc14 (2026-11-13)
- Devkit `^1.0.0-rc14`: API tables stack into cards on a phone, hand-written code blocks are highlighted (`data-language`) with a Copy button. Reference fixed: DS07 listed a `data` property (it is `nodes`); the built-in menu actions lacked `expand-subtree` … `sort-all`; `renderContextMenuCallback`'s ctx lacked `entries`; SF04 typed `node` as `TreeNode`; SF03 said the search index must be enabled (on by default) and gained `searchTerm`, `indexerTimeout`, `initializeIndexCallback`, the experimental filter-scope inputs and the `index-progress` / `search-status-change` events; CM03 gained the offsets and `menu-presentation` / `menu-side`. The manifest lists `--base-overlay-bg` / `--base-touch-target-min` (read by core's menu sheet).

### Added — search result limit + search status events (2026-11-13)
- `search-result-limit` (config key `searchResultLimit`, integer ≥ 1, default `1000`): the most matches a search /
  filter returns. `searchNodes(term, { limit })` overrides it per call.
- `index-progress` event (`{ processed, total, isComplete }`, twin `onIndexProgress`): fired per idle batch while
  the search index fills, and once more with `isComplete: true` — search / filter results are partial until then.
- `search-status-change` event (`{ searchTerm, matchCount, isLimited, limit, isIndexing }`, twin
  `onSearchStatusChange`): fired whenever a filter is applied or cleared, including the automatic re-filter when
  indexing completes. `isLimited` = more nodes matched than `limit` (the index is asked for `limit + 1` hits, so
  "exactly N" and "N+, cut off" differ).
- Types `IndexProgress`, `SearchStatus`, `IndexProgressEventDetail`, `SearchStatusEventDetail`.
- e2e `search-status.spec.ts` (fixture `test/search-status.html`).

### Changed — search returns up to 1000 matches; `indexer-batch-size` defaults to 1000 (2026-11-13)
- **Behaviour change:** a search / filter now returns up to `search-result-limit` (default `1000`) matches. rc06
  used FlexSearch's own silent limit of **100** — a large tree can now show more matches than before. Set
  `search-result-limit="100"` to keep the old cap.
- **Default change:** `indexer-batch-size` defaults to `1000` (was `25`). Each idle slot is now also time-boxed
  (≤ 16 ms, ≤ 8 ms when the slot is forced on a busy page), so the time budget — not the batch size — keeps the UI
  smooth; the old cap of 25 only wasted idle time on big trees.

### Added — EXPERIMENTAL filter scope (2026-11-13)
- `filter-scope` (config key `filterScope`, type `FilterScope`): which descendants of a filter match stay visible
  (ancestors always do) — `matches` (default, rc06 behaviour), `descendants` (the whole subtree), `tree-depth`
  (the whole subtree for a match at level ≥ max tree depth − x), `subtree-height` (the whole subtree if it is ≤ x
  levels deep), `levels-below` (x levels under each match).
- `filter-descendant-depth` (config key `filterDescendantDepth`, integer ≥ 0, default `1`): the x above.
- `expand-filter-descendants` (config key `shouldExpandFilterDescendants`, default `true`): off = the descendants
  a scope adds start collapsed (matches + ancestors stay expanded), which keeps a top-level match on a big tree
  cheap.
- Experimental: names and behaviour may change. e2e `filter-scope.spec.ts` (fixture `test/filter-scope.html`).

### Changed — cascade checkboxes while a filter is active act on the visible matches (2026-11-13)
- **Behaviour change** (`checkbox-mode="cascade"`, filter active): a click on a parent's box checks / unchecks only
  its VISIBLE descendants — all visible descendants checked → uncheck them, otherwise check them. Each touched
  branch is then re-derived from its real children, so a branch with hidden unchecked children shows `[-]` and is
  not in `checkedPaths`.
- Checked state lives on the real nodes: a parent's box reflects all its children, hidden ones included, and checks
  made while filtered survive clearing the filter.
- `checkAll()` while filtered checks the visible nodes and keeps the hidden checks (it no longer replaces the whole
  checked set). Programmatic `checkNode(s)` / `uncheckNode(s)` and assigning `checkedPaths` stay whole-subtree
  regardless of the filter.
- e2e `checkbox-mode.spec.ts`. Same rules as svelte-treeview.

### Changed — the context menu is a bottom sheet on a phone (2026-11-13)
- **Behaviour change:** `menu-presentation` defaults to `auto` — on a phone the context menu opens as a bottom
  sheet (rc06 always showed the floating menu). Set `menu-presentation="floating"` to keep the floating menu
  everywhere. See the Added entry below.

### Added — context menu presentation: `menu-presentation` / `menu-side` (2026-11-13)
- Core `/menu` host inputs (`menuPresentationInputs()`, core rc24): `menu-presentation` (`auto` / `floating` /
  `sheet` / `drawer`, default `auto` = a bottom sheet on a phone) and `menu-side` (`start` / `end`, the drawer's
  edge). Read when the context menu opens (the effective config, so `responsive` rules apply) and passed to core
  `openMenu()` via `menuPresentationOptions()`.
- `labels.back` (`'Back'` — the row that leaves a submenu on a sheet / drawer) and `labels.close` (`'Close'` — the
  sheet / drawer close button's aria-label) reach the menu.
- The menu's default z-index follows core: `--base-z-tooltip + 1` (9001, was 10000); the phone sheet header uses
  core's shared sheet chrome (`.km-sheet-title` / `.km-sheet-close`).
- e2e `menu-presentation.spec.ts` (fixture `test/menu-presentation.html`): drawer + end side + translated labels,
  read-at-open switching, English defaults.

### Added — the context menu is named by its node (2026-11-13)
- The context menu passes the node's display text to core `openMenu({ title })` (rc22): it is the menu's
  `aria-label`, and on a phone — where the menu is a bottom sheet — the sheet's header.

### Fixed — node tooltips show live state (2026-11-11)
- A `getNodeTooltipCallback` tooltip is resolved when it opens, not when the row was last rendered, so content
  built from live state (`node.isSelected` / `isChecked` / `isExpanded`, or anything read off `ctx.element` /
  `ctx.controller`) is never stale. A tooltip that's open while its node's state changes (a click, a checkbox,
  <kbd>Space</kbd> / <kbd>Enter</kbd>) updates in place instead of closing; empty content still means no tooltip.
- Examples: TT02's rich tooltip adds *selected* / *checked* / *expanded* state chips (tree shows checkboxes).
- e2e `tooltip.spec.ts` "live state" (fixture `test/tooltip.html#live`).

### Examples and docs — tooltip width + custom content (2026-11-11)
- `docs/theming.md` Tooltip table lists the whole tooltip surface: `--wtv-tooltip-padding`, `-border-radius`,
  `-font-size` and the width model `--wtv-tooltip-width` (`auto`), `--wtv-tooltip-min-width` (`0`),
  `--wtv-tooltip-max-width` (`32 × --wtv-rem`) — they size the content box; no `--base-*` width tokens.
- `examples-tooltips.html` TT04 · Tooltip width: width / min-width / max-width controls on a tree with short and long
  descriptions. TT02's custom tooltip is a pronounced element built from the callback's `node`: bold uppercase name,
  italic description, and a *folder · N items* / *leaf* chip with level + path (built with `textContent`). TT02 drops `tooltip-placement="right-start"`: the row spans the
  whole tree, so the tooltip flipped to the left and opened off-screen; it uses the default `top-start`.

### Tests — tooltip width variables (2026-11-11)
- e2e `tooltip.spec.ts` "width variables": default auto width + 320px wrap, `--wtv-tooltip-min-width` floor,
  `--wtv-tooltip-max-width` wrap point, fixed `--wtv-tooltip-width` with `max-width: none` (fixture
  `test/tooltip.html#sized`).

### Changed — BREAKING — one per-instance theme switch (2026-11-10)
- **The `theme` attribute / property / `TreeViewOptions.theme` is removed.** Force one tree's scheme with
  `data-theme="dark"` / `"light"` on `<web-treeview>`, the switch every KeenMate component shares (it already
  worked; `theme` was a second switch that copied the value onto the inner `.wtv__container`). Programmatic
  `new WebTreeView(container, …)`: put `data-theme` on your own container. No alias.
- Examples / docs: TH01 described an OS-following `prefers-color-scheme` rule that doesn't exist; it now lists the real
  order (per-instance `data-theme` → page / `theme-source` signal → inherited `color-scheme`), and its "none" option
  reads "follows the page". `docs/parity.md` records svelte-treeview's `theme` prop as intentional.

### Fixed — dark mode (2026-11-10)
- The resting drop-zone labels (before / after / child) were dark text on a dark tree; they get a light branch
  (`--wtv-drop-zone-*-text-color` are `light-dark()` pairs).

### Internal — core 1.0.0-rc21 (2026-11-09)
- **Requires `@keenmate/web-components-core` `^1.0.0-rc21`** (was `^1.0.0-rc20`).
- Virtual scroll: the index → `scrollTop` math of `scrollToPath()` / the keyboard reveal (`_virtualScrollTopFor`,
  deleted) is core's `scrollContainerToBox()` (SPEC §12.15). Same block rules; two differences, both fixes: the
  target is clamped to the scroll range (`scrollToPath()` near the end used to keep an unclamped `scrollTop` for its
  render window until the next scroll event), and a `scroll-padding-top/bottom` on `.wtv__tree` is honoured.
- `custom-elements-manifest.config.mjs` drops its local `normalizeLineEndingsPlugin()` (CRLF → LF fold + modules
  sorted by path): core's `blissAnalyzerConfig()` runs `stableOutputPlugin()`, which does both. Two builds in a row
  leave the tree clean; `custom-elements.json` / `web-types.json` / VS Code data are byte-identical to before.

### Tests — core 1.0.0-rc21 (2026-11-09)
- e2e `parity.spec.ts` "context menu scroll close": right-click a row of a virtual-scroll tree, scroll the tree body so
  the row moves → the context menu closes (core rc21 `openMenu()` anchors a point menu's scroll close to the clicked
  row, not the host; on rc20 / rc21-pre.4 the menu stayed open).

### Changed — BREAKING — core 1.0.0-rc20 (2026-11-08)
- `@keenmate/web-components-core` ^1.0.0-rc18 → ^1.0.0-rc20 (rc19 + rc20).
- **The element's `update(props)` is gone from the public API** — it is core's protected hook now (rulebook
  C-CA-14), with no alias. Write several inputs at once with core's **`el.setAttributes(props)`** (config keys or
  attribute names; one validated batch, one engine update; returns the refused values, each also fires
  `input-rejected`). The old public `update()` bypassed the input pipeline — no validation, and `this.config` never
  saw the values, so the next unrelated write (or a responsive re-run) sent the previous `nodes` again and the tree
  reloaded them. `WebTreeView.update()` (the engine wrapper) is unchanged. `examples-performance.html`,
  `docs/usage.md` and `docs/parity.md` follow.
- **The custom-CSS `<style>` class is `wtv-custom-styles`** (was `tv-custom-styles`; the page layer's is
  `wtv-custom-styles--page`) — core `createCustomStyles()` writes it. Page code that queried the old class renames
  the selector.
- **`drag-drop-mode` takes only `none | self | cross | both`** (core `toEnum`, was free text): another value warns,
  fires `input-rejected` and keeps the previous mode (it was accepted silently and acted as `none`).
- **`null` is refused on `dragDropMode`, `flatIndentSize` and `virtualScrollContainerHeight`** (warn +
  `input-rejected`, the previous value stays): they have concrete defaults, and core's rule is that
  `el.x = undefined` or removing the attribute resets an input to its default; `null` is a value only on a nullable
  input. `TreeViewConfig.flatIndentSize` / `virtualScrollContainerHeight` are typed `string | number` (no `null`;
  a number means px, as `dropZoneMaxWidth`).
- **Enum getters read their real default when unset** (they read `null`): `clickBehavior` `'expand-and-focus'`,
  `tooltipPlacement` `'top-start'`, `iconSet` `'chevron'`, `toggleIconMode` `'rotate'`, `dragDropMode` `'none'`,
  `dropZoneMode` `'glow'`, `dropZoneLayout` `'around'`, `rangeSelectionMode` `'visual'`, `selectionMode` `'single'`,
  `checkboxMode` `'independent'`, `cascadeCheckPolicy` `'rolled-up'` — the values the engine already applied; the CEM
  documents them. A default is never reflected (no `icon-set="chevron"` appears on the host).

### Added — core 1.0.0-rc20 (2026-11-08)

- **Typed input properties for TypeScript.** Every input is now a typed property on `WebTreeViewElement`
  (`el.dropZoneMaxWidth = 120`, `el.dragDropMode = 'both'`; a typo or a wrong enum value is a compile
  error). New exported type `TreeViewElementConfig` — the input-table rows (the engine config minus its
  engine-only members, plus `customStyles` / `getCustomStylesCallback`), merged into the element class
  as core's `docs/usage.md` prescribes (rulebook C-CA-16).
- **Page-wide custom CSS** (core rc19 `createCustomStyles()`): `window.components['web-treeview'].customStyles =
  "@import url('/css/tree.css');"` styles every tree on the page, `.getCustomStylesCallback(ctx)` computes it per
  tree from its context; assigning either updates live trees. It sits in its own `<style>` before the instance's,
  so a tree still overrides it.
- **`custom-styles` attribute / `customStyles` property** — a CSS string for the instance layer, the declarative twin
  of `getCustomStylesCallback` (which wins when both are set), as in web-multiselect.
- `docs/theming.md` "Custom CSS (shadow root)", a README "Styling" paragraph.
- **`disabled` / `readonly` attributes (`isDisabled` / `isReadonly`, both reflect)** — core SPEC §6.4: every
  data-input component has the pair. `disabled` = native form-control semantics: no user interaction (check, select,
  expand / collapse, drag, drop, clipboard, context menu, keyboard), out of the tab order, `aria-disabled="true"`,
  dimmed through the new `--wtv-disabled-tree-opacity` (→ `--wtv-disabled-opacity` → `--base-disabled-opacity`); an
  open context menu / full-label popover closes. `readonly` = the user can't change the data (no check, drag, drop,
  cut / paste / delete; the built-in `cut` / `paste` / `delete` / `sort*` menu items are greyed out) while the tree
  stays focusable and navigable (keyboard, expand / collapse, selection, copy). Calls from code work under both. A
  disabled or read-only tree never arms for `highlight-on-page-drag`. Typed on `TreeViewConfig` /
  `TreeViewElementConfig`.

### Changed — core 1.0.0-rc20 (2026-11-08)
- **The full-label popover (`node-title-overflow="info"`) closes on a scroll that moves its row** — core
  `createPopover({ shouldCloseOnScroll: true })` replaces the renderer's own tree-body scroll listener: a scroll of
  the tree body, of a wrapper around the tree or of the page closes it; a scroll inside the popover (or of an
  unrelated scroller) doesn't. Before, only a tree-body scroll closed it.
- **An outside click closes the popover when the click ends** (core rc19 overlay tree), not at `pointerdown`; a
  keyboard "click" closes nothing. Its `onClose` also reports `'api'` for a programmatic close, which the
  renderer ignores (it cleared its state first).
- **`flat-indent-size` and `virtual-scroll-container-height` are CSS lengths** (core `toCssLength`, were free text):
  a bare number means pixels (`flat-indent-size="20"` → `20px`; it produced an invalid `calc()`, so the indent was
  lost), an invalid value warns + `input-rejected`. `flatIndentSize` reads `var(--wtv-indent-size)` by default.
- `theme-source="closest"` follows a section that gets its theme after the tree connected (core rc19).
- **The context menu closes on scroll by core's popover rule** (core rc20 `openMenu()`): only a scroll that moves the
  tree (its body, a scroller around it, the page) closes it, never a scroll inside the menu, an unrelated scroller
  (a log panel auto-scrolling) or a bare mouse wheel.
- The full-label popover also closes when its row leaves the page while it is open (a virtual-scroll re-render; core
  rc20 `'reference-removed'`).

### Fixed — core 1.0.0-rc20 review (2026-11-08)
- **A click on a node checkbox closes the full-label popover again** — the tree stops that click's propagation,
  so on core rc19 the outside-click router never saw it and the popover stayed open (core rc20 also sees the
  click on the way down).
- **`virtual-scroll-container-height` in `rem` / `vh` renders a full window** — the window maths used
  `parseFloat('30rem')` = 30 px, so only a row or two plus overscan were rendered in a ~480 px viewport. The
  renderer now reports the measured viewport height (also on resize); a bare px value is still read before the
  first measurement.
- **Safari: a search jump into a branch that is still rendering reaches its row** — `scrollToPath` (search
  navigation) waits for a running progressive render (up to ~1 s) before it scrolls: WebKit cancels a smooth
  scroll whose content changes mid-glide, so the container stopped short and the row stayed off-screen.
- **A tree with `highlight-on-page-drag` and no `drag-drop-mode` is no longer armed by a page drag** — the mode
  defaulted to `null`, which the arming check (`!== 'none'`) read as enabled while the engine treated it as `none`;
  the `'none'` default fixes it.
- An `@import` in the custom CSS whose URL contains a `"` no longer throws (core compares hrefs instead of
  building a selector from the URL), and the head `<link>` it adds is removed when the last tree stops importing it (it leaked on
  `destroy()`).

### Internal — core 1.0.0-rc20 (2026-11-08)
- The hand-rolled custom-style slot and its document-head `<link>` hoist (`#applyCustomStyles`) are replaced by core
  `createCustomStyles()`, adopted as core's `docs/usage.md` shows (created on the first build, which writes both
  layers; refreshed on later builds and on a `customStyles` / `getCustomStylesCallback` change; destroyed in
  `destroyCallback()`); core links each `@import` in the head itself, so IC01's FontAwesome icons still render in
  Chromium. A batch of only element-side keys (custom styles, `highlight-on-page-drag`) no longer resends the
  engine config.
- The tag is defined only by core's `registerComponent()` in the package entry; `src/web-component.ts` drops its
  guarded self-`define` (the rulebook's component detection reads `registerComponent(` now).
- `custom-elements-manifest.config.mjs` folds CRLF to LF in every manifest string and sorts the modules by path (the analyzer's order varied between runs), so a Windows checkout
  (`core.autocrlf`) and a Linux one generate the same `custom-elements.json` / `web-types.json` / VS Code data;
  `npm run build` leaves the tree clean. The manifests are regenerated (descriptions lose their `\r\n` escapes).
- IC01 (examples-icons) demos both custom-CSS layers: the page-wide `window.components['web-treeview'].customStyles`
  holds the FontAwesome `@import`, the tree's `custom-styles` attribute overrides it; the custom-layout API table
  lists `customStyles` and the page layer. examples-theming and examples-responsive use kit classes for their
  layout (`grid-2`, `card-grid`, `control-row` / `control-group`, `form-text`).
- `VALIDATION-NOTES.md` records the doctor false positives C-CSS-8 / C-BV-1 (relative colour syntax) and
  C-BV-3 / C-BV-6 (input variables, `--base-*` read by core's menu); `kmwc doctor` is down to the three `[ports]`
  errors of another repo (web-component-framework-test sits on 12300).
- e2e: `dropZoneMaxWidth = 90`, the popover closing on a checkbox click / a tree-body scroll / a page scroll and
  staying open on a scroll inside it, page-wide and instance custom CSS (+ the shared head `<link>`), enum
  defaults, `drag-drop-mode` rejection, the `tooltip-delay` / `drop-zone-start` converters, `setAttributes({ nodes })`, CSS-length `flat-indent-size`, a `25rem`
  virtual viewport and `theme-source="closest"` following a section themed later. WebKit on Windows skips the native HTML5 drag-and-drop tests that need a drop (Playwright WebKit there
  delivers no `drop` for a mouse-driven drag; Linux / macOS WebKit run them) and the synthetic touch specs (WebKit has no `Touch` constructor, also with
  `hasTouch` + `isMobile`); Chromium and Firefox run them. The e2e fixture ignores WebKit's benign
  "ResizeObserver loop" notice (WebKit only; Chromium / Firefox still fail on it). A test guards that `update()` /
  `reinit()` / `connect()` … stay `protected` in `custom-elements.json`.
- The dev server and the e2e `baseURL` use `127.0.0.1` (as base-css-variables): Vite's `localhost` can bind `::1`
  only, and Firefox then sometimes got `NS_ERROR_CONNECTION_REFUSED`.
- `src/logger.ts` header: core vendors its own `loglevel` port (no package dependency).
- Example pages use only devkit kit classes (drag-drop no longer redefines `.controls`; context-menu, custom-layout,
  performance, tree-editor and interaction drop their page-local layout / status classes); the performance page
  batches through `setAttributes()`.

### Changed — BREAKING — core 1.0.0-rc18 (2026-11-04)
- `@keenmate/web-components-core` ^1.0.0-rc17 → ^1.0.0-rc18.
- **The re-exported menu-divider factory is `createMenuDivider(text?)`** (was `menuDivider`) — core's `create`
  = factory prefix. App code building `getContextMenuItemsCallback` entries with it renames the import; the
  plain `{ divider: true, text? }` form is unchanged.
- **The default loader's class is `.wtv__loader`** (was `.wtv-loader`) — core now draws
  `<span class="<prefix>__loader">`. Page CSS (or `getCustomStylesCallback` styles) that targeted `.wtv-loader`
  / `.wtv__loading-overlay .wtv-loader` stops matching; rename the selector. The `--wtv-loader-*` tokens and
  the `wtv-loader-spin` keyframes keep their names. `VALIDATION-NOTES.md` drops the C-NC-8 / C-CSS-7
  `.wtv-loader` deviation (the class is BEM now).
- **The page-wide loader hook is `window.components.renderLoadingCallback`** (was `renderLoaderCallback`) —
  the same name as the instance `renderLoadingCallback`. Docs, JSDoc and e2e follow.
- **`drop-zone-max-width` / `dropZoneMaxWidth` is a CSS length** (core `toCssLength`, was an integer): the value
  only lands in the `--drop-zone-max-width` variable, so `8rem` / `30%` / `calc(…)` work now. A number means
  pixels on both paths (`drop-zone-max-width="90"` / `el.dropZoneMaxWidth = 90` → `'90px'`; the property path
  takes numbers again since core rc19); a string is any CSS length. The getter / engine config reads `'120px'`
  by default (was `120`). `TreeViewConfig.dropZoneMaxWidth` is `string | number`.
- **Pixel attributes are parsed strictly** (core `toInt` / `toFloat`): `tooltip-offset`, `context-menu-x-offset`,
  `context-menu-y-offset` (integers) and `virtual-scroll-item-height` (a number) take a bare number of pixels —
  the tree does arithmetic with them. `"24px"`, `"8.5"` on an integer input, `"1e3"` now warn and keep the
  previous value instead of being truncated to a number.
- Core behaviour that reaches the element: `el.x = undefined` resets an input to its default (it used to warn);
  text inputs (`search-term`, `*-class`, …) accept an assigned `''` like the empty attribute; `toEnum` attributes match case-insensitively (`theme="DARK"`); every
  refused write also fires the new **`input-rejected`** event (`onInputRejected` twin); instance `debug` / `trace`
  log lines print through `console.log`; log levels coalesce element → type → page (`el.disableLogging()` silences
  the element, `el.resetLogging()` clears it); `window.components.motion` is written once on `<html data-motion>`
  instead of on each `auto` host. See core's 1.0.0-rc18 CHANGELOG.
- The `node-title-overflow="info"` full-label popover joins core's overlay tree (`createPopover({
  shouldCloseOnEscape, shouldCloseOnOutsideClick, onClose })`): the renderer's own document `pointerdown` /
  `keydown` listeners are gone. Escape closes one level at a time (a context menu opened over it closes
  first) and puts focus back on the info button if focus was in the popover; Escape is consumed by the
  popover, so it no longer also cancels a pending cut in the same press.

### Fixed / Added — core 1.0.0-rc18 review (2026-11-05)
- **The drop-zone icon stops bobbing under a page-wide or section `motion="none"`** — core rc18 writes the page
  level on `<html data-motion>` instead of each host, so the old `:host([data-motion="none"])` rule only caught
  the tree's own `motion`. The bob's loop length now follows `--wtv-transition-slow` (0.3s → 1.1s), so the
  element, a `data-motion` section, `window.components.motion` and the OS reduced-motion setting all stop it;
  `snappy` / `smooth` speed it up / slow it down like every other transition.
- **A lazy context-menu submenu's loading row shows `labels.loading`** — the tree passes its label to core's
  `openMenu({ labels: { loading } })` (was core's default `…`).
- **`resetLogging()` is exported** (core rc18) and `setCategoryLevel(category, null)` clears one category: the
  tree's own levels go away and it follows the page-wide level (else `warn`).

### Internal — core 1.0.0-rc18 (2026-11-04)
- The context menu passes core's renamed `openMenu` options: `onClose` (was `closeCallback`),
  `renderItemCallback` / `renderMenuCallback` (were `renderItem` / `renderMenu`). The element's
  `renderContextMenuItemCallback` / `renderContextMenuCallback` are unchanged.
- `theme` uses `toEnum(…, { isNullable: true })` (was `shouldNullOnInvalid`); same behaviour.
- CEM: `custom-elements-manifest.config.mjs` no longer excludes `src/index.ts` (core's `blissAnalyzerConfig()`
  default now analyzes it — `registerComponent()` runs there). `custom-elements.json` / `web-types.json` / VS Code
  data regenerated: they list `BlissElement`'s API on the element (`release`, `destroy`, `isDestroyed`, `whenReady`,
  `isReady`, `whenSettled`, `flush`, `setAttributes`, `batch`, `enableLogging` / `disableLogging` / `resetLogging`,
  `form`, `validity`, `checkValidity()`, …) and the `input-rejected` event; enum attributes without a default
  read `… | null`, boolean attributes carry their default. `docs/usage.md` lists `input-rejected` and the
  log-level precedence.
- e2e `nav-api` scroll-behavior specs: core's `scrollIntoContainer()` with no container now scrolls the page
  with `window.scrollTo` (only when the row is off-screen) instead of `scrollIntoView()`; the spy follows.
  `drag-visuals` covers `drop-zone-max-width="8rem"`; `parity` covers the info popover's outside-press close.

### Internal — devkit 1.0.0-rc11 (2026-11-07)
- `@keenmate/web-components-devkit` ^1.0.0-rc10 → ^1.0.0-rc11: every example page now ends with the devkit
  footer (Keenmate | GitHub | devkit version), as the index did. No generated file changes.

### Internal — devkit 1.0.0-rc10 (2026-11-05)
- `@keenmate/web-components-devkit` ^1.0.0-rc09 → ^1.0.0-rc10; `kmwc sync` refreshes the CLAUDE.md devkit
  block. Doctor now runs the variable-manifest check itself, so the core `--base-accent-color` read below
  shows in `kmwc doctor` too, until a core release with core's fix (d3e2e52).
- CM02's context-menu chips (the role avatar on "Profile", the invoice count) carry `data-kmwc-fixed-colors`:
  `renderContextMenuItemCallback` draws them inside the tree's shadow root, where page CSS can't reach, so
  their white-on-role-colour `style="…"` is fixed on purpose.

### Internal — devkit 1.0.0-rc09 (2026-11-04)
- `@keenmate/web-components-devkit` ^1.0.0-rc06 → ^1.0.0-rc09; `kmwc sync` adds the `check:pages` script and
  `make check-pages`, and the CLAUDE.md devkit block's notes on page colours and `check-pages`.
- Fixed-colour demos are marked for doctor's hard-coded-colour check: the CL06 iOS-Files mockup
  (custom-layout) and the TH02 preset gallery (theming) each sit in a `<style data-kmwc-fixed-colors>` block,
  and the gallery's per-card tree frames moved from `style="…"` attributes into that block.
- `kmwc.rulebook.skippedChecks: ["responsive-overlay"]` is gone: the rulebook's overlay gate (fixed
  2026-11-04) no longer reads the tooltip / drag ghost / `::after` glyph as panels and skips the suite
  itself. `VALIDATION-NOTES.md` keeps D-RO-1 = B and drops the stale C-NC-3 script-bug remark.
- `check:vars` reads core's menu styles too (`kmwc.cssVariables.sources` lists
  `@keenmate/web-components-core/dist/menu/styles.js`): the context menu core renders inside the tree reads
  `--base-dropdown-bg` / `-border` / `-box-shadow`, which the manifest already listed, and
  `--base-line-height-normal`, now listed. It also reads `--base-accent-color`, which isn't in the
  `--base-*` contract. That one is core's to fix, so check:vars still reports it.

### Changed — rulebook pass (2026-11-03)
- **The expanded toggle's state class is `.wtv__toggle-icon--expanded`** (was the bare `.expanded`). Custom
  styles injected through `getCustomStylesCallback` that targeted `.wtv__toggle-icon.expanded` must follow.
- New tokens: `--wtv-node-info-reveal-box-shadow` (the full-label popover, ← `--base-shadow-lg`) and
  `--wtv-drag-over-glow-bg` (the drag-over row overlay); `--wtv-icon-info` is now declared on `:host` in
  `variables.css` instead of on `.wtv__node-info`. The popover's `max-width` uses `90dvw`.
- Engine / renderer config (exported types, not the element surface): `renderStartCallback` /
  `renderProgressCallback` / `renderCompleteCallback` → `onRenderStart` / `onRenderProgress` /
  `onRenderComplete`, `containerResizeCallback` → `onContainerResize`, and `TreeEngineSnapshot.contextMenuVisible`
  → `isContextMenuVisible`. The element / facade options were already `on*`.
- `VALIDATION-NOTES.md` records `SelectionModifiers.ctrl/shift`, core's `.wtv-loader` and the
  not-applicable responsive-overlay suite (`kmwc.rulebook.skippedChecks`).

### Internal — examples site on @keenmate/web-components-devkit (2026-11-03)
- The 14 example pages are devkit fragment pages and `index.html` renders from the page registry
  (`renderExamplesIndex`); the devkit adds the header, chapter nav, copy-links, theme switch (light / dark /
  auto — every page is a dark-mode smoke test) and Ctrl+K chapter search. The local copies
  `examples-shared.css`, `examples-chapter-nav.js`, `examples-copy-link.js`, `examples-controls-store.js`
  and `plausible-snippet.html` are gone; saved demo controls keep their storage keys.
- `vite.config.ts` / `playwright.config.ts` use the devkit presets; the library output is unchanged
  (`dist/web-treeview.js` / `.umd.js` / `web-treeview.css`, UMD global `WebTreeView`, rolled-up `.d.ts`).
- Dev server moves to port **12300** (was 21111), the examples image to 12310 — the registry's port block.
- Dockerfile, nginx.conf, Makefile and the CLAUDE.md devkit block are generated by `kmwc sync`; the image
  builds the static site with `npm run build:examples`. Analytics now use the treeview site's own Plausible id
  (the old snippet borrowed web-multiselect's). New scripts: `build:examples`, `preview:examples`,
  `check:vars`, `doctor`. Repo-only Make targets live in `Makefile.local`.
- Example pages fit a 320px phone (iOS-Files mockup, theme gallery, colour rows); key hints use `<kbd>`.
- `component-variables.manifest.json` lists the drop-placeholder `-accent`, `-bg-armed`,
  `-border-color-armed`, `-border-style-hover`, `-icon` and `-icon-size` tokens.

## [2.0.0-rc06] - 2026-11-03 [PUBLISHED]

_The first rc06 (2026-10-08) never reached npm; its changes are folded in below._

### Added — motion level (core rc17, 2026-11-03)

- **`motion="auto | none | snappy | smooth"`** (core-declared on every KeenMate element), the
  page-wide `window.components.motion` and `data-motion` ancestors reach the tree: every
  `--wtv-transition-*` / `--wtv-scroll-behavior` already reads `--base-duration-*` /
  `--base-scroll-behavior`, which core's presets set. `none` also stops the drop-zone icon bob. The
  OS reduced-motion setting wins over every level. e2e `motion.spec.ts`.

### Changed — core ^1.0.0-rc17, base-css-variables ^2.0.0-rc08 (2026-11-03)

- Requires `@keenmate/web-components-core` ^1.0.0-rc17 (its `scrollIntoContainer` option is now
  `shouldRevealContainer`; the tree's public option already had that name) and
  `@keenmate/base-css-variables` ^2.0.0-rc08 (motion presets). `check:contract` also scans `docs`,
  `test` and the README; the theming page's demo panels fall back to the contract's defaults /
  formulas (C2 / C3).

### Added — `beforeScrollCallback`, `shouldRevealContainer` (2026-11-02)

- **`beforeScrollCallback(ctx)`** — runs before the tree scrolls a node into view on its own:
  `ctx = { node, path, source: 'keyboard' | 'scroll-to-path' | 'paste', container, options, controller,
  element }` (`container` = the scroll container around the row, `null` = the page; `options` =
  `TreeViewScrollOptions { block, inline, behavior, shouldRevealContainer }`). Return `false` to skip
  the scroll (`scrollToPath` still resolves `true`), a partial to replace the defaults. Synchronous
  (core `runBeforeCallbackSync`), runs before virtual scroll's index scroll too. No event. New types
  `TreeViewBeforeScrollContext`, `TreeViewScrollOptions`, `TreeViewScrollSource`. Demo SF04; e2e
  `before-scroll.spec.ts`.
- **`scrollToPath` option `shouldRevealContainer`** (default `true`): first scrolls the page to the
  tree's scroll container when it isn't fully visible.

### Changed — scrolling goes through core (2026-11-02)

- **Requires `@keenmate/web-components-core` ^1.0.0-rc16** (was a local `file:` link). Keyboard moves,
  `scrollToPath` and the paste reveal scroll with core's `scrollIntoContainer`: only the row's scroll
  container moves (the tree's own or a wrapper around the element — never the page), honouring
  `scroll-padding` / `scroll-margin`; nothing moves → no `scrollTo()` call. Defaults per source:
  keyboard `nearest` + instant; `scrollToPath` `center` + `--wtv-scroll-behavior`; paste `nearest` +
  the token.
- **With no scroll container the page gets the requested `block`**: a `center` jump (`scrollToPath`)
  now centres the row in the window, where before the page only moved as far as needed.

### Added — `highlight-on-page-drag` (2026-11-02)

- **`shouldHighlightOnPageDrag`** (`highlight-on-page-drag`) — same option, names and states as
  web-dropzone: while a tree NODE is dragged anywhere over the page, the host gets the `armed`
  attribute + `:state(armed)` (read-only `el.isArmed`) and an empty tree shows its drop zone at
  once (`--wtv-drop-placeholder-bg-armed` / `--wtv-drop-placeholder-border-color-armed`); the zone
  under the pointer keeps the engaged look. Ends on drop anywhere, leaving the window, Escape /
  `dragend`, a stalled `dragover` heartbeat, or disconnect. Never armed with
  `drag-drop-mode="none"`. One shared page listener (`src/page-node-drag.ts`). DD01 toggle; e2e
  `highlight-on-page-drag.spec.ts`.

### Changed — empty drop zone look (2026-11-02)

- Icon above "Drop here" (`--wtv-drop-placeholder-icon` / `-icon-size`, a mask in the accent; it
  bobs while a drag is over the zone, off under reduced motion), thinner dashed border
  (`--wtv-drop-placeholder-accent` drives it), calmer resting tint; the engaged state drops the 4px
  halo ring for a spotlight background (`--base-drop-target-bg-active` → `-bg`), the standard
  elevation (`--base-shadow-lg`) + an inner glow in the accent, and a thin solid border
  (`--wtv-drop-placeholder-border-style-hover`).

### Fixed (2026-11-02)

- **Empty drop zone stuck engaged** after leaving it downwards then sideways: the leave was decided
  by a rect check on whole-pixel event coordinates, so a fractional bottom edge measured "inside".
  Now decided by the dragleave `relatedTarget` (rect only as the fallback), measured on the zone.
- `examples-performance.html`: `nodes` input (was the pre-rename `data` → empty tree), the
  Expand / Collapse All buttons, the `Generate: undefinedms` log.

### Changed — LTree path index (2026-11-01, BREAKING)

- `LTreeNode.children` is an ordered array (was a `Record` keyed by path segment); paths resolve
  through an internal path → node index. A node whose `parentPath` is null / '' / its own path is
  top-level whatever its path, so a window cut from a bigger ltree (`1.20.302` without `1` /
  `1.20`) renders with its real paths — map `parentPathMember`. Levels count from the parent, so
  `expandLevel` works in a window. `test/offset-root.html`.

### Added (responsive rules, core SPEC §6.7, 2026-10-30)

- **Responsive rules** (from core rc15): `window.components.responsive` / `responsiveCallback`,
  `window.components['web-treeview'].responsive` / `responsiveCallback` and the instance `responsive`
  (JSON attribute) / `responsiveCallback` set a partial config per `device` class (capability) and / or
  window-width `breakpoint`, e.g. `{ device: { mobile: { expandLevel: 1 } }, breakpoint: { mobile: { … } } }`
  (core rc15 axes shape; own widths / combinations go in a `responsiveCallback`). Instance attributes / properties beat page rules; instance rules beat
  everything. New typed aliases **`TreeViewResponsiveMap<T>`** / **`TreeViewResponsiveCallback<T>`**
  (core `ResponsiveMap` / `ResponsiveCallback` over `TreeViewConfig<T>`). README "Responsive rules";
  e2e `responsive-rules.spec.ts`.

### Changed (visual) — drop-target tokens (base-css-variables 2.0.0-rc06, 2026-10-29)

- **Drop targets are green (the contract's drop-target tokens), no longer the primary tint**: the drag-over row
  `--wtv-drag-over-bg` → `var(--base-drop-target-bg, var(--wtv-drop-valid-bg))` (was `--base-primary-bg-subtle`);
  the row accepting the drop `--wtv-drag-over-highlight-bg` → `--base-drop-target-bg-active` (then
  `--base-success-bg-subtle-hover`); `--wtv-drag-over-border`, `--wtv-drag-over-highlight-border` and
  `--wtv-drop-placeholder-border` / `-color` / `-border-color-hover` → `--base-drop-target-border-color` (then
  `--wtv-success-color`; were accent); the empty-tree drop placeholder idle = `--wtv-drag-over-bg`, engaged
  `--wtv-drop-placeholder-bg-hover` = `--wtv-drag-over-highlight-bg` (was accent 28%); the drag-over glow / placeholder
  glow follow the border colour. A refused drop keeps the danger tint (`--wtv-drop-invalid-*`). Token names unchanged;
  `component-variables.manifest.json` lists the three `--base-drop-target-*` reads.

### Changed — BREAKING (loader sizes + base scroll / indent tokens, 2026-10-29)

- **`--wtv-node-loader-size` → `--wtv-loader-inline-size`** (`calc(var(--wtv-loader-size) * 0.75)`, was a
  fixed `0.9em`); new **`--wtv-loader-overlay-size`** (`× 2`) sizes the `isLoading` overlay loader (was the
  1.25em `--wtv-loader-size`). Same names as svelte-treeview.
- **`--wtv-scroll-behavior`** (`var(--base-scroll-behavior, smooth)`; `auto` under reduced motion): the default
  `behavior` of programmatic jumps — `scrollToPath` (was a hard-coded `'smooth'`) and the paste reveal. An explicit
  `behavior` always wins. **Keyboard moves** (arrows, PageUp/Down, Home/End, Shift range moves — virtual scroll
  included) **always scroll instantly** (`'auto'`), so a held key never lags behind a smooth animation (KeenMate
  rule, 2026-10-29).
- **`--wtv-indent-size`** reads the contract's unitless multiplier: `calc(var(--base-tree-indent, 1.6) *
  var(--wtv-rem))` — still 16px by default.
- Requires `@keenmate/base-css-variables` ^2.0.0-rc06 (`--base-scroll-behavior` / `--base-tree-indent`).

### Changed — BREAKING (shared loader, core SPEC §12.14, 2026-10-29)

- **`renderLoadingCallback` ctx is core's `LoaderRenderContext`**: `{ component, context, containerElement,
  element, label }` (`context: 'overlay'`, `label` = `labels.loading`; no `controller` — was
  `ContainerRenderContext`). The hook may return a cleanup, run when the loader is removed. It beats the new
  page-wide **`window.components.renderLoaderCallback`** (one hook for every KeenMate component); neither set →
  the default `<span class="wtv-loader">`. Types `LoaderRenderContext` / `RenderLoaderCallback` re-exported.
- The overlay loader is drawn only while `isLoading` (core `renderLoader`) and removed after — the overlay's
  `role="status"` / `aria-label` are present while loading only; a hook's nodes are removed when loading ends.
- **CSS tokens**: `--wtv-spinner-duration` / `-size` / `-track` / `-color` and `--wtv-expand-spinner-size` /
  `-width` / `-track` / `-color` removed → `--wtv-loader-icon` / `-rotate` / `-duration` / `-size` (→
  `--base-loader-*`), `--wtv-loader-color` (= accent) (per-node / overlay sizes: see the entry above). The overlay and the per-node toggle draw the shared loader shape (a `currentColor` mask) instead of
  the border ring; `.wtv__loading-spinner` is gone (`.wtv-loader`). Under reduced motion the loader slows
  (the contract's `--base-loader-duration: 1.5s`), never stops.
- Requires `@keenmate/base-css-variables` ^2.0.0-rc06 (the `--base-loader-*` contract).

### Added (custom menu renderer, 2026-10-29)

- **`activateMenuItem(item, ctx, trigger?, event?)`** on the element and `el.controller` (was
  private): a `renderContextMenuCallback` runs an item through the built-in menu's path —
  `beforeActionCallback` (`false` vetoes) → item `onClick` → built-in action → `action` event.
  Resolves `false` when cancelled. Same signature as svelte-treeview's.
- **`renderContextMenuCallback` ctx `entries`**: the resolved top level of
  `getContextMenuItemsCallback` (built-in names → items with their texts / state, hidden items
  dropped, dividers collapsed — `ResolvedMenuEntry[]`).
- Exports `getMenuChildren` and the `ResolvedMenuEntry` type (submenus in a custom renderer).

### Changed — BREAKING (event semantics + keyboard = svelte-treeview, 2026-10-29)

- **Assigning a state set is silent.** `el.expandedPaths = …` / `el.selectedPaths = …` /
  `el.checkedPaths = …` (also the values held before the first build and replayed after it)
  fire no `expanded-change` / `selection-change` / `checked-change` / `focus-change` /
  `tree-change` — a restore, not a user change (svelte's bound sets are silent too). The methods
  (`expandNodes`, `selectNodes`, `checkNodes`, `clearSelection`, …) and user interaction keep
  firing unless `{ isSilent: true }`. `selectedPaths` without checkboxes still mirrors into
  `checkedPaths` (silently).
- **`tree-change` = data / structure changes only**: add / insert / update / move / remove,
  `applyChanges`, add / insert / replace / `removeBranch`, paste, drop, duplicate, sort — one event
  per change (a compound op such as a multi-node drop fires once), on the microtask after it. It no
  longer fires for expand / collapse / select / check / focus, nor for loading `nodes`. Listen to
  `expanded-change` / `selection-change` / `checked-change` / `focus-change` for those.
- **`expanded-change` from the expand / collapse methods is synchronous** (toggle, keyboard,
  `expandNodes` / `collapseNodes` / `expandAll` / `collapseAll`): it fires right after the change,
  after that call's `node-expand` / `node-collapse` (was: the next microtask). Changes caused by
  data mutations still follow on the next microtask.
- **Keyboard (WAI-ARIA)**: `Enter` expands / collapses the focused node; **`Space` no longer
  expands** — it toggles the focused node's checkbox when checkboxes are shown, otherwise toggles
  it in the selection (`multiple` mode) / selects it (`single` mode).

### Changed — BREAKING (theming: one token list with svelte-treeview, motion, 2026-10-29)

- **CSS variables renamed** so web-treeview and svelte-treeview share ONE token list (only the
  prefix differs; `docs/parity.md` → CSS variables) and names state their type like the
  `--base-*` contract (`-color`, `-bg`, `-border`, `-outline`, `-box-shadow`; state last:
  `-bg-hover`, `-bg-active`):

  | Was | Now |
  |-----|-----|
  | `--wtv-text-color` | `--wtv-text-color-1` |
  | `--wtv-text-color-2` | `--wtv-text-color-3` |
  | `--wtv-bg-color` | `--wtv-main-bg` |
  | `--wtv-light-bg` | `--wtv-elevated-bg` |
  | `--wtv-column-width` | `--wtv-toggle-icon-width` |
  | `--wtv-toggle-color` | `--wtv-toggle-icon-color` |
  | `--wtv-transition-speed` | `--wtv-transition-normal` |
  | `--wtv-selected-text` | `--wtv-selected-text-color` |
  | `--wtv-selected-ring` | `--wtv-selected-outline` |
  | `--wtv-focused-text` | `--wtv-focused-text-color` |
  | `--wtv-focused-ring` | `--wtv-focused-outline` |
  | `--wtv-selected-fill-color` | `--wtv-selected-fill-text-color` |
  | `--wtv-checkbox-focus-ring` | `--wtv-checkbox-focus-box-shadow` |
  | `--wtv-glow-before-color` | `--wtv-drop-glow-before-color` |
  | `--wtv-glow-after-color` | `--wtv-drop-glow-after-color` |
  | `--wtv-glow-child-color` | `--wtv-drop-glow-child-color` |
  | `--wtv-glow-before-bg` | `--wtv-drop-zone-before-bg` |
  | `--wtv-glow-after-bg` | `--wtv-drop-zone-after-bg` |
  | `--wtv-glow-child-bg` | `--wtv-drop-zone-child-bg` |
  | `--wtv-glow-before-bg-active` | `--wtv-drop-zone-before-bg-active` |
  | `--wtv-glow-after-bg-active` | `--wtv-drop-zone-after-bg-active` |
  | `--wtv-glow-child-bg-active` | `--wtv-drop-zone-child-bg-active` |
  | `--wtv-glow-before-color-active` | `--wtv-drop-zone-before-text-color-active` |
  | `--wtv-glow-after-color-active` | `--wtv-drop-zone-after-text-color-active` |
  | `--wtv-glow-child-color-active` | `--wtv-drop-zone-child-text-color-active` |
  | `--wtv-glow-before-shadow` | `--wtv-drop-zone-before-box-shadow-active` |
  | `--wtv-glow-after-shadow` | `--wtv-drop-zone-after-box-shadow-active` |
  | `--wtv-glow-child-shadow` | `--wtv-drop-zone-child-box-shadow-active` |
  | `--wtv-glow-before-text` | `--wtv-drop-zone-before-text-color` |
  | `--wtv-glow-after-text` | `--wtv-drop-zone-after-text-color` |
  | `--wtv-glow-child-text` | `--wtv-drop-zone-child-text-color` |
  | `--wtv-drag-over-glow-shadow` | `--wtv-drag-over-box-shadow` |
  | `--wtv-dragover-highlight-bg` | `--wtv-drag-over-highlight-bg` |
  | `--wtv-dragover-highlight-border` | `--wtv-drag-over-highlight-border` |
  | `--wtv-touch-ghost-shadow` | `--wtv-touch-ghost-box-shadow` |
  | `--wtv-scroll-highlight-shadow` | `--wtv-scroll-highlight-box-shadow` |
  | `--wtv-tooltip-color` | `--wtv-tooltip-text-color` |
  | `--wtv-tooltip-shadow` | `--wtv-tooltip-box-shadow` |
  | `--wtv-context-menu-shadow` | `--wtv-context-menu-box-shadow` |
  | `--wtv-context-menu-hover-color` | `--wtv-context-menu-text-color-hover` |
  | `--wtv-empty-zone-border` | `--wtv-drop-placeholder-border` |
  | `--wtv-empty-zone-bg` | `--wtv-drop-placeholder-bg` |
  | `--wtv-empty-zone-radius` | `--wtv-drop-placeholder-border-radius` |
  | `--wtv-empty-zone-hover-bg` | `--wtv-drop-placeholder-bg-hover` |
  | `--wtv-empty-zone-hover-border-color` | `--wtv-drop-placeholder-border-color-hover` |
  | `--wtv-empty-zone-hover-shadow` | `--wtv-drop-placeholder-box-shadow-hover` |
  | `--wtv-empty-zone-hover-scale` | `--wtv-drop-placeholder-scale-hover` |
  | `--wtv-node-info-reveal-color` | `--wtv-node-info-reveal-text-color` |

  Removed: `--wtv-icon-size` (unused).
- **Motion — only the contract's four speeds, CSS only.** `--wtv-transition-speed` is gone; the
  tree declares `--wtv-transition-fast | -normal | -medium | -slow` (→ `--base-duration-*`, 0.1 /
  0.15 / 0.25 / 0.3s) and `--wtv-ease-standard | -out | -in` (→ `--base-ease-*`); every
  transition and animation reads them. Turn motion off with `--wtv-transition-*: 0s` (this tree)
  or `--base-duration-*: 0s` (page-wide). Off-scale durations snapped toward faster: the
  drag-denied badge pop 0.22s → normal (0.15s); the drag-denied row tint no longer pulses
  (0.9s, infinite) — it fades in over `--wtv-transition-slow` (0.3s) and holds while the node is
  pressed. The loading spinners turn once per `--wtv-spinner-duration` (0.8s, a loop period,
  not on the duration scale).

### Added (theming, 2026-10-29)

- **`prefers-reduced-motion: reduce`** sets the four `--wtv-transition-*` to `0s` (the spinners
  keep turning — they show state).
- **`--wtv-disabled-opacity`** (→ `--base-disabled-opacity`, 0.65) — the disabled checkbox reads it.
- Tokens the svelte twin already had, now in both: `--wtv-node-border-radius`,
  `--wtv-toggle-icon-size`, `--wtv-toggle-icon-transition`, `--wtv-drop-glow-child-bg`,
  `--wtv-drop-glow-size`, `--wtv-drop-arrow-size | -position | -{before,after,child}-rotation |
  -{before,after,child}-image`, `--wtv-drop-zone-border-radius`, `--wtv-drop-placeholder-color`,
  `--wtv-drop-placeholder-min-height`, `--wtv-touch-ghost-text-color`, `--wtv-loading-color`;
  declared with contract defaults (were read-only with hard-coded colours):
  `--wtv-node-info-color | -color-hover | -bg-hover`, `--wtv-node-info-reveal-bg | -text-color |
  -border-color`, `--wtv-drag-denied-flash-bg`. Context menu: `--wtv-context-menu-shortcut-font-size`,
  `--wtv-context-menu-divider-label-color` (→ core's `--_km-menu-*`).
- The info button and the full-label popover now follow the theme (they had fixed GitHub-style
  colours); the popover's shadow is `--base-shadow-lg`.

### Changed — BREAKING (svelte-treeview parity, 2026-10-28)

- **`shouldUseInternalSearchIndex` / `use-internal-search-index` defaults to `true`** (was
  `false`) — `filterNodes` / `searchNodes` / `search-term` work out of the box (with
  `searchValueMember` / `getSearchValueCallback`). Set `use-internal-search-index="false"` to
  skip building the FlexSearch index. Changing it at runtime now rebuilds the index.
- **`scrollToPath(path, options)` options reworked:** `{ shouldExpandAncestors = true,
  shouldHighlight = false, behavior, block, inline }` — `behavior` / `block` / `inline` are the
  native `ScrollIntoViewOptions` (defaults smooth / center / nearest; `scrollIntoView` scrolls
  every scrollable ancestor, light-DOM wrappers included). Removed: `expand` (→
  `shouldExpandAncestors`), `highlight` (→ `shouldHighlight`, and the highlight is now **off by
  default**), `expandTarget`, `scrollOptions`, `containerScroll`, `containerElement`.
- **`expandIconClass` / `expand-icon-class` and `collapseIconClass` / `collapse-icon-class`
  removed** (were deprecated) — `icon-set` + `toggle-icon-mode` cover the disclosure glyph;
  `leaf-icon-class` stays.
- **`removeBranch` returns the exported `RemoveBranchResult`** (`{ success, count, error? }`,
  same shape as before) — exported next to `ReplaceBranchResult`.

### Added (svelte-treeview parity, 2026-10-28)

- **`refreshNode(path)`** (re-render a node whose data object changed in place) and
  **`refreshSiblings(parentPath)`** (re-sort one parent by the tree's rule), element + controller.
- **`isNodeDropAllowed(path)`** — evaluates `getIsDropAllowedCallback` → `isDropAllowedMember`
  (`false` for an unknown path).
- **`shouldAutoHandleMove` / `auto-handle-move`** (default `true`) on the element — `false`:
  a move drop doesn't mutate the tree, `node-drop` fires and the consumer moves the nodes.
- **`nodeTitleOverflow` / `node-title-overflow`**: `wrap` | `ellipsis` (default — the previous
  look) | `info` (ellipsis + a trailing info button on clipped rows that reveals the full label
  in a popover; `labels.showFullLabel` = its aria-label). CSS hooks `.wtv__node-info`,
  `.wtv__node-info-reveal`, `--wtv-icon-info`, `--wtv-node-info-*`.
- **`isRendering`** (read-only) + events **`render-start`**, **`render-progress`**,
  **`render-complete`** (`{ pending, processed }`; twins `onRenderStart` / `onRenderProgress` /
  `onRenderComplete`) around the progressive (batched) flat render.
- **`containerSize`** (read-only `{ width, height }`) + **`container-resize`** event
  (`{ size, deviceClass }`, twin `onContainerResize`).
- **`selectionAnchor`** (get / set — the Shift-range anchor) and **`toggleFocusedSelect()`**
  (Ctrl+click semantics on the focused node; multiple selection mode).
- **`initializeIndexCallback`** input (JS only): a factory for a custom FlexSearch `Index`.
- `TreeEventMap` gains `node-expand`, `node-collapse` and the new events.
- `filterNodes(term, searchOptions?)` / `searchNodes(term, searchOptions?)` on the element pass
  `searchOptions` through to FlexSearch (they were dropped).

### Changed — BREAKING (round 3, 2026-10-28)

- **`silent` → `isSilent`** in every options object (`TreeMutationOptions` on the
  select / check / focus mutators, `ExpandOptions`).
- **`isSilent` = no events / callbacks only — the tree always re-renders.** `expandNodes` /
  `collapseNodes` / `expandAll` / `collapseAll` with the flag used to skip the tree-changed
  notification, so the change didn't show until something else re-rendered.
- **Display-value sort is numeric-aware.** The last tie-break of the sibling rule
  (`sortCallback` → `orderMember` → display value) compares with
  `Intl.Collator(undefined, { numeric: true })` instead of `localeCompare` — "Item 2" now
  sorts before "Item 10". Applies to the input and every automatic re-sort.

### Added (round 3, 2026-10-28)

- **`isSortingEnabled` / `enable-sorting`** (default `true`). `false` = never auto-sort: the
  input order is kept, `addNode` / `addBranch` append, `insertNode` / `insertBranch` /
  `moveNode` / drop keep the exact position (with `orderMember` the order values are still
  computed between the neighbours, for persistence). Switching it back on re-sorts the tree.
- **`sortNodes(paths, options?)`** (the nodes' children, one level; `''` = the roots) and
  **`sortAll(paths?, options?)`** (whole subtrees; `null` / omitted = the whole tree), on the
  element and the controller; they sort with automatic sorting off too. **`SortOptions`**
  `{ compareCallback?: ({ a, b }) => number, direction?: 'asc' | 'desc', isSilent? }`
  (exported with `SortCompareContext` / `NodesReorderContext`).
- **`nodes-reorder` event** (`onNodesReorder` twin): with `orderMember`, a `compareCallback` or
  `direction: 'desc'` sort rewrites the sorted children's order values (10, 20, 30…) so the
  order survives the next automatic sort, and fires once per parent whose values changed —
  `{ parentPath, nodes, changes: [{ path, oldOrder, newOrder }] }`.
- **Context-menu built-ins `sort` / `sort-subtree` / `sort-all`** (selection targeting like
  the expand family) + labels `sort`, `sortSubtree`, `sortAll`.
- **`el.nodes` reads the live state** once built (core `getLiveValue`) — see the `data` →
  `nodes` entry below.
- Docs: usage.md "Sorting" — an exact before/after position needs `orderMember` or
  `enable-sorting="false"`; sorting only touches the affected parent's children.

### Changed — BREAKING (leftover naming decisions, 2026-10-28)

- **`data` → `nodes`.** The input is now **`el.nodes`** (`TreeViewConfig.nodes`);
  `getAllData()` is removed from the element and the controller — read
  **`el.nodes`** back: once built it returns the current state (every node's data in tree
  order, mutations included; also `el.controller.nodes`). `node.data`
  (your object on a node) is unchanged.
- **Boolean inputs (canonical L8 forms):** `isProgressiveRender` / `progressive-render` →
  **`isProgressiveRenderEnabled`** / **`enable-progressive-render`**; `isAccordionExpand` /
  `accordion-expand` → **`shouldExpandAsAccordion`** / **`expand-as-accordion`**.
- **Labels — empty states split.** The `labels` key `empty` is removed: **`noData`** ("No data")
  shows when the tree has no nodes at all, **`noResults`** ("No results found") when nodes
  exist but the search filter left none visible.
- **`displayValueFallback` / `display-value-fallback` removed** → **`labels.noDisplayValue`**
  (default "[N/A]"; `''` renders nothing).
- **New `labels.loading`** ("Loading…"): the `loading` overlay is now `role="status"` with this
  text as its `aria-label`.
- A `labels` value of `''` deliberately renders nothing; a missing / `undefined` key is the
  English default. All labels are inserted as text.
- **`ExpandOptions { isExclusive?, isSilent? }`** (exported type) for `expandNodes` /
  `collapseNodes` / `toggleNodeExpanded` / `expandAll` / `collapseAll` — was
  `{ exclusive?, noEmit? }`. `toggleNodeExpanded(path, options?)` now takes the options too.
  The first parameter of the family is `paths` (`string | string[]`; `expandAll` /
  `collapseAll`: `null` = the whole tree, paths = those nodes + all descendants).
- **Path sets are `string[]`:** `selectedPaths` / `checkedPaths` (element and controller) and
  the `selection-change` / `checked-change` detail `paths` are arrays (were `Set`). Use
  `.includes()` / `.length` instead of `.has()` / `.size`.
- **Mutations — add vs insert.** `applyChanges` operations: `'create'` → **`'add'`**
  (`{ parentPath, data, pathSegment? }`), `'delete'` → **`'remove'`**; `'update'` unchanged.
  `insertBranch(parentPath, data[])` → **`addBranch(parentPath, data[])`** (also on the
  `Ltree`); the name `insertBranch` now means the positioned insert below. The context-menu
  `delete` built-in (the user command) keeps its name.

### Added (2026-10-28)

- **`insertNode(targetPath, data, position)`** — one node `'before'` / `'after'` the target (as
  its sibling) or as its `'child'`, positioned like `moveNode` (with `orderMember`: an order
  value between the neighbours, else placed directly). Also the `applyChanges` operation
  **`{ operation: 'insert', targetPath, position, data }`**.
- **`insertBranch(targetPath, data[], position)`** — a batch next to / under the target; the
  block's top-level nodes keep their order from `data` (with `orderMember`: order values
  spread between the target and its neighbour).

- Context-menu built-ins **`expand-subtree`** / **`collapse-subtree`** (the targets and all
  descendants) and **`expand-all`** / **`collapse-all`** (whole tree), with labels
  `expandSubtree` / `collapseSubtree` / `expandAll` / `collapseAll`. `expand` / `collapse`
  now act on the whole selection when the clicked node is in it (same rule as copy / cut /
  delete).

### Changed — BREAKING (v2 naming unification, 2026-10-27)

One vocabulary across the KeenMate components (BlissFramework naming rules D-NC-13..27). No
aliases — rename on upgrade.

- **Ready marker is core's.** The host attribute `data-ready` (set one frame after
  construction) is gone; core `BlissElement` sets the **`ready`** attribute + `:state(ready)`
  and fires the **`ready`** event (`onReady`) after the first build; `el.whenReady()` awaits it.
  The FOUC guard is now `:host(:not([ready]))`. Core's `defer` attribute / `el.release()`
  hold and release the first build.
- **`el.destroy()`** (core) now releases the tree engine, renderer and clipboard registration
  (`destroyCallback()`); a DOM move still keeps everything.
- **Checkbox family is complete and symmetric:** `checkNode` / `uncheckNode` / `checkNodes` /
  **`uncheckNodes(paths, options?)`** / `checkAll` / **`uncheckAll(options?)`**.
  `clearChecked(paths?, options?)` is removed — `clearChecked()` → `uncheckAll()`,
  `clearChecked(paths)` → `uncheckNodes(paths)`.
- **remove vs delete.** *remove* = programmatic, *delete* = the user's destructive command.
  `deleteBranch(path, keepParent?)` → **`removeBranch`** (also on the `Ltree`);
  `deleteNodes(paths?)` → **`removeNodes(paths)`**, which now removes **without**
  `beforeDeleteCallback` and **without** `node-delete` and requires the paths (returns
  `{ removed, failed }`, was `{ removed, blocked }`). The Delete key and the context-menu
  `delete` built-in still run `beforeDeleteCallback` and fire `node-delete`.
- **State is a property, not `get*()` / `set*()`** (on the element; read-only on
  `el.controller`): `getExpandedPaths()` / `setExpandedPaths(paths)` → **`expandedPaths`**;
  `getSelectedPaths()` / `setSelectedPaths(paths)` → **`selectedPaths`**; `getCheckedPaths()` /
  `setCheckedPaths(paths)` → **`checkedPaths`**; `getFocusedNode()` → **`focusedNode`**
  (read-only); `getInsertResult()` → **`insertResult`** (read-only). Assigning replaces the set and fires its change event; values assigned before
  the first build are applied right after it. The `{ isSilent }` option of the removed setters:
  use `clearSelection(undefined, { isSilent: true })` + `selectNodes(paths, { isSilent: true })`.
- **Inputs — config keys** (one prefix rule: `is*Shown` visibility, `is*Enabled` feature,
  `should*` policy; one `virtualScroll*` family):

  | Before | After |
  |---|---|
  | `searchText` | `searchTerm` |
  | `shouldShowCheckboxes` | `isCheckboxesShown` |
  | `shouldShowNodeTooltips` | `isNodeTooltipsShown` |
  | `shouldShowDropPlaceholderWhenEmpty` | `isEmptyDropPlaceholderShown` |
  | `shouldEnableTreeDropZone` | `isTreeDropZoneEnabled` |
  | `tooltipFollowCursor` | `shouldTooltipFollowCursor` |
  | `virtualRowHeight` | `virtualScrollItemHeight` |
  | `virtualOverscan` | `virtualScrollOverscan` |
  | `virtualContainerHeight` | `virtualScrollContainerHeight` |

- **Attributes — the short HTML form, derived mechanically from the key**
  (`isXShown` → `show-x`, `isXEnabled` → `enable-x`, `shouldX` → `x`, other `is*` → the key
  without the prefix):

  | Before | After |
  |---|---|
  | `search-text` | `search-term` |
  | `virtual-scroll` | `enable-virtual-scroll` |
  | `virtual-row-height` | `virtual-scroll-item-height` |
  | `virtual-overscan` | `virtual-scroll-overscan` |
  | `virtual-container-height` | `virtual-scroll-container-height` |
  | `use-flat-rendering` | `enable-flat-rendering` |
  | `show-drop-placeholder-when-empty` | `show-empty-drop-placeholder` |
  | `should-use-internal-search-index` | `use-internal-search-index` |
  | `click-toggles-checkbox` | `click-toggle-checkbox` |
  | `is-sorted` | `sorted` |
  | `is-loading` | `loading` |

  Unchanged: `show-checkboxes`, `show-node-tooltips`, `tooltip-follow-cursor`,
  `enable-tree-drop-zone`, `accordion-expand`, `allow-copy`, …
- **`selectionMode: 'multi'` → `'multiple'`** (attribute `selection-mode="multiple"`); `'multi'`
  is now an invalid value (warns, keeps the previous one).
- **UI strings → `labels`.** New `labels` input (property + JSON attribute
  `labels='{"empty":"Nothing here"}'`): a partial object merged per key over the built-in
  English strings — `empty` ("No data"), `dropHere` ("Drop here", the empty-tree drop zone),
  `copy` / `cut` / `paste` / `delete` / `expand` / `collapse` (built-in context-menu items);
  `{name}` placeholders; changes apply live. **`noDataText` / `no-data-text` is removed** →
  `labels.empty`. Exported: `TreeViewLabels`, `DEFAULT_LABELS`, `resolveLabel()` (the single
  resolving seam; the page-wide core `/locale` layer will plug in there).
- **New `expanded-change` event** (+ `onExpandedChange`): the `<state>-change` event for the
  expanded set, `detail.paths` = the whole new set (same as `expandedPaths`), one per change —
  toggles, keyboard, `expandNodes` / `collapseNodes`, `expandAll` / `collapseAll`, accordion,
  assigning `expandedPaths`, data changes; not for `{ noEmit: true }`. `node-expand` /
  `node-collapse` stay as the per-node acts.
- **ctx nouns:** `sortCallback({ items })` → **`sortCallback({ nodes })`** (`item` is reserved for
  action items); the transform ctx `index` → **`rootIndex`**; `applyChanges()` `failed[].index`
  → **`failed[].changeIndex`** (no bare `index`).
- **Search text is a `term`:** `filterNodes(term)` / `searchNodes(term)` (parameter rename only).

### Removed — BREAKING (in-tree debug aids)

- **`should-display-debug-information` / `shouldDisplayDebugInformation`** is gone, together
  with the "Tree Debug Info" stats box (`.wtv__debug-info` / `.wtv__debug-stats`) and the
  `shouldDisplayDebugInformation` field of the engine snapshot / `Ltree`. The attribute is no
  longer observed. Read the numbers from `el.statistics` (unchanged) and turn on diagnostics
  with `el.enableLogging()` / `window.components['web-treeview'].logging`.
- **`shouldDisplayContextMenuInDebugMode`** (pinned the context menu open at a fixed offset)
  is gone, with the engine snapshot's `isContextMenuPinned`. The context menu always closes on
  outside interaction.

### Fixed — search after removals finds the right nodes

- The internal search index is keyed by a node's slot in a flat array. `removeNode` (and
  `applyChanges` deletes / `removeNodes`, which go through it) never dropped the node or its
  subtree from search — removed nodes stayed findable; removed slots are now tombstones and their
  index entries are removed (the `removeBranch` path already did this; it now shares the helper).
  `addNode` also indexes the new node (it was never searchable). Search hits skip tombstones.
  Port of svelte-treeview `a060d13`.

### Fixed — page-wide `--km-menu-*` theming reaches the context menu

- The tree set `:host { --km-menu-bg: var(--wtv-context-menu-bg); }` with every
  `--wtv-context-menu-*` defaulted on `:host`, so a page-level `:root { --km-menu-* }` never
  reached the tree's menu. Now the `--wtv-context-menu-*` variables are **unset by default**
  and map onto core's private `--_km-menu-*` with no fallback: the chain is
  `--wtv-context-menu-*` (this tree) → `--km-menu-*` (every menu on the page) → `--base-*` →
  core's default. Unthemed, the menu takes core's defaults: padding / item padding / font
  size / min width / radius / icon sizes no longer derive from `--wtv-spacing-*` /
  `--wtv-font-size-*` / `--wtv-rem`, colours no longer from `--wtv-bg-color` /
  `--wtv-text-color` / `--wtv-accent-color` (they come from `--base-*`). The named-divider
  label no longer maps `--wtv-text-color-2` / `--wtv-spacing-xl`.
- New `--wtv-context-menu-hover-color` (item text on hover; → `--km-menu-hover-color`).
- The context menu no longer stacks on the tree's `--wtv-z-index-dropdown` (7500): it gets core's 10000, a page-level `--km-menu-z-index` reaches it, and the new `--wtv-context-menu-z-index` overrides it per tree.

### Changed — standalone colors follow the contract (no visible change with base-css-variables loaded)

Without `@keenmate/base-css-variables` on the page, inputs now fall back to the contract's
defaults and derived colors to the contract's **formula on the `--wtv-*` token**, so a
standalone `--wtv-accent-color` / `--wtv-bg-color` override brings its dependents along.

- **Inputs:** `--wtv-accent-color` is blue `#3b82f6` (the contract's default since
  base-css-variables 2.0.0-rc05; was sky `#0ea5e9`); `--wtv-text-color` `#334155` (was `#1e293b`); dark `--wtv-bg-color` `#1e293b`
  (was `#1a1a1a`). New `--wtv-shadow-color` (15% light / 40% dark) for the tooltip, context
  menu and touch-ghost shadows; the context menu shadow is the contract's `0 8px 16px`.
- **Derived:** `--wtv-text-color-2`, `--wtv-border-color`, `--wtv-light-bg`, the tooltip
  colors and `--wtv-text-color-on-accent` (black or white by APCA, was always white) are the
  contract formulas. New `--wtv-input-border-color` (control outline); the checkbox border
  follows it (was a fixed `#8f8f8f` / `#5a5a5a`). The menu's danger hover tint is 20% in dark
  mode, as the contract's.
- **Scales:** z-index dropdown 7500 / tooltip 9000 standalone (were 1000 / 10000; drag
  overlays sit above the tooltip as before); disabled opacity 0.65 (was 0.5 / 0.6); the
  contract's sans / mono font stacks.
- **`npm run check:contract`** (in `build`): `@keenmate/base-css-variables` ^2.0.0-rc05 as a
  devDependency; `base-contract-check src` fails the build on unknown `--base-*` reads and
  fallbacks that drift from the contract. The 10px rem base is allowlisted in
  `contract-check.json`.

### Changed — `is-sorted` meaning fixed, render-time sort removed (NOTES #16)

- **`is-sorted` is a performance hint**: "the data is already in insert order (parents
  before children, siblings in display order)". `data` / `insertBranch` then skip sorting
  the input (faster on big data sets) and `data` renders as given; `insertBranch` still
  re-sorts each affected parent's children (the hint covers the batch, not the existing
  tree); a child listed before
  its parent is dropped into `getInsertResult().failed` (caller's responsibility). It no
  longer means "keep siblings sorted" — the render-time sibling sort it enabled is gone.
- **`sortCallback` orders the children of ONE parent** (`ctx.items` are siblings). Insert
  order (parents first) is now internal, so a plain sibling comparator without
  `is-sorted` no longer orphans children. It runs per sibling group on insert and on the
  per-parent re-sorts (`addNode`, `refreshSiblings`, `insertBranch`, `moveNode` as a child or
  with `order-member`).
- Migration: if you set `is-sorted` together with a `sortCallback` to keep siblings
  sorted, drop `is-sorted` — sorting on insert now does that.
- Fixed: `getInsertResult().failed[i].originalData` pointed at the wrong row when the
  insert sort reordered the input.

### Changed — BREAKING (context menu `action` event fires after the built-in)

Core `runAction` order is now `beforeActionCallback` → item `onClick` → **built-in** →
`action` event (+ `onAction`) — was: … → event → built-in. The event is a notification
after the fact: a listener sees the tree as the built-in left it (after `collapse` the node
is collapsed, after `delete` it is gone, after `paste` the pasted nodes are in). To prevent
a built-in, return `false` from `beforeActionCallback`. A throwing built-in is logged and
the event still fires.

**Menu toggles: `isActive` → `isToggled`** (core rename, no alias): `isToggled` /
`getIsToggledCallback`, `.km-menu__item--toggled`, `--wtv-context-menu-toggled-color`. An item
that defines its toggle state renders `role="menuitemcheckbox"` + `aria-checked` (was
`menuitem` + `aria-pressed`).

### Changed — `@floating-ui/dom` is no longer a direct dependency

Nothing in the tree imports it since the context menu moved to core `/menu`; core
`/positioning` brings it in transitively.

### Changed — BREAKING (context menu classes: core `/menu`)

The context menu is now web-components-core's shared `openMenu()` (`/menu`). Same
items, built-ins, shortcuts, `renderContextMenuCallback` / `renderContextMenuItemCallback`
and `action` event — but the markup classes changed. If you style the menu by class:

| Old | New |
|---|---|
| `.wtv__context-menu` | `.km-menu` (`role="menu"`) |
| `.wtv__context-submenu` | `.km-menu--submenu` |
| `.wtv__context-menu-item` (`<button>`) | `.km-menu__item` (`<div role="menuitem">`) |
| `.wtv__context-menu-item--disabled` / `--danger` / `--active` | `.km-menu__item--disabled` / `--danger` / `--toggled` |
| `.wtv__context-menu-item--has-children` | `.km-menu__item--has-submenu` |
| `.wtv__context-menu-icon` / `-label` / `-shortcut` | `.km-menu__icon` / `__label` / `__shortcut` |
| `.wtv__context-menu-arrow` | the `::after` of `.km-menu__item--has-submenu` |
| `.wtv__context-menu-divider` (`--named`) | `.km-menu__divider` (`--named`) |
| `.wtv__context-menu-loading` | `.km-menu__loading` |

The `--wtv-context-menu-*` variables keep working (mapped onto core's `--km-menu-*`).
An item's `icon` string is now inserted as HTML (was text) — like action buttons.
`ctx.buttonElement` in `renderContextMenuItemCallback` is the item `<div>`.

### Fixed — NOTES bug sweep

- A paste INTO a node (`position: 'child'` — Ctrl+V, the `paste` menu item, `pasteNodes(path)`)
  expands a collapsed target and scrolls the first pasted node into view (`block: 'nearest'`);
  the pasted nodes used to land hidden under the collapsed parent. `before` / `after` pastes
  are unchanged.
- `replaceBranch` notifies the tree once and `removed` counts all descendants (NOTES #2 — verified, fixed by the insertBranch rework).
- Cut rows are dimmed on Ctrl+X / `cutNodes()` and un-dimmed on Escape / `cancelCut()` (NOTES #6).
- A pasted / duplicated copy that keeps its source `id` no longer hides the original row: rows are keyed by `path` (NOTES #8). `scrollToPath` finds rows by path too.
- `range-selection-mode="logical"` ranges over all nodes depth-first (collapsed descendants included), not just the roots (NOTES #7).
- Flat / progressive inputs (`flat-indent-size`, `use-flat-rendering`, `progressive-render`, `initial-batch-size`, `max-batch-size`) apply at runtime, not only at construction (NOTES #9).
- Progressive rendering no longer stalls or drops rows when the tree changes while batches are pending; its bookkeeping is keyed by path, not id (NOTES #10).
- `{ silent: true }` on `focusNode` / `clearFocus` / `selectNode` (and the other selection methods) no longer fires `focus-change` (NOTES #11).
- Per-node `get*Callback`s see `node.data` during the initial load (NOTES #12).
- Public element methods apply pending property writes first (`flush()`), so `el.prop = x; el.method()` sees `x` (NOTES #13).
- Removing the `expand-level` attribute resets to the default (roots only) instead of keeping the old level (NOTES #14).
- Reassigning `data` keeps branches the user collapsed collapsed, also when none were open (NOTES #17).
- A config change no longer re-inserts the whole `data` (only a new array does); `search-text` set at runtime filters, and the active filter survives a re-insert (NOTES #18).
- `renderLoadingCallback` renders the loading overlay content (it was never called) (NOTES #19).
- A `renderEmptyZoneCallback` assigned after the first render fills the empty drop zone (NOTES #20).
- A Ctrl copy-drop (same tree or A → B) runs the source tree's `nodeOutputTransformationCallback` before the input transform, as the clipboard does (NOTES #21).
- A desktop drop on a node with `isDropAllowed: false` fires `node-drop-reject` (+ 🚫), or lands on the tree with `enable-tree-drop-zone` (NOTES #22). Without the tree drop zone the row **refuses the dragover** (`dropEffect = 'none'` → the 🚫 "no drop" cursor, no hover indicators), so the browser fires no `drop` there; `node-drop-reject` + the 🚫 flash fire from `dragend` on the last refusing row the drag was over (only when no drop happened — moving on to an accepting row and dropping there is a normal drop). With `enable-tree-drop-zone` the row still accepts the dragover and the drop is routed to the tree. Touch drags unchanged.
- `el.tooltipDelay = { show, hide }` is accepted (the converter rejected the documented object form) (NOTES #23).
- A Ctrl/Shift-click, checkbox or toggle click between two plain clicks no longer reads as a double-click (NOTES #25).
- Quiet by default (NOTES #24): no INIT debug at load and no raw `console.*` — every message goes through the `TREEVIEW:*` loggers (core default `warn`; lines carry `#id`). A rejected / throwing `beforeExpandCallback` is logged at error level by core (was a `console.warn` in the adapter).
- Removing any number / boolean attribute resets the input to its engine default ("absent == default"), e.g. `virtual-overscan`, `context-menu-x-offset`, `tooltip-offset`, `touch-drag-delay` kept the old value before (NOTES #14 follow-up).

### Added

- **Keyboard navigation scrolls the focused node into view** (svelte-treeview's navTo → scroll,
  with `block: 'nearest'` — only when the row is off-screen). Every `nav*` / `navSelect*` move,
  PageUp/PageDown, Home/End and `navInto` after a lazy load; virtual scroll moves its offset first so
  the row renders. Mouse clicks don't scroll. Lives in the default `navTo` — a
  `navigationOverrides.navTo` override controls it.
- **Context-menu keyboard (WAI-ARIA menu).** Shift+F10 / the ContextMenu key open the
  focused node's menu with the first item focused; ↑↓ (wrap, skip disabled / dividers),
  Home/End, →/Enter open a submenu on its first item, ←/Esc close it back to the parent
  item, Enter/Space run, Esc/Tab close and return focus to the tree. A mouse-opened menu
  is keyboard-operable too.

### Changed — BREAKING (interaction model, web-components-core rc15)

Callbacks, events and the context menu follow the shared KeenMate interaction model
(web-components-core `/actions`). No aliases — rename on upgrade.

**Every callback takes ONE `ctx` argument**; every ctx and every event detail carries
`controller` (the public facade, also `el.controller`) and `element` (the host) — both
non-enumerable, so `JSON.stringify` / logs see only the data.

| Old | New |
|---|---|
| `getDisplayValueCallback(node)`, `getSearchValueCallback`, `getIsExpandedCallback`, `getIsCheckedCallback`, `getIsSelectableCallback`, `getIsDraggableCallback`, `getIsDropAllowedCallback`, `getIsCollapsibleCallback`, `getAllowedDropPositionsCallback`, `getNodeTooltipCallback` | same names, `({ node })` |
| `iconCallback(node)`, `iconColorCallback(node)` | `getIconCallback({ node })`, `getIconColorCallback({ node })` |
| `nodeClass(node)`, `nodeContentClass(node)` | `getNodeClassCallback({ node })`, `getNodeContentClassCallback({ node })` |
| `sortCallback(items)` | `sortCallback({ items })` |
| `renderNodeCallback(node, container, renderCtx)` | `renderNodeCallback({ node, contentElement, isExpanded, level, … })` |
| `renderIconCallback(node, value, iconEl, renderCtx)` | `renderIconCallback({ node, value, iconElement, … })` |
| `renderEmptyStateCallback(container)` (+ EmptyZone / Loading / Header / Footer) | `(ctx)` → `ctx.containerElement` |
| `renderContextMenuCallback(node, close, container)` | `({ node, path, parent, siblings, containerElement })` — close via `ctx.controller.closeContextMenu()` |
| `renderContextMenuItemCallback(item, node, button)` | `({ node, …, menuItem, buttonElement })` |
| `beforeCheckboxToggleCallback(node, checked, affectedPaths)` | `beforeCheckboxToggleCallback({ node, isChecked, affectedPaths })` (now also a settable element property) |
| `nodeOutputTransformationCallback(data, ctx)` / `nodeInputTransformationCallback(data, ctx)` | `({ data, operation, phase, source, target, … })` |
| `pasteNodes(path, (data, ctx) => …)`, `duplicateNodes(…, transform)`, `copyNodeWithDescendants(…, (data, node) => …)` | the transform takes one ctx: `({ data, … })` |
| `onTreeKeydown(ctx)` → `true` suppresses | `beforeKeydownCallback(ctx)` → `false` suppresses; `ctx.controller` is the public facade (was the engine) |
| `customStylesCallback()` | `getCustomStylesCallback(ctx)` |
| before-hooks `beforeCopy/Cut/Paste/Delete/DragStartCallback(ctx)` | same contracts, plus `controller` / `element` on the ctx; a throwing hook now cancels (logged) |
| `beforeDropCallback(ctx)` | same contract (async), ctx gains `controller` / `element` |
| — | `beforeActionCallback(detail)` → `false` cancels a context-menu item |

**Context menu** — entries are core action items.

| Old | New |
|---|---|
| `contextMenuCallback(node, close)` | `getContextMenuItemsCallback(ctx)` — `ctx` = `{ node, path, parent, siblings, controller, element }` |
| `{ label, className, onclick() }` | `{ id, text, cssClass, onClick(detail) }` — `onClick` gets the `action` detail (the menu ctx + `action`, `id`, `item`, `source: 'context-menu'`, …) |
| `className: 'danger'` | `isDanger: true` |
| `{ divider: true, label }` | `{ divider: true, text }` (or `menuDivider(text)`, exported) |
| `data-item-id` on the button | `data-action` (built-in name or `custom`) + `data-id` |
| — | built-ins by name: `'copy' \| 'cut' \| 'paste' \| 'delete' \| 'expand' \| 'collapse'` (act on the node, or on the whole selection when the node is in it; default text / disabled / danger state) |
| — | `get*Callback(ctx)` on items (text, icon, tooltip, class, visible, disabled, toggled), `isToggled` (a toggle renders `role="menuitemcheckbox"` + `aria-checked`), `tooltip`, lazy submenus via `getChildrenCallback(ctx)` (sync or async — a loading row shows meanwhile) |
| an item without `onclick` did nothing and kept the menu open | every enabled leaf activates (`onClick` → built-in → `action` event) and closes the menu unless `shouldCloseOnClick: false` |

**Events** — present tense, no native collisions, typed details; every event has a
camelCase `on*` twin (core) that receives the **detail**.

| Old | New |
|---|---|
| `node-clicked` | `node-click` (+ `onNodeClick`) — **no longer fired by a checkbox toggle** (`checked-change` reports it) |
| `copy` / `cut` / `paste` / `delete` (collided with native clipboard events) | `node-copy` / `node-cut` / `node-paste` / `node-delete` (+ `onNodeCopy` / `onNodeCut` / `onNodePaste` / `onNodeDelete`) |
| `paste` detail `{ result }`; also fired when `beforePasteCallback` blocked the paste | `node-paste` detail = the PasteResult itself; not fired when blocked |
| `node-drag-denied` / `node-drop-denied` (+ `onNodeDragDenied` / `onNodeDropDenied`) | `node-drag-reject` / `node-drop-reject` (+ `onNodeDragReject` / `onNodeDropReject`) |
| `tree-changed` (dispatched twice — once from an inner container) | `tree-change` (+ `onTreeChange`), once |
| `focused-node-changed` | `focus-change` (+ `onFocusChange`) |
| — | `action` (+ `onAction`): a context-menu item was activated |
| `data-changed`, `search-text-changed` (typed, never emitted), `indexingCompleteCallback`, `renderStartCallback` / `renderProgressCallback` / `renderCompleteCallback` (never called — the progressive render coordinator is created but never scheduled) | removed |
| `on*` element properties were bridged config inputs | core twins: `el.onNodeClick = (detail) => …`; all events `composed: false` |
| `TreeEventMap` details `unknown` / `CustomEvent<{ result }>` | typed: `NodeEventDetail`, `NodeDragEventDetail`, `NodeDropEventDetail`, `NodeClipboardEventDetail`, `NodePasteEventDetail`, `SelectionChangeEventDetail`, `FocusChangeEventDetail`, `RenderEventDetail`, `TreeEventDetail`, `TreeViewActionEventDetail` |

**Controller / engine**

| Old | New |
|---|---|
| `el.getController()` → the internal engine | `el.controller` — the public `TreeViewController` facade (the element's methods + `getNodeRef`, `getFocusedNode`, `getChildren`, `getSiblings`, `openContextMenu(path, x, y)`, `applyChanges`). The element gained those methods too. |
| `TreeController` (exported) | `TreeEngine` (internal; still exported for renderer authors), `TreeControllerConfig` / `Snapshot` / `Events` → `TreeEngine*`; `WebTreeView.getController()` → `getEngine()` |
| `ContextMenuItem` / `ContextMenuDivider` / `ContextMenuEntry` | `TreeMenuItem` / core `MenuDivider` / `TreeMenuEntry` |
| callback inputs `on:'none'` (a callback assigned after the build waited for the next update) | every callback is live (`on:'update'`; adapters are memoized, so an unchanged callback never rebuilds the tree) |

### Added

- **`beforeExpandCallback` + `node-expand` / `node-collapse` events (lazy loading).** The new
  hook runs before a node expands via the toggle, the keyboard or `expandNodes()` (not
  `expandAll()`, expand-level seeding or accordion side-effects): `false` keeps it collapsed;
  a Promise defers the expand — load and `insertBranch` the children, then resolve. While it is
  pending the toggle shows a spinner (`.wtv__toggle-icon--loading`, new
  `--wtv-expand-spinner-size` / `-width` / `-track` / `-color`), the row gets
  `aria-busy` + `data-loading`, and repeat toggles are ignored; resolving `false` or a
  rejection (`console.warn`) keeps it collapsed. A synchronous hook stays synchronous (core
  `runBeforeCallbackEager`). `node-expand` / `node-collapse` (+ `onNodeExpand` /
  `onNodeCollapse`, detail = the node context) fire after the state actually changed —
  toggle, keyboard, `expandNodes` / `collapseNodes`, accordion sibling collapses — but not
  for bulk `expandAll` / `collapseAll`, which still fire one `tree-change`.
  `BeforeExpandContext` is exported.
- **Keyboard: PageUp / PageDown + Shift-extend (svelte-treeview parity, TV-4).** `PageDown` /
  `PageUp` move focus ~10 visible rows (clamped). In `selection-mode="multi"`, `Shift+ArrowDown/Up`,
  `Shift+Home/End` and `Shift+PageDown/PageUp` extend the selected range from an anchor (the clicked /
  first-focused node; any plain move resets it); a no-op in single mode. New controller / element
  methods `navPageDown`, `navPageUp`, `navSelectNext`, `navSelectPrev`, `navSelectFirst`,
  `navSelectLast`, `navSelectPageDown`, `navSelectPageUp` (svelte-treeview's `navHighlight*`, named
  for this package's "selected" vocabulary).
- **`navigationOverrides`** (JS property) — replace individual navigation methods, merged over the
  defaults (`{ ...defaults, ...navigationOverrides }`, as in svelte-treeview). Called on the merged
  object (`this.navTo(path)` inside a `function` override); the defaults move through `navTo`;
  `el.controller.nav*()` routes through it too; reassign to swap at runtime, `null` restores the
  defaults. `beforeKeydownCallback` still runs first. `TreeNavigation` / `TreeNavigationOverrides`
  types are exported.
- `--wtv-context-menu-toggled-color`; `.wtv__context-menu-item--active`, `.wtv__context-menu-loading`.
- Exported types for every ctx and event detail (`TreeViewController`, `TreeViewContext`,
  `NodeContext`, `TreeMenuContext`, `TreeMenuItem`, `TreeMenuEntry`, `TreeViewAction`,
  `KeydownContext`, `BeforeCheckboxToggleContext`, `NodeTransformCallbackContext`, …), and
  `BeforeDropContext`, `DragStartContext`, `DropGroup`, `SelectMode`, `TreeMutationOptions`,
  `CheckboxMode`, `CascadeCheckPolicy`; `menuDivider` re-exported from core.
- Element inputs that were config-only: `getIsExpandedCallback`, `getIsCheckedCallback`,
  `getIsSelectableCallback`, `getIsDropAllowedCallback`, `beforeCheckboxToggleCallback`.

### Fixed

- **Cross-tree drops report the right `dragged` nodes.** On a drop from another tree,
  `dragged` (on `node-drag-over` / `node-drop` / `beforeDropCallback`) looked the source
  paths up in the TARGET tree, so `dragged[i].node` was whatever node the target had at
  that path (or null). They now resolve through the source tree; path-only refs
  (`node: null`) when the source tree isn't reachable.
- **A DOM move keeps the tree's state (D1).** Re-parenting `<web-treeview>` (or
  removing and re-appending it) used to destroy and rebuild the engine, losing
  expansion, selection, checks, focus and the scroll offset. The tree is now built once and
  kept: a disconnect only stops live resources (environment / size observers, document
  listeners, context-menu autoUpdate, open context menu and tooltips, an in-flight touch
  drag, the cross-tree clipboard registration) and a reconnect restarts them and restores
  the scroll offset — core's build-once + activate/deactivate lifecycle. Custom renderers
  can implement the new optional `TreeViewRenderer.activate()` / `deactivate()`.
- **Emoji icons render.** An `iconMember` / `iconCallback` value that isn't a CSS class list
  (an emoji such as `🗂️`, a symbol) went onto the `<i>` as a class, so the icon slot stayed
  empty. Such a value is now rendered as the icon's text; class lists (`fa-solid fa-user`)
  still go on the class.

### Added

- **`checkedNodeClass` / `checked-node-class` — opt-in CSS class for checked rows, completing the class-override triad (`selectedNodeClass` / `focusedNodeClass` / `checkedNodeClass`).** Checked rows carry no default row treatment — the checkbox is the signal — so set this prop when you want to style the checked rows themselves. Threaded through the web component, facade, controller and renderer; the class is added/removed as a node's `isChecked` flips. Mirrored in `@keenmate/svelte-treeview`.
- **Selected flavor `--selected-fill` + full parity with svelte-treeview's opt-in flavor set.** The `selectedNodeClass` showcase flavors now match `@keenmate/svelte-treeview` one-for-one: added `.wtv__node-content--selected-fill` (Explorer-style strong accent fill, driven by new `--wtv-selected-fill-bg` / `--wtv-selected-fill-color` tokens) and the `.wtv__checkbox ~ …--selected-brackets` suppression rules (brackets step aside when a checkbox is shown, falling back to bold+accent). The IN01 demo dropdown now offers all five — Bold, Border, Brackets, Fill (Explorer-style), Glow. New tokens documented in `component-variables.manifest.json` + `vscode.css-custom-data.json`.

### Changed

- **`insertBranch` places items by their own path and reports failures (svelte-treeview
  parity, TV-1).** BEHAVIOUR CHANGE: it used to call `addNode` per item, which IGNORED the
  item's `pathMember` and built a path from the parent + the item's id (or a random
  `new_…` segment), so nested rows of a subtree all became direct children and a row
  without a path still got inserted. Now every item is placed by its path (a whole subtree
  in one call, any input order — parents are inserted first), each affected parent's
  children are re-sorted, and the tree emits once. An item whose path is missing / empty /
  not a string, **not under `parentPath`**, already taken, or whose parent can't be found
  is skipped and reported. One `console.warn` summarises the failures. Returns
  `InsertBranchResult` — `{ success, count, failed: [{ data, error }], parentNode, error? }`
  (was `{ success, count, error? }`). `replaceBranch` delegates to it and returns the same
  shape plus `removed` (now every removed descendant, was only the direct children) and
  `added`; it also emits once. `InsertBranchResult` / `ReplaceBranchResult` are exported.
  `replaceBranch` keeps the internal search index aligned: the index is keyed by flat-list
  position, so removed slots are tombstoned and dropped from the index instead of spliced
  out (splicing would make later searches return the wrong nodes).
- **Dark mode no longer follows the OS on its own — it follows the page, like web-multiselect.**
  The `@media (prefers-color-scheme: dark)` rule is gone, so on a page that gives no signal a
  tree on a dark-mode OS stays light, matching the page instead of turning dark on a light page.
  To follow the OS, declare `html { color-scheme: light dark }` on the page; every component then
  follows it, including live OS switches. Page signals (`data-theme`, `data-bs-theme`, `.dark`,
  `theme-source`, `setThemeMode()`) and per-instance `theme` / `data-theme` are unchanged.
- **Built on `@keenmate/web-components-core` 1.0.0-rc15** (its naming-review renames: `shouldReflect`
  in the input table, `shouldFollowCursor` for row tooltips). No change to the element's
  attributes, properties or events.
- **BREAKING: *highlighted* is now *selected*, the checkbox's *selected* is now *checked*.**
  The names of `@keenmate/base-css-variables` 2.0 and web-multiselect. No deprecated aliases —
  `selectedPaths` keeps its type but changes meaning, so search for every old name.
  - Checkbox: `selectedPaths` → `checkedPaths`; `selectNode` / `selectNodes` / `selectAll` /
    `deselectNode` / `clearSelection` → `checkNode` / `checkNodes` / `checkAll` / `uncheckNode` /
    `clearChecked`; `getSelectedPaths` / `getSelectedNodes` / `setSelectedPaths` / `isNodeSelected`
    → `getCheckedPaths` / `getCheckedNodes` / `setCheckedPaths` / `isNodeChecked`;
    `isSelectedMember` / `getIsSelectedCallback` → `isCheckedMember` / `getIsCheckedCallback`
    (attribute `is-checked-member`); `cascadeSelectPolicy` → `cascadeCheckPolicy`
    (`cascade-check-policy`); `onSelectionChange` / `selection-change` → `onCheckedChange` /
    `checked-change`; `VisualState.selected` / `notSelected` → `checked` / `unchecked`.
  - Click set: `highlightedPaths` → `selectedPaths`; `highlightNode` / `highlightNodes` /
    `highlightAll` / `clearHighlight` → `selectNode` / `selectNodes` / `selectAll` /
    `clearSelection`; `getHighlightedPaths` / `getHighlightedNodes` / `setHighlightedPaths` /
    `isNodeHighlighted` → `getSelectedPaths` / `getSelectedNodes` / `setSelectedPaths` /
    `isNodeSelected`; `highlightedNodeClass` → `selectedNodeClass` (`selected-node-class`);
    `onHighlightChange` / `highlight-change` → `onSelectionChange` / `selection-change`;
    `HighlightMode` → `SelectMode`; `TreeKeydownContext.highlightedNodes` → `selectedNodes`.
  - Node flags and render context: `isSelected` → `isChecked`, `isHighlighted` → `isSelected`.
  - DOM / CSS: row class `.wtv__node-content--highlighted` → `--selected`, row attribute
    `data-highlighted` → `data-selected`; presets `--highlight-bold` / `-border` / `-fill` /
    `-brackets` / `-glow` → `--selected-*`; `--wtv-highlight-bg` / `-color` / `-ring-color` →
    `--wtv-selected-fill-bg` / `--wtv-selected-fill-color` / `--wtv-selected-preset-ring-color`;
    the deprecated `--wtv-highlighted-*` aliases are removed.
  - Unchanged: `isSelectable` (gates both sets), `selectionMode`, `rangeSelectionMode`, the
    scroll / dragover / search highlights.
- **Selection reads `--base-selected-*`; `--wtv-highlighted-*` → `--wtv-selected-*`.**
  `@keenmate/base-css-variables` 2.0.0-rc03 renamed the item state (*selected* = the click /
  Ctrl / Shift-click set, *checked* = the checkbox) with no aliases, so a theme's selection tint
  stopped reaching the tree. `--wtv-selected-bg` / `-bg-hover` / `-text` / `-ring` now read
  `--base-selected-bg` / `-bg-hover` / `-text-color` / `-outline`; the standalone tint follows
  `--base-primary-bg-subtle` (20% in dark mode, was a flat 10%).
- **Danger text is readable in dark mode.** The context menu's danger item used the danger
  *fill* as text (`#dc2626` on a dark surface = 3.6:1); it now reads `--base-danger-text-color`
  through the new `--wtv-danger-text-color`.
- **Disabled checkbox and context menu item read `--base-disabled-opacity`** (0.65 with the
  contract; standalone stays 0.6 / 0.5). Dragover highlight and drag-denied flash read
  `--base-success-bg-subtle-hover` / `--base-danger-bg-subtle-hover`.
- **Standalone fallbacks match the contract:** accent `#0ea5e9` (was `#3b82f6`), success
  `#10b981`, danger `#dc2626`; accent hover is derived from the accent.

- **Dark / light from the page works in Firefox and Safari.** `dark-mode.css` no longer uses
  `:host-context()` (Firefox doesn't support it, Safari only partly — the whole selector list was
  dropped there, so an OS set to dark beat `<html data-theme="light">`). It reads the
  `data-context-theme` attribute that `@keenmate/web-components-core` 1.0.0-rc13 sets on the host:
  the page's theme (`data-theme`, `data-bs-theme`, `.dark` / `.light` on `<html>` or `<body>`) is
  detected once and shared by every Keenmate component. The per-instance `theme` / `data-theme`
  still wins. The dead light-DOM selectors (`[data-theme] .wtv__container`, which can't match
  across the shadow boundary) are gone. **Behaviour change:** a signal on a wrapper element is read
  only with `theme-source="closest"` (or a selector) on the tree; `setThemeMode()` from the core
  forces every component. Core dependency `^1.0.0-rc13`.

- **More of the look comes from the `--base-*` 2.0 contract** (each keeps its standalone
  fallback, so the tree looks the same without the contract):
  - Context menu: `--base-dropdown-border` (was a 1px divider line) and `--base-dropdown-bg`
    (the unreachable `--base-elevated-bg` middle step is gone); danger-item hover
    `--base-danger-bg-subtle`.
  - Tints: drag-over row and empty-tree drop zone `--base-primary-bg-subtle`, drop valid /
    invalid `--base-success-bg-subtle` / `--base-danger-bg-subtle` (20% in dark themes, like
    every other tint, instead of a flat 10%).
  - Shadows: tooltip `--base-shadow-md`, touch ghost `--base-shadow-lg` — one tone with pure-admin.
  - Debug stats `--base-font-family-mono`; hairlines `--wtv-border-width` (new, ← `--base-border-width`);
    `--wtv-transition-speed` ← `--base-duration-normal` (also drives the tooltip fade).
  - z-index on the shared scale: context menu `--base-z-dropdown`, tooltip `--base-z-tooltip`,
    the floating drop zones (new `--wtv-z-index-drop-zones`) and the touch ghost just above it.
    Standalone values are unchanged (1000 / 10000).
- **Drop-indicator arrows follow `--wtv-glow-*-color`.** They were SVGs with the colours baked in,
  so a retinted glow kept the old arrow colour; they are now masks filled with the glow colour.
- **Loading overlay veil is the tree surface at 80%** (`--wtv-loading-bg`), instead of fixed
  white / near-black — a themed dark surface no longer gets a mismatched veil.
- **"Can't drop here" pulse uses `--wtv-danger-color`** (was a hardcoded `#e11d48`).
- **Removed dead tokens `--wtv-selected-border`, `--wtv-selected-border-color`.** They were
  defined and documented but nothing read them. `--wtv-selected-bg`, dead in 2.0.0-rc06, is now
  the live selection tint (see the `--base-selected-*` entry above).
- **Reads `--base-primary-*` (was `--base-accent-*`)**, following `@keenmate/base-css-variables`
  2.0.0, which drops the `accent` names: `--base-primary-color[-hover|-active]`,
  `--base-primary-bg-subtle[-hover]` (was `-color-light[-hover]`) and `--base-on-primary-text-color`
  (was `--base-text-color-on-accent`). The component's own `--*-accent-*` tokens keep their names.
  Docs, examples and manifest updated.
- **Tooltip background no longer falls back through `--base-inverse-bg`** (removed in
  `@keenmate/base-css-variables` 2.0.0): it reads `--base-tooltip-bg` directly, then the
  component's own default. No visual change — `--base-tooltip-bg` is always defined by the contract.
- **Reads the 2.0.0 type-stating names:** `--base-outline-width` / `--base-focused-outline` /
  `--base-selected-outline` (were `-ring`), `--base-*-text-color` (was `-text`),
  `--base-on-<role>-text-color` (was `--base-text-on-<role>`), `--base-input-text-color` (was
  `--base-input-color`), `--base-input-icon-color` / `-icon-bg-hover` (were `--base-input-clear-*`),
  `--base-tooltip-text-color` (the `--base-tooltip-color` duplicate is gone) — whichever of these
  the component uses.
- **Node state styling reworked into a one-channel-per-state model — focus / selection / hover no longer overlap, overflow, or read as noise.** Each interactive state now owns a single visual channel so they compose instead of fighting: **selection-highlight** paints a soft accent background tint (the old 1px outline is gone — it double-painted against focus/hover and looked busy); **hover** is a fainter tint, suppressed under a selected row (they share the background channel, so only the stronger tint shows); **cursor-focus** is a thin INSET left accent bar (`box-shadow: inset`) painted *inside* the pill, so it never spills onto the neighbouring row or clips at the scroll edge and always layers cleanly on top of any background (the old focus demos used an *outset* ring, which was the overlap/clip source). Focus now ships a **default look** (the bar) where before it shipped none — rendered via the fallback class `.wtv__node-content--focused-default`, applied only when no `focusedNodeClass` is set (the always-present `.wtv__node-content--focused` hook is unchanged). New tokens `--wtv-selected-bg`, `--wtv-focus-bar-width` (set `0` to suppress the bar), `--wtv-focus-bar-color`, documented in `component-variables.manifest.json` + `vscode.css-custom-data.json`. The same model was ported to `@keenmate/svelte-treeview`.

- **Bumped `@keenmate/web-components-core` to `1.0.0-rc11`.** Picks up the follow-cursor tooltip fix below (core's `src/positioning/tooltip.ts` now seeds the cursor rect on `mouseenter` instead of only inside `show()`), plus the additive `matchWidth: 'max'` anchor option (unused here). No API changes to any consumed export (`createTooltip`, `BlissElement`, `createLoggers`, `registerComponent`, the `/environment` helpers).

- **State styling parity with svelte-treeview 5.0.0 — focus bar can't be wiped, lighter presets, checkbox gap.** The default focus bar (`.wtv__node-content--focused-default`) is now painted as a `background-image` layer instead of an inset `box-shadow`, so the box-shadow-based presets and the scroll flash no longer erase it; default width `--wtv-focus-bar-width` 3px → 2px. `--highlight-border` (was a 2px accent outline over `--wtv-selected-bg`) and `--highlight-glow` (was an outer glow bleeding onto neighbouring rows) are now 1px INSET hairline rings (`--wtv-highlight-ring-color`) over `--wtv-selected-bg`, with no hardcoded radius override. `--highlight-brackets` keeps its `❯ label ❮` chevrons with checkboxes on (the old checkbox suppression + bold fallback dated from before highlight and checked were separate states). The checkbox → pill spacing moved from a margin on the `<input>` to `margin-left: var(--wtv-checkbox-gap)` (new token, default `0.6rem`) on `.wtv__checkbox ~ .wtv__node-content`, because unlayered resets (Bootstrap reboot `input { margin: 0 }`, Tailwind preflight) zero input margins.

- **Highlight + focus read the shared `--base-selected-*` / `--base-focused-*` tokens — default focus look is now an inset outline ring.** The multi-select highlight (`.wtv__node-content--highlighted`) maps to the new shared selected-item tokens from `@keenmate/base-css-variables` and the focused row (`.wtv__node-content--focused-default`) to the shared focused-item tokens, so one knob themes the tree and web-multiselect identically (inline fallbacks keep the tree self-sufficient). New/rewired tokens: `--wtv-selected-bg` ← `--base-selected-bg` (default tint 12% → 10% accent), `--wtv-selected-bg-hover` ← `--base-selected-bg-hover`, `--wtv-selected-text` ← `--base-selected-text-color`, `--wtv-selected-ring` ← `--base-selected-outline` (default `none`, drawn as an inset outline), `--wtv-focused-bg` ← `--base-focused-bg` (applied only on a non-highlighted row, so focused+highlighted keeps the selection tint), `--wtv-focused-text` ← `--base-focused-text-color`, `--wtv-focused-ring` ← `--base-focused-outline` (default `1px solid` accent), `--wtv-focused-outline-offset` (`calc(-1 * var(--base-outline-width, 1px))`, following the shared outline-width token). The default focus look is now a 1px INSET `outline` ring (matching web-multiselect's focused option) instead of the left focus bar — outline is its own paint channel, so the box-shadow presets and the scroll flash still can't wipe it. `--wtv-focus-bar-width` / `--wtv-focus-bar-color` are removed (set `--wtv-focused-ring: none` to suppress the ring).

- **`dropZoneLayout` / `drop-zone-layout` values `'above'` / `'below'` renamed to `'before'` / `'after'`** — finishing the drop-position rename so the whole drag & drop surface speaks one before/after vocabulary (parity with svelte-treeview 5.0.0). Same meaning: all three floating zones in a row above / below the hovered node. Container classes follow: `.wtv__drop-zones--above` / `--below` → `.wtv__drop-zones--before` / `--after`; type `DropZoneLayout` = `'around' | 'before' | 'after' | 'wave' | 'wave2'`. The drag-drop demo maps previously saved `above`/`below` settings.

### Fixed

- **Search found nothing in Safari.** The search indexer scheduled its batches with
  `requestIdleCallback`, which Safari doesn't have, so the index was never built and every query
  returned "0 results". Without `requestIdleCallback` it now runs the batches as short macrotasks
  with a ~12ms budget. Found by running the e2e suite on WebKit.

- **Touch drag-and-drop works inside `<web-treeview>`.** The touch ghost was appended to `<body>`,
  outside the shadow root, so none of its CSS applied (an unstyled text line at the bottom of the
  page). The drop target was found with `document.elementFromPoint`, which stops at the shadow
  host, so a touch drop never landed on a node, and the drag-over highlight and the 🚫 "can't
  move / drop" badges (desktop drop-denied included) looked rows up in `document` and found
  nothing. The ghost now lives in the tree's container, hit-testing uses the tree's root node,
  and lookups are scoped to the tree (no longer able to hit another tree with the same paths).
  Covered by the new `e2e/touch-drag.spec.ts`.
- **The floating drop zones no longer set an inline `z-index: 10000`**, which no token could
  override; they read `--wtv-z-index-drop-zones`.
- **Docs and metadata match the CSS.** The manifest lists exactly the `--base-*` tokens the CSS
  reads; seven `--wtv-*` names that don't exist (`--wtv-border`, `-border-width-base`,
  `-border-radius-md`, `-font-size-base`, `-transition-normal`, `-easing`, `-toggle-size`) are
  gone from the manifest, the editor data and `docs/theming.md`, and the missing ones were added.
  The theming demos set `--base-selected-bg` for the selection (they set
  `--base-primary-bg-subtle`, which the selection doesn't read).

- **Follow-cursor node tooltips no longer pin to the row's corner on a stationary "hover to read".** Two parts: the core rc11 fix (cursor rect seeded on `mouseenter`, so it's valid before the show delay elapses even if the pointer never moves), and a web-treeview-side fix — the renderer now rebuilds a node's tooltip **only when the node's data changes** (`_rev`), instead of on every `_updateNodeElement`. A same-`_rev` reconcile (virtual-scroll reposition, focus/highlight toggle) mid-hover used to destroy + recreate the tooltip, dropping the freshly-seeded cursor rect (and needlessly churning floating-ui `autoUpdate` + listeners); it now keeps the live handle. Enable/disable, callback, placement and follow-cursor changes still rebuild via `_onConfigChange → _fullRender`. Guarded by a new follow-cursor case in `e2e/tooltip.spec.ts`.

- **Focused / highlighted style no longer accumulates on every row it touches.** The flat diff reconciler's dirty check keyed only off `data-rev` / `data-expanded` / `data-has-children`; focus and highlight move between nodes *without* bumping the losing node's `_rev` (a checkbox toggle, or a Ctrl+click that keeps the old row highlighted), so the previously-focused/highlighted row was skipped by the reconciler and kept its stale `focusedNodeClass` / `highlightedNodeClass` — the style piled up on every row visited. The renderer now tracks `data-focused` / `data-highlighted` in the dirty check, so a row that loses focus/highlight is always re-rendered and drops the stale class. Guarded by `e2e/focused-style-bug.spec.ts`.

- **Empty drop-zone no longer forces a horizontal scrollbar when a drag hovers an empty tree.** The engaged `.wtv__empty-zone--active` state applied `transform: scale(1.01)`; a `scale()` on a container-width element grows it symmetrically past both edges (~1% of the width → ~3px here), and because the tree body (`.wtv__tree`) must keep `overflow: visible` so per-node drop-zone glows can paint outside, that spill can't be clipped — it propagated up as a `scrollWidth` overrun and any ancestor with `overflow-x: auto` (e.g. a demo's `.tree-container`) showed a horizontal scrollbar. The default `--wtv-empty-zone-hover-scale` is now `1` (no growth; the box-shadow glow + solid border + intensified background already signal "engaged"), and `.wtv__empty-zone` gained `box-sizing: border-box` so its 2px dashed border is drawn inside the width. Consumers who want a grow-on-hover and control their own overflow can still opt in via `--wtv-empty-zone-hover-scale`.

- **Tree-editor demo Move Up / Move Down called `moveNode` with the long-removed `'above'` / `'below'` positions.** `moveNode` only recognises `'before'` / `'after'` / `'child'`, so `'above'` fell through to the after-branch (with `orderMember`) or the append fallback — Move Up did nothing or jumped the node to the end. Now passes `'before'` / `'after'`; the API table + code sample on the page are corrected too.

### Changed

- **Empty drop-zone engaged state is now fully tokenized and aligned with svelte-treeview.** The hover/active values that previously lived only as inline fallbacks in `tree.css` were promoted to real custom properties — `--wtv-empty-zone-hover-bg`, `--wtv-empty-zone-hover-border-color`, `--wtv-empty-zone-hover-shadow`, `--wtv-empty-zone-hover-scale` — declared in `variables.css` and documented in `component-variables.manifest.json` + `vscode.css-custom-data.json`, so the engaged state is themeable through the same documented surface as the resting state. Defaults were brought up to match `@keenmate/svelte-treeview`'s `--stv-drop-placeholder-hover-*` family (background `accent 28%`, glow `0 0 0 4px / 30%`), and the zone gained `cursor: pointer`. The matching `box-sizing` + scale fix was ported to svelte-treeview as well so both packages behave identically.

### Internal

- **Example pages: control state now persists across reloads via a shared helper.** New `examples-controls-store.js` (ported from `@keenmate/web-multiselect`, namespaced `web-treeview:examples:controls:<page>`) restores every `.controls` input/select from localStorage, replays each control's `change`/`input` so the page's own listeners re-apply the config, and saves on subsequent changes; buttons are ignored so action buttons never auto-replay. Wired into 10 pages (interaction, basic, data, search, tooltips, context-menu, theming, plus custom-layout/responsive/logging where it no-ops until an input/select is added); `drag-drop` and `performance` keep their existing bespoke persistence.
- **Example pages: IN01 consolidated into a single "click behavior" picker + new interaction demos.** IN01 now drives one tree with all eight controls (click-behavior, selection-mode, highlighted/focused style, show-checkboxes, checkbox-mode, `click-toggles-checkbox`, clear-all) and a focused/highlighted/selected readout trio — one-to-one with svelte-treeview's interaction demo; its initial state matches the component defaults (checkboxes off, independent) except for the unavoidable demo conveniences (multi-select, a visible highlight/focus class). BU01 gained live `--wtv-indent-size` / `--wtv-column-width` / `--wtv-node-padding` sliders + a derived root-gap readout, and BU02 a live `expand-level` field. The shared `examples-shared.css` absorbed the `.display-sliders` and `.css-readout` utilities so pages carry no bespoke layout CSS.
- **Example pages: IN01 + IN02 merged into one "Click Behavior & Multi-Select" card.** The former standalone Multi-Select card (range-selection-mode, highlight-specific-paths) folded into IN01 so a highlight style and a multi-select set can be exercised on the same tree; following cards renumbered (Keyboard Nav → IN02, Cascade → IN03, Silent Restore → IN04, Clipboard → IN05). Mirrored in `@keenmate/svelte-treeview`, where it also surfaced a latent demo bug: the Clear-All / highlight-specific buttons assigned the output-only `highlightedPaths` bind (updated the readout but never drove the controller) — rewired to the `setHighlightedPaths()` / `clearHighlight()` / `clearSelection()` / `clearFocus()` methods.

First published prerelease since rc05 — consolidates the entire unpublished
development window (the former rc06–rc09 drafts) into one release. It spans the
`@keenmate/svelte-treeview` rc11–rc14 parity waves, the migration onto
`@keenmate/web-components-core` (`BlissElement` + the reactive input model), and a
large clipboard / drag-and-drop / selection / render-context overhaul.

### Added

- **The render callbacks now receive a `NodeRenderContext` as their last argument — adapt to device/space + live node state.** `renderNodeCallback(node, el, ctx)` and `renderIconCallback(node, value, el, ctx)` get `ctx: NodeRenderContext = { deviceClass: 'mobile'|'tablet'|'desktop', container: { width, height }, isExpanded, isSelected, isHighlighted, isFocused, level, hasChildren }`. `deviceClass`/`container` come from **`@keenmate/web-components-core/environment`** (`classifyDevice` + `observeEnvironment`/`observeElementSize`); a device-class FLIP triggers a re-render, container size updates silently (web-treeview is virtual-scroll-first — re-painting all rows per resize frame is wrong). Node-state fields mirror the node at render time and re-render through the diff reconciler (collapse → `ctx.isExpanded` flips). Backward compatible (extra arg ignored by existing callbacks). Exported type `NodeRenderContext` (plus `TooltipPlacement`/`TooltipDelay`, which were missing from the public export). Parity with svelte-treeview. Guarded by `e2e/render-context.spec.ts` + fixture `test/render-context.html`.
- **Per-node icons now render on EVERY node (branch + leaf) as a dedicated `.wtv__node-icon`
  element — no longer folded into the leaf toggle slot — with color + a custom render hook.**
  Previously `iconMember`/`iconCallback` only affected LEAF nodes and replaced the leaf's toggle
  glyph, so branches (incl. managers with reports) got no type icon and `.wtv__node-icon` /
  `shouldAlignNodeIcons` were vestigial. Now the resolved VALUE renders as `<i class="wtv__node-icon
  {value}">` (FontAwesome-friendly) on every node, between the toggle/checkbox and the label, and the
  branch toggle keeps its chevron. New: **`iconColorMember` / `iconColorCallback`** (per-node color,
  applied inline; or `--wtv-node-icon-color`, default `currentColor`) and **`renderIconCallback(node,
  value, iconEl)`** for inline SVG / unicode / custom markup (wins over the default `<i>`).
  `shouldAlignNodeIcons` now actually reserves the column (`--wtv-node-icon-width`). Parity with
  svelte-treeview's `iconMember`/`getIconCallback`/`iconColorMember`/`getIconColorCallback`/`icon`
  snippet. Guarded by `e2e/node-icons.spec.ts` + fixture `test/node-icons.html`.
- **`--wtv-node-transition` default flipped to `none` (instant hover).** The row
  (`.wtv__node-content`) transition was already a variable, but defaulted to an animated
  `background` + `box-shadow` fade over `--wtv-transition-speed`, so the hover highlight
  trailed the cursor down the list (sluggish). Hover is now instant by default; restore the
  fade with `--wtv-node-transition: background var(--wtv-transition-speed), box-shadow var(--wtv-transition-speed) ease`.
  Parity with svelte-treeview's new `--stv-node-content-transition` (default `none`).
- **Hover/focus node tooltips — `show-node-tooltips` + `getNodeTooltipCallback`, parity
  with `@keenmate/svelte-treeview`'s node tooltips and `@keenmate/web-multiselect`'s option
  tooltips.** Set `show-node-tooltips` (attr) / `shouldShowNodeTooltips` (prop) and a
  `getNodeTooltipCallback(node) => string | HTMLElement | null` — a **string** for plain text
  or a built **`HTMLElement`** for rich content (the web-component analog of svelte-treeview's
  `tooltip` snippet); empty/null ⇒ no tooltip for that row. Each row's tooltip is created via the
  shared **`createTooltip` core primitive** (`@keenmate/web-components-core/positioning`, the same
  one web-multiselect uses) — portaled into the shadow container, Floating-UI positioned with
  `autoUpdate`, shown on `mouseenter`/`focusin`, hidden on `mouseleave`/`focusout`. The renderer
  manages a per-row handle map (created in `_createNodeElement`, refreshed in `_updateNodeElement`
  so content tracks a rename/`_rev` bump, destroyed when the row leaves the diff / virtual window).
  Options: `tooltip-placement` (default `top-start`), `tooltip-delay` (default `{ show: 400, hide: 100 }`),
  `tooltip-offset` (default `8`), `tooltip-follow-cursor`. The surface (`.wtv__tooltip` / `--visible`)
  uses the **same shared `--base-tooltip-*` tokens and defaults as web-multiselect's option tooltip
  and svelte-treeview's `.stv__tooltip`** (`--wtv-tooltip-bg`/`-color`/`-padding`/`-border-radius`/
  `-font-size`/`-width`/`-min-width`/`-max-width`/`-shadow`/`-z-index`; width is `auto`/shrink-to-content
  by default, set `--wtv-tooltip-width` for a fixed box), each with a hardcoded fallback, so under one
  KeenMate theme all three render an identical tooltip. New `TooltipPlacement` / `TooltipDelay` types. Demo `examples-tooltips.html`
  (dedicated page, mirroring ms's); guarded by `e2e/tooltip.spec.ts` + fixture `test/tooltip.html`.
- **`draggedNodeClass?: string` — replace the dragged source row's visual with your
  own class, plus `--wtv-dragged-scale` to tune the built-in one.** Completes the
  class-override family alongside `highlightedNodeClass` / `focusedNodeClass` /
  `dragOverNodeClass`: when set it REPLACES the built-in `.wtv__node-content--dragged`
  look on the dimmed row left in place during a drag (the renderer adds the custom
  class instead of the modifier, so they don't stack). To merely tune the default,
  the shrink is now `scale(var(--wtv-dragged-scale, 0.95))` (companion to the existing
  `--wtv-dragged-opacity`), still left-anchored via `transform-origin: left center`.
  Exposed as the `dragged-node-class` attribute + `draggedNodeClass` option/property,
  through `createTreeView` + `updateProps`. Mirrors `@keenmate/svelte-treeview`
  (`draggedNodeClass` + `--stv-dragged-scale`).
- **The dragged visual now dims every TRAVELING node — the whole multi-drag set AND every
  dragged subtree's descendants — not just the lead.** Previously only the grabbed node got
  the `.wtv__node-content--dragged` / `draggedNodeClass` look. The render snapshot gains
  `draggedPaths: string[]` (the complete placement manifest — lead + members + descendants,
  minus leave-behind holes) and `_updateDragClasses` applies the class to every node whose
  path is in it. Mirrors `@keenmate/svelte-treeview` (`controller.draggedPaths`); unlike the
  recursive Svelte renderer, this flat renderer already tested membership per rendered node,
  so only the stored set changed.
- **`iconSet` (attr `icon-set`, default `'chevron'`) — one disclosure-glyph knob
  chained to the shared `--base-icon-*` contract.** The toggle marker is now a
  single mask-image glyph read from ONE variable set (`--wtv-icon-expand` /
  `--wtv-icon-collapse` + `--wtv-icon-rotate-collapsed` / `-expanded`), and
  `icon-set` just re-points those variables — `chevron` → `--base-icon-chevron`,
  `triangle` → `--base-icon-caret-down`, `plus-minus` → `--base-icon-expand` /
  `--base-icon-collapse` (a swap set), `arrow` → inline Lucide arrows. A theme that
  reskins `--base-icon-chevron` now reskins the tree's disclosure alongside every
  other KeenMate component. The attribute reflects to the host so the
  `:host([icon-set])` CSS matches whether set via attribute or the JS property.
  Replaces the old family of four parallel text-glyph classes (`--expand-alt` /
  `--expand-plus` / `--expand-arrow` / …). Parity with `@keenmate/svelte-treeview`.
- **Per-set glyph rotation tokens (`--wtv-icon-rotate-collapsed` /
  `--wtv-icon-rotate-expanded`).** A base glyph won't always point the way the
  component assumes (a caret points down, a chevron points right), so each icon-set
  declares its own rotation offsets — same pattern as web-multiselect /
  web-daterangepicker's `--*-icon-rotate-*`. A correctly-oriented custom glyph
  leaves them at 0deg.
- **`displayValueFallback` (attr `display-value-fallback`, default `'[N/A]'`)** —
  the text shown for a node with no resolvable display value is now configurable
  (empty renders nothing). Carried as a mutable property on the LTree
  (`getNodeDisplayValue` reads it); a runtime change bumps the affected rows'
  `_rev` so the fallback labels repaint. Resolution order stays member → callback →
  fallback.
- **`touchDragDelay` (attr `touch-drag-delay`, default `300`)** — the long-press
  hold before a touch-drag engages is now configurable (was a hardcoded 300ms).
- **Blocked-action feedback — `onNodeDragDenied` / `onNodeDropDenied` events
  (`node-drag-denied` / `node-drop-denied` DOM events) + `shouldIndicateUndraggable`
  (attr `indicate-undraggable`, default `true`).** Long-pressing a locked
  (non-draggable) node now plays a "can't move this" reaction — a 🚫 badge held on
  the row (pulsing red tint) for as long as the finger stays down, plus a distinct
  haptic double-buzz. The target-side twin flashes the same 🚫 briefly on a node
  that refuses a drop. Both fire their event regardless of the built-in visual;
  `shouldIndicateUndraggable` toggles just the badge + haptic. New CSS hooks
  `.wtv__node-content--drag-denied` + `.wtv__drag-denied-badge`
  (`--wtv-drag-denied-flash-bg`).
- **`cascadeSelectPolicy` (attr `cascade-select-policy`, default `'rolled-up'`)** —
  a second, orthogonal checkbox knob controlling which paths the selection EMITS in
  cascade mode. The controller keeps the CANONICAL checked set on `_selectedPaths`
  (renderer checkboxes read it) and derives an emitted projection via
  `_projectSelection`: `'rolled-up'` = minimal cover (a fully-checked subtree
  collapses to its root), `'leaves'` = only checked leaves, `'all'` = every
  fully-checked node. `getSelectedPaths()` + the `selection-change` event now expose
  the projection; a parent SET of the checkbox set is cascade-expanded back to
  canonical, so round-trips are stable. New `emittedPaths` getter + exported
  `CascadeSelectPolicy` type. ONLY applies in cascade mode.
- **`beforeDragStartCallback(ctx) => string[] | false | void`** — a set-level
  PRE-drag interceptor that can prune, augment, or veto the dragged set. Fires once
  at drag start (mouse + touch) with the COMPLETE flattened set (`{ lead, dragged,
  event }`); return an authoritative `string[]` manifest (a descendant omitted from
  a kept root becomes a HOLE left behind), `false` to cancel, or `void` to keep the
  default. New `DragStartContext` type.
- **`moveNodes` / `duplicateNodes`** — symmetric batch move/copy primitives with a
  manifest-hole model. `moveNodes(paths, target, position)` relocates whole subtrees
  and re-homes any omitted descendant (hole) to its root's old parent;
  `duplicateNodes(paths, target, position, transform?, sourceTree?)` is the copy-side
  twin (a hole is simply not copied) and accepts a foreign `sourceTree` for
  cross-tree copies. The multi-drag move, the drag-copy branch, and `DropGroup`
  routing all delegate to them. `copyNodeWithDescendants` now passes the live source
  node to its transform and supports a `null` return (skip node + subtree).
- **`shouldEnableTreeDropZone` (attr `enable-tree-drop-zone`, default `false`)** —
  makes the whole populated tree ONE drop target: a drop anywhere lands with
  `target = null` regardless of per-node drop rules, so you route each item from
  `beforeDropCallback`. The container carries fallback `dragover`/`drop`; a node that
  rejects a drop forwards to the zone handler. Engaged outline via
  `.wtv__tree-drop-zone--active`.
- **Cross-tree AUTO-copy.** A cross-tree copy-drop (Ctrl+drag, or forced via
  `beforeDropCallback` returning `{ operation: 'copy' }`) with `shouldAutoHandleCopy`
  is now placed BY THE LIBRARY — it reaches the source tree through the clipboard
  registry and runs `duplicateNodes(sourceTree)`, honouring any `beforeDragStart`
  holes via a placement manifest published on both the module-level drag set and the
  drop `dataTransfer` (`application/svelte-treeview-manifest`, cross-compatible with
  svelte-treeview).
- **Drop-zone engaged feedback** — the empty drop zone lights up on hover AND while a
  drag hovers it (`.wtv__empty-zone--active`, since an in-flight HTML5 drag suppresses
  `:hover`).
- **Expand/collapse now logs under the `UI` category.** `toggleNodeExpanded`
  (`controller/tree-controller.ts`) gains a `uiLogger.debug("Node expanded/collapsed:
  <path>", …)` line — clicking a node's toggle chevron previously produced no
  category log at all (only `TREEVIEW:PERF` timing, and only when perf logging was
  on), so the logging demo's promise that expand/collapse yields logs was untrue.
  The blocked-toggle collapsibility gate still returns before the log, so a
  no-op toggle correctly logs nothing.
- **`examples-logging.html` rebuilt around the `window.components` registry**, to
  match `@keenmate/web-multiselect`'s reworked page: a live registry inspector for
  `window.components['web-treeview']` (version / config / logging pills /
  `getInstances()` count), logging controls driven through the flattened
  `.logging` bundle, and an add/remove live-instance demo with a cross-instance
  fan-out. Fixes a stale reference: the missing **`INDEX`** category (search
  indexing) is now listed and gets its own "Only INDEX" button — the page had only
  5 of the 6 `TREEVIEW:*` categories. Perf logging and the debug overlay are kept
  as their own cards, labelled as a separate module (perf is not part of the
  `.logging` bundle).
- **All example pages audited against the current API and corrected.** Swept the
  root `examples-*.html` + `examples/vanilla.html` for stale attributes, enums,
  properties, methods, events, and code snippets. Fixes: `deselectAll()` (never a
  method) → `clearSelection()` in `examples-multiselect.html` (3×) and
  `examples-drag-drop.html` (2×); a dead `selected-node-changed` listener +
  `e.detail.selectedNode` → `focused-node-changed` + `e.detail.focusedNode` in
  `examples/vanilla.html` (and the same stale event name in `examples-basic.html`
  prose); `node.childrenCount` (not on `LTreeNode`) → `Object.keys(node.children).length`
  in `examples-icons-grid.html`; and three non-existent CSS variables in
  `examples-theming.html` (`--wtv-glow-above-color`/`--wtv-glow-below-color` →
  `--wtv-glow-before-color`/`--wtv-glow-after-color`; the inert `--wtv-border-radius-md`
  removed — the component only reads `-sm`/`-lg`).
- **Built-in Delete** — `deleteNodes(paths?)` (defaults to the current selection: highlight set, else focused node), the `beforeDeleteCallback(ctx)` interceptor (narrow via `string[]` / block via `false`), and the `onDelete(ctx)` event (fires with PRE-REMOVAL node snapshots). Wired to the `Delete` key (and `Shift+Delete` = cut, `Ctrl/Shift+Insert` CUA aliases) in the renderer keydown handler.
- **`onTreeKeydown(ctx)` interceptor** — `ctx = { event, focusedNode, highlightedNodes, controller }`; return `true` to suppress the default navigation + built-in shortcuts. Runs BEFORE the built-in shortcut handling.
- **`shouldHandleKeyboardShortcuts`** (default `true`) — opt out of the built-in Ctrl/Cmd+C/X/V + Delete + Esc-cancel-cut shortcuts. (Kept default-on so existing web-treeview demos don't regress; svelte-treeview defaults this off.)
- **`'self'` drag-drop mode** — `DragDropMode` gains `'self'` (was `'none' | 'cross' | 'both'`), the same-tree-only mode svelte-treeview already had: dragging is enabled but `isDropAllowedByMode` rejects any drop whose dragged node originated in another tree (the mirror of `'cross'`, which rejects same-tree drops). Set via the `drag-drop-mode` attribute / `dragDropMode` prop. Regression in `e2e/drag-drop.spec.ts` ("drag-drop-mode same-tree gate": `'self'` allows a same-tree drop, `'cross'` rejects it).
- **Deep clipboard, at full svelte-treeview parity** — a module-level cross-tree registry (`registerClipboardTree` / `unregisterClipboardTree` / `getClipboardTree`) so a cross-tree CUT removes the originals from the source tree; `nodeOutputTransformationCallback(data, ctx)` / `nodeInputTransformationCallback(data, ctx)` per-node transforms (the input transform returning `null` SKIPS a node — skipping a root skips its subtree); a per-entry self-paste guard (paste into self/descendant skips just that entry, not the batch); leaf-aware paste (a `'child'` paste onto a node that disallows `'child'` is redirected beside it, honoring `getAllowedDropPositionsCallback`); the `uniqueName(base, taken, suffix?)` collision-free naming helper; `shouldAutoHandlePaste` (default `true`; `false` forwards the cleaned entries via `PasteResult.entries`); and `setDragSet` / `getDragSet` so cross-tree multi-drag can expose the full set via `ctx.dragged`.
- **Empty-tree paste** — `shouldShowDropPlaceholderWhenEmpty` keeps the empty drop zone visible whenever the tree is empty (not only during a drag) and makes it focusable + focus-on-hover/pointerdown, so a Ctrl/Cmd+V pastes into an empty tree (paste targets the focused node, or the root when none).
- **`noDataText`** — configurable fallback text for an empty tree (was a hardcoded `"No data"`), used when no `renderEmptyStateCallback` is given.
- **New context types exported**: `NodeRef`, `NodeEventContext`, `NodeDragContext`, `NodeDropContext`, `ClipboardEventContext`, `SelectionChangeContext`, `TreeKeydownContext`, `NodeTransformContext`, `BeforeCopyContext`, `BeforeDeleteContext`, `BeforePasteContext`, plus the `ClipboardSourceTree` interface and the clipboard registry / drag-set / `uniqueName` functions.
- **`ContextMenuItem.shouldCloseOnClick?: boolean` (default `true`) — per-item opt-out of the context-menu auto-close**: the callback menu already auto-closed after a leaf item was activated (the right default for one-shot commands). Some items act *incrementally* — a toggle, a counter, a multi-step action — and want the menu to stay open. Setting `shouldCloseOnClick: false` suppresses the auto-close for that entry; the handler then owns dismissal via the `close` callback passed to `contextMenuCallback(node, close)`. Implemented in `dom-renderer.ts` by gating the leaf-item click close on `item.shouldCloseOnClick !== false` (the click handler now also awaits an async `onclick` in a `try/finally`, matching svelte-treeview). The shortcut-key path activates items via `el.click()`, so it inherits the same gate. `/test/context-menu.html` gains a "Bump (stays open)" item; `e2e/context-menu.spec.ts` asserts the menu survives repeated clicks and a normal item still dismisses afterward.
- **Data-driven per-row class hooks `nodeClass?: (node) => string` and `nodeContentClass?: (node) => string`**: previously the only per-row class hooks were *state* classes (`highlightedNodeClass` / `focusedNodeClass` / `dragOverNodeClass`) — there was no way to tag a row from its own data (`is-folder` / `is-file`, a status colour, a grid class) without `[data-tree-path]` selectors. The two callbacks run per node and return class(es) applied to `.wtv__node` (`nodeClass`) and `.wtv__node-content` (`nodeContentClass`). Plumbed through `NodeConfig` and applied in both the diff reconciler's create and update paths via a new `_applyCustomNodeClasses` helper that tracks the previously-applied classes in `data-*` attributes, so a re-render removes stale classes before adding new ones (the reconciler reuses row elements). Wired end-to-end on the web component (JS-only callback props + `_scheduleUpdate`) and through `mapToControllerConfig`. New `/test/feature-port.html` + `e2e/feature-port.spec.ts` assert the classes land on the right elements, by data.
- **Public `onNodeDoubleClick?: (node) => void` event + `node-double-click` DOM event — a real double-click notification, reliable under the flat diff reconciler**: there was no public double-click event, and the native `dblclick` listener only toggled expand in `select` mode (no callback). The native `dblclick` is unreliable here because the first click bumps `_rev` and the reconciler patches the row out from under the browser. Replaced with manual detection in the controller (`detectDoubleClick` — last path + timestamp, 400ms window), called by the renderer for every genuine plain UI click. Fires `onNodeDoubleClick` for every `clickBehavior`; `select` mode additionally keeps the expand/collapse-on-double. On a detected double the second click is consumed so the gesture reads as a single open, not a re-toggle. Surfaced as a `node-double-click` `CustomEvent` on the element.
- **Public `onCopy` / `onCut` / `onPaste` events — post-operation clipboard notifications**: `copyNodes` / `cutNodes` / `pasteNodes` existed but fired nothing on completion. Added `onCopy(paths)` / `onCut(paths)` (fired with the affected source paths after the operation succeeds) and `onPaste(result)` (fired with the `PasteResult`) on the controller, forwarded as web-component callback props and `copy` / `cut` / `paste` `CustomEvent`s. Covered by `e2e/feature-port.spec.ts`.
- **`beforeCopyCallback` / `beforeCutCallback` / `beforePasteCallback` clipboard interceptors — the *before* half of the clipboard surface, symmetric with the new `on*` events**: `beforeCopyCallback(ctx)` / `beforeCutCallback(ctx)` run before the operation and can return `false` to block it or a `string[]` to override which paths are copied/cut; `beforePasteCallback(ctx)` runs before a paste and can return `false` to block or `{ targetPath?, position? }` to redirect it. Applied in the controller's `copyNodes` / `cutNodes` / `pasteNodes`, forwarded through `mapToControllerConfig` and exposed as web-component callback props. This brings web-treeview's clipboard to full parity with `@keenmate/svelte-treeview` (rewrite/block before, react after). Covered by `e2e/feature-port.spec.ts` (a `beforeCopy` path override and a `beforePaste` block).
- **`.wtv__node-content--highlight-glow` built-in highlight flavor** (parity with `@keenmate/svelte-treeview`'s `.stv__node-content--highlight-glow`). A fifth opt-in highlight class joining bold / border / brackets — a tinted background plus an accent-colored soft `box-shadow` glow ring. Pass it via the `highlighted-node-class` attribute / `highlightedNodeClass` config. (The Svelte build also ships a `--highlight-fill` variant; web-treeview doesn't yet — tracked separately as it needs a dedicated `--wtv-highlight-bg` token.)

### Changed

- **Bumped `@keenmate/web-components-core` `1.0.0-rc01` → `1.0.0-rc10` (pinned exact).** The rc01→rc10 diff is purely additive — no exports removed or renamed, and the symbols web-treeview already used (`createTooltip`, `createLoggers`, `registerComponent`) are byte-identical. rc10 adds the `environment` module (`classifyDevice`/`observeEnvironment`/`observeElementSize` + `DeviceClass`/`ElementSize`), now used to source the `NodeRenderContext` device/container (see Added), plus `overlay` and presentation primitives (unused for now).
- **Checkbox render unified onto the canonical single styled `<input>` contract**
  (parity with `@keenmate/web-multiselect` 2.x + `@keenmate/svelte-treeview`). There
  is no `<label>` wrapping a visually-hidden native `<input>` + a `.wtv__checkbox-box`
  span; `.wtv__checkbox` IS the styled `<input>` now (`appearance: none`,
  `box-sizing: border-box`), the tick/dash is an `::after` mask, and the box, border
  AND radius scale via `calc(… * var(--wtv-checkbox-scale))` off the shared
  `--base-checkbox-scale` knob — **no `transform`**, so the masked glyph never
  pixel-snaps and stays centered at any scale. The indeterminate (tri-state) state is
  now a **modifier class `.wtv__checkbox--indeterminate` + `aria-checked="mixed"`**
  instead of the native `.indeterminate` DOM property, so it survives the flat diff
  reconciler + virtual-scroll row recycling (the old imperative `cb.indeterminate`
  write was re-applied every reconcile and lost on recycle). Same DOM output as the
  sibling components (modulo the `wtv__` prefix).
- New checkbox variables consumed from the shared contract: `--wtv-checkbox-scale`
  (→ `--base-checkbox-scale`), `--wtv-icon-check-size` (→ `--base-icon-check-size`,
  default 68%), `--wtv-checkbox-border-radius`, `--wtv-checkbox-checked-bg-hover`,
  `--wtv-checkbox-focus-ring*`; `--wtv-checkbox-border-color` now chains to the
  dedicated `--base-checkbox-border-color` (a stronger mid-gray than the generic
  `--base-border-color`).
- **The default disclosure glyph is now the Lucide chevron, not the filled ▶/▼
  triangle**, and it renders as a currentColor mask instead of a Unicode text
  glyph (`content: '\25B6'`). This matches `@keenmate/svelte-treeview` and is an
  exact `--base-icon-chevron` match. Pass `icon-set="triangle"` to keep the old
  look. **Deprecated:** `expandIconClass` / `collapseIconClass` — for the built-in
  glyph, selection and expand↔collapse swap are now handled by `icon-set` +
  `toggleIconMode` in CSS. They remain a working **escape hatch** for a *custom*
  glyph class (e.g. FontAwesome), which isn't a CSS mask and so can't be repainted:
  in `swap` mode the renderer still swaps `expandIconClass` ↔ `collapseIconClass`,
  and in `rotate` mode the custom glyph still rotates (rotation is keyed off the
  shared `.wtv__toggle-icon.wtv__clickable`, not the built-in `--expand`, so a
  replaced glyph class still turns). `toggleIconMode` now reflects to the host
  attribute (needed by the swap CSS).
- **`beforeDropCallback` migrated from its 5-arg positional form to a single
  `BeforeDropContext` object** (`{ target, dragged, position, operation, event }`,
  symmetric with `NodeDropContext`), and its return widened to accept a
  **`DropGroup[]`** for content-addressed routing — fan one drop out to several
  destinations (the library auto-executes groups for same-tree nodes). New
  `BeforeDropContext` / `DropGroup` exports. **Breaking** for existing
  `beforeDropCallback` consumers.
- **The two clipboard transforms are renamed and made direction-neutral:**
  `copyNodeTransformationCallback` → **`nodeOutputTransformationCallback`** (egress),
  `pasteNodeTransformationCallback` → **`nodeInputTransformationCallback`** (ingress);
  `NodeTransformContext.phase` `'copy' | 'paste'` → **`'output' | 'input'`**. They
  now fire for BOTH clipboard and drag. **Breaking** rename.
- **Default cascade emission is now `'rolled-up'`, not the full checked set.** In
  cascade mode `getSelectedPaths()` + `selection-change` previously exposed every
  fully-checked node (= the new `'all'` policy); they now default to the minimal
  cover. Pass `cascadeSelectPolicy="all"` to restore. **Breaking** for cascade
  consumers.
- **`web-component.ts`: the hand-coded plumbing is gone.** The `ATTRIBUTE_TABLE`,
  `JS_CALLBACK_FIELDS`, `observedAttributes`, `attributeChangedCallback`,
  `readAttrValue`, the `_scheduleUpdate` microtask batcher, and ~100
  property/callback getters/setters collapse into one `static inputs` table +
  `static events` on `BlissElement`. Core owns parsing, validation, reactivity
  coalescing, reflection, and the per-input accessors. The element keeps only the
  treeview-specific bridge to the engine (`reinit`/`update`/`connect`/`disconnect`
  hooks), the DOM-event wrappers, and the custom-styles (`@import`/`@font-face`)
  injection. The public imperative `update(props)` is preserved (it widens core's
  `update` hook). The 13 DOM events (`node-clicked`, `node-double-click`, `copy`,
  `cut`, `paste`, `delete`, `node-drag-*`, `highlight-change`, `selection-change`,
  `tree-changed`, `focused-node-changed`) are declared in `static events` with
  `property: false` (no managed `on<Name>` handler property — their names would
  collide with the identically-named engine callbacks, and the old API always used
  `addEventListener`). Event-bridge wrappers read `this.config` lazily, so
  assigning a bridged callback after connect now takes effect without breaking the
  DOM-event dispatch (the old wrappers captured the callback at build time).
- **`logger.ts` / `perf-logger.ts`: thin shims over core logging (SPEC §12.1).**
  The vendored `loglevel` + `loglevel-plugin-prefix` copies under `src/vendor/`
  are deleted. `logger.ts` builds its `TREEVIEW:{INIT,DATA,INDEX,UI,DRAG,RENDER}`
  loggers from core `createLoggers('TREEVIEW', …)`; `perf-logger.ts` keeps its rich
  timing API (threshold, items/sec, metadata, per-tree summaries — core's minimal
  `createPerfLogger` doesn't cover it) but sources its `TREEVIEW:PERF` logger from
  core too.
- **`index.ts`: the `window.components['web-treeview']` block → `registerComponent()`.**
  One core call publishes build metadata + the flattened logging controls and
  wires `getInstances()` to the live-instance registry BlissElement maintains.
- **CEM tooling added.** `custom-elements-manifest.config.mjs =
  blissAnalyzerConfig({ … })` with `cssVariablesFromManifestPlugin` + the VS Code /
  JetBrains editor-integration generators. `npm run build` now runs `cem analyze`
  first; the manifest (`custom-elements.json`), `web-types.json`, and the VS Code
  custom-data files ship from the `static inputs` / `static events` tables
  (67 attributes / 13 events). `@floating-ui/dom` and `flexsearch` stay direct
  dependencies (the engine keeps its own positioning + search).
- **All fire-and-forget event callbacks now take ONE context object and use the `on*` naming** (was positional, mixed naming). `nodeClickedCallback(node)` → `onNodeClick(ctx)`, `nodeDragStartCallback(node, event)` → `onNodeDragStart(ctx)`, `nodeDragOverCallback(node, event)` → `onNodeDragOver(ctx)`, `nodeDropCallback(dropNode, draggedNode, position, event, operation)` → `onNodeDrop(ctx)`, `selectionChangeCallback(nodes, paths)` → `onSelectionChange(ctx)`, `highlightChangeCallback(paths, nodes)` → `onHighlightChange(ctx)`. `onNodeDoubleClick`, `onCopy`, `onCut` also switch from positional args to a ctx object. The shared shape is `NodeRef<T> = { path, node, parent, siblings }` (built by `controller.nodeRef()`), so a handler gets the node's live parent + siblings without a `getNodeByPath(parentPath)` round-trip. `onNodeDrop`'s `NodeDropContext` carries `{ source, target, dragged, dropped, position, operation, event }` — `dragged` is the full top-level set (a drop fires once even for a multi-drag) and `dropped` is the nodes the library placed (null cross-tree / when `shouldAutoHandle*` is false).
- **The clipboard interceptors take a context object too**: `beforeCopyCallback(ctx)` / `beforeCutCallback(ctx)` receive `{ operation, paths, nodes }`; `beforePasteCallback(ctx)` receives `{ operation, target: { path, node }, entries }` (was `(targetPath, operation, entries)`). Return shapes unchanged.
- **`PasteResult.pastedCount` is renamed `count`**, and gains `skipped` (entries dropped by the paste transform or the self-paste guard). `beforePasteCallback` returning `false` now fires `onPaste` with the blocked `{ success: false, count: 0 }` result (mirrors svelte-treeview).
- **DOM `CustomEvent` details mirror the ctx objects**: `highlight-change` / `selection-change` detail is now `{ paths, nodes }` (was `{ highlightedPaths, highlightedNodes }` / `{ selectedPaths, selectedNodes }`); `node-drop` detail is the `NodeDropContext`; `copy` / `cut` detail is `{ operation, paths, nodes }`; `node-clicked` / `node-double-click` detail is a `NodeRef` (so `.node` still resolves).
- **Indent step is now its own knob, decoupled from the toggle column.** The flat-mode per-level indent (`paddingLeft = (level − 1) × step`) previously read `--wtv-column-width` — the same variable that sizes the toggle/icon gutter — so nesting density couldn't be tuned without also resizing the twistie column, and the effective 24px/level ran wide. The indent now reads `--wtv-indent-size` (repurposed from a dead alias that pointed back at `--wtv-column-width` and was never consumed), defaulting to `16px`. Set `--wtv-indent-size` alone to tune density (mirrors svelte-treeview's `--stv-node-indent-per-level`). The `/examples/basic` "Simple File Tree" card gains Condensed / Compact / Generous indentation buttons demoing it.
- **No default marker on leaf nodes.** The default `leafIconClass` is now `wtv__toggle-icon--leaf-none` (empty marker) instead of `wtv__toggle-icon--leaf` (the `•` bullet dot) — a leaf now renders an empty toggle slot that still reserves `--wtv-column-width`, so its label stays aligned under its expandable siblings. The bullet is still available by explicitly setting `leafIconClass="wtv__toggle-icon--leaf"`. Mirrors svelte-treeview. (Indent math was already `(level − 1) × column-width` and the leaf slot was already full-width, so no realignment was needed on this side.)
- **`--wtv-node-height` is now a live row-height knob, and labels truncate with an ellipsis.** The token was declared (`32px`) but consumed nowhere — row height was emergent from padding + line-height, and `.wtv__node-label` had no `white-space`/`overflow`, so long labels WRAPPED. Since web-treeview is the virtual-scroll package (translateY math assumes uniform `index × rowHeight`), a wrapping row silently desynced the scroll position. Now `.wtv__node-content` gets `min-height: var(--wtv-node-height)` (+ `min-width: 0` so the flex label can shrink) and `.wtv__node-label` gets `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`. Rows stay a uniform height regardless of label length; override the label hook + raise `--wtv-node-height` for multi-line rows. (svelte-treeview intentionally leaves `.stv__node-label` a bare hook because it isn't virtual-scroll-first, and it never had a node-height token — that token was a web-treeview-only leftover.)
- **A rapid double-click on the same row no longer toggles twice** (consequence of the new double-click detection): in `expand` / `expand-and-focus` modes two clicks within 400ms previously expanded then collapsed (and a fast re-click on a checkbox row toggled it back); the second click is now consumed as part of a double-click gesture and fires `onNodeDoubleClick` instead. Distinct single clicks (>400ms apart) toggle as before. Three `e2e/interaction.spec.ts` cases that re-clicked the same row to assert a toggle were updated to space the clicks past the double-click window. Mirrors `@keenmate/svelte-treeview`.

### Fixed

- **`displayValueFallback` now actually shows when the display member is absent — and no longer crashes the sort.** `getNodeDisplayValue` returned `getField(node.data, displayValueMember)` verbatim even when that field was missing, so a node with no value yielded `undefined`. That (a) skipped the documented member → callback → fallback resolution order, and (b) threw `Cannot read properties of undefined (reading 'localeCompare')` in the display-value sort tiebreak (`src/ltree/ltree.ts`). Because `displayValueMember` defaults to `'displayValue'`, ANY data lacking that exact field hit it — i.e. the rc06 `displayValueFallback` feature was effectively dead for the common case. A missing member now falls through to the callback/fallback (never `undefined`); `getNodeSearchValue` got the identical guard so the indexer can't hit it either. Regression-covered by a new "Display Value Fallback" card in `test/data.html` + `e2e/data.spec.ts`.
- **Touch drag-and-drop under touch environments (most visibly Chrome DevTools
  device emulation).** The native `draggable` attr swallowed the synthetic
  `touchmove`/`touchend` stream (Chrome tried to hand the gesture to its
  mouse-driven HTML5 drag engine), freezing the drag mid-flight. On `touchstart` the
  node's `draggable` is now toggled off synchronously and restored on
  `touchend`/`touchcancel`. Scoped to touch, so mouse-drag is unaffected.
- **`drop-zone-start` silently dropped the `px`/`%` string form (migration regression).**
  The config contract is `number | string` ("a number is a percentage of node
  width; a string is used as-is"), and the old property setter passed strings
  through — so `el.dropZoneStart = "50px"` worked. The migration wired the input to
  `toInt()`, which narrowed it to an integer, so a `px` string was coerced to a bare
  number and re-interpreted as a **percentage**. Restored parity with a dedicated
  `toCustom<number | string>` converter (bare-numeric attribute → number/percentage,
  matching the old `parseInt`; anything else kept as a string). The
  `examples-drag-drop.html` "33% or 50px" control now behaves as advertised.
- **`drag-drop-mode` IntelliSense/manifest description listed wrong values.** It read
  "off / internal / self / …"; the actual values are `none` (off), `self`, `cross`,
  `both`. Corrected the `InputDef` description (feeds `custom-elements.json` /
  web-types).
- **Every property/attribute change rebuilt the entire tree, even purely cosmetic ones (A2 value-compare guard).** `buildConfig()` has no per-key dirty tracking — it resends EVERY set member + callback on any change — so `updateProps`'s recreation guard, a presence check (`updates.X !== undefined`), fired a full LTree teardown + `insertArray` (fresh node objects) on changes that touched nothing structural (a theme class, a cosmetic prop). The guard now compares each incoming value against the one baked into the live tree (`changed(next, current)`) and only recreates on a REAL change; references are stable across resends (`buildConfig` copies stored fields, it doesn't rebuild closures), so identity compare is sound for callbacks and string compare for members. This closes the perf half of the state-preservation issue below — cosmetic changes now cost nothing. Regression-covered by the "A2 guard" block in `e2e/state-persistence.spec.ts` (a same-value resend recreates NOTHING; a genuine change still does, asserted via the init logger's "Recreating LTree" line). **Sub-fix exposed by A2:** `expandLevel` is baked into the LTree's construction closure and was only ever *applied* as a side-effect of the (previously constant) recreation, so once cosmetic recreations stopped, a runtime `expandLevel` change did nothing. It's now tracked on the controller (`_expandLevel`), a real change forces the recreation explicitly, and — unlike a member change, which PRESERVES expansion — an explicit `expandLevel` change RE-SEEDS expansion at the new level (skips `_reapplyExpanded`). Covered by the `expandLevel=0/3` cases in `e2e/basic.spec.ts`.
- **Setting `sortCallback` at runtime was silently ignored.** Its property setter (`web-component.ts`) assigned the field but — unlike every other member/callback setter — never called `_scheduleUpdate()`, so the new sorter never reached the controller and the tree kept its old order. Added the missing `_scheduleUpdate()`; a fresh `sortCallback` reference is a real change under the A2 guard, so it now recreates the tree and re-sorts.
- **Changing any property/attribute at runtime silently reset the highlight set, checkbox selection, and expansion to their defaults.** Every config change resends the full config (`buildConfig()` → `treeview.update(...)`), whose member keys re-trigger `insertArray` — a full data re-insert that creates fresh node objects. Runtime state that lived ON the nodes (`isHighlighted`, `isSelected`, `visualState`, `isExpanded`) was wiped by that re-insert, so e.g. toggling a theme or a cosmetic prop after the user had highlighted/checked/expanded rows lost their state. Fixed web-grid-style by moving the source of truth off the nodes: the renderer now reads highlight + checkbox `checked` straight from the controller-owned `snapshot.highlightedPaths` / `snapshot.selectedPaths` (which survive the re-insert); `_reapplyRuntimeSelection()` re-applies the selection set onto the fresh nodes' `isSelected` and recomputes cascade `visualState` after every `insertArray`; and expansion (consumed by the LTree's own flattening, so it stays on the node) is captured before the re-insert (`_collectExpandedPaths`) and restored after (`_reapplyExpanded`). Regression-covered by `e2e/state-persistence.spec.ts`. (The wasteful re-insert on cosmetic changes is now ALSO eliminated — see the A2 value-compare guard above.)
- **Switching `checkboxMode` at runtime left an indeterminate parent stuck at `[-]`.** The setter / `updateProps` just assigned the field without re-deriving visual state. Ported `_reconcileVisualStatesForMode()` from svelte-treeview (switching to `independent` PROMOTES an indeterminate node to fully checked; switching to `cascade` recomputes the parent dashes) and wired it into both the setter and the `updateProps` checkboxMode branch. Combined with the state-preservation fix above, the switch now sticks across the config-triggered re-insert. Regression in `e2e/checkbox-mode.spec.ts`.
- **A desktop drag could drop onto a node with `isDropAllowed=false`.** web-treeview only enforced the per-node opt-out on the touch path; the desktop `dragOver` / `drop` / internal handlers + the glow-zone drop only checked the drag *mode*. Added the `node.isDropAllowed` gate to every desktop path, matching svelte-treeview. Regression in `e2e/drag-drop.spec.ts` (no-drop-node section).
- **A node crossing the leaf↔folder line kept a stale toggle marker.** Dropping/adding a child onto a leaf left it showing an empty leaf slot (no ▼) instead of an expand arrow, and moving/deleting the last child out of a folder left a phantom ▼ on the now-empty node. Two causes, both fixed: (1) `updateNode` only ever flipped the `expanded` class of a node that was *already* a folder — it never rebuilt the marker when `hasChildren` changed (create built it correctly, so create-vs-update had diverged); extracted a single `_applyToggleClasses(toggle, node)` helper that rebuilds the class from `hasChildren`, called by both create and update. (2) The reconcile-skip check re-rendered a node only when its `data-rev` or `data-expanded` changed, but `hasChildren` isn't captured by `_rev` (adding/removing a child doesn't bump the *parent's* `_rev`), so the transition was skipped before `updateNode` even ran; `hasChildren` is now tracked as a `data-has-children` attribute and included in the skip check, exactly like `data-expanded`. Regression-covered in `e2e/branch-operations.spec.ts` (leaf→folder via insertBranch, folder→leaf via deleteBranch keepParent).
- **Interactive-state DOM asymmetry eliminated — every `wtv__node-content--*` marker now lives on the content pill.** `draggable` and the `--draggable` / `--cut` / `--dragged` classes were applied to the OUTER `.wtv__node` (a consequence of event delegation making the whole row a drag handle + the reconciler keying on the outer node), while `--highlighted` / `--focused` / `--glow-*` already lived on the inner `.wtv__node-content`. That split is what made the earlier hover/active/dragged bugs possible (a class named for the content painting on a full-width parent). Moved `draggable` + all four classes onto `.wtv__node-content`, matching svelte-treeview (which puts `draggable` on `.stv__node-content`). The delegated `dragstart`/touch handlers are unchanged — they still resolve the row via `closest('.wtv__node')` — so only the grab handle narrows to the content pill (excludes the indent gutter, exactly like svelte). `data-rev`/`data-expanded`/`data-tree-path` stay on the outer node (the reconciler's key); the outer node now carries only structure (indent, min-height, `data-*`), never a visual-state class.
- **Pressing a row flooded the indent gutter + toggle column with the active background.** `.wtv__node:active` painted on the full-width outer `.wtv__node` (same outer-vs-content trap as hover). Scoped it to `.wtv__node-content:active` so the press feedback is a rounded pill on the content, and the outer node stays transparent. (svelte-treeview has no row press-background at all.)
- **Selected/hovered rows didn't "feel" like svelte-treeview** despite identical DOM — four token/CSS defaults had drifted. (1) **Font:** `--wtv-font-family` fell back to `inherit`, so the tree picked up the host page's font (often a serif); now defaults to the same system sans-serif stack svelte-treeview ships. (2) **Compactness:** the newly-wired `--wtv-node-height` was `32px` applied as `min-height` on `.wtv__node-content` — the element that paints the highlight — inflating the selected block; moved the floor to the ROW (`.wtv__node`) and dropped the default to `24px`, so rows are compact and the highlight hugs its text (nowrap already keeps virtual-scroll rows uniform, so no min-height on the content is needed). (3) **Rounding:** the base `.wtv__node .wtv__node-content` (2-class) hardcoded `border-radius: 0`, out-specifying the single-class `--highlighted`/`--focused` modifiers and squaring off their pill; base now rounds via `--wtv-border-radius-sm` like svelte's base content. (4) **Hover shape + padding:** hover painted on the full-width outer `.wtv__node` (a flat bar spanning indent + toggle) and node padding was flush-left (`… 0`); hover now paints on `.wtv__node-content` and padding is symmetric, so hover/highlight render as a rounded, content-hugging, inset pill exactly like svelte-treeview.
- **Dragging a node shoved its row (and highlight background) rightward, looking like a phantom indent.** `.wtv__node-content--dragged` applies `transform: scale(0.95)`, but web-treeview lands that class on the FULL-WIDTH `.wtv__node` (it drags the outer element; svelte-treeview scales the content-sized `.stv__node-content` instead). With the default center transform-origin, shrinking a full-width row pulls its left edge — and its gray highlight — inward by ~2.5% of the tree width on drag start. Added `transform-origin: left center` so the lift/dim shrink stays anchored at the left and the row no longer moves horizontally. (The visible "missing toggles" alongside it was the empty leaf toggle slots — leaves reserve the `--wtv-column-width` gutter but render no marker since the default `leafIconClass` is `--leaf-none` — made obvious by the rightward shove; folders keep their arrows throughout a drag.)
- **Floating drop zones and glow snap-zones rendered as unstyled text piled at the row start.** The `wtv__` BEM rename updated the CSS selectors (`.wtv__drop-zones--<layout>`, `.wtv__drop-zone--<pos>`, `.wtv__node-content--glow-<pos>`) but three class-emitting sites in `dom-renderer.ts` still produced the OLD flat names (`wtv-drop-zones-<layout>`, `wtv-drop-<pos>`, `wtv-glow-<pos>`). With no matching selector each `.wtv__drop-zone` kept only its base `position: absolute` with no offsets — collapsing all three zones onto 0,0 of the fixed overlay and losing their background colors — while the glow indicator was added under a name its own removal call never cleared. Emitters realigned to the BEM names; a full class-inventory audit (both directions) confirms no other stale `wtv-*` class strings remain.

### Internal

- **Example pages consolidated into `@keenmate/svelte-treeview`'s topic taxonomy.** The root demos were reorganized to mirror the sibling package, one page per topic with coded sections (BU/DS/SF/IN/DD/IC/TT/CM/CL/TE/RS/TH/PF/LG), live control panels, and the shared floating chapter-nav: `examples-api.html` → **`examples-data.html`** + **`examples-search.html`**; `examples-multiselect.html` → **`examples-interaction.html`**; `examples-templates.html` → **`examples-context-menu.html`** + **`examples-custom-layout.html`** (the two `examples-ios-files*.html` variants merged into one CL section with a Vanilla ⇆ lit-html renderer toggle over a shared headless `TreeController`); NEW **`examples-responsive.html`** (the rc06 `NodeRenderContext` — resizable-container + device-adaptive demos) and NEW **`examples-tree-editor.html`** (add/remove/rename/reorder + clipboard workbench); a `TC01` theme-comparison section folded into `examples-theming.html`. `index.html`'s card registry and the README/`docs/examples.md` pointers were rewired to the new set. BU01 (basic) now renders the full row-offset composition — toggle gutter (`--wtv-column-width`) + content padding + per-level indent — so the fixed root gap is legible and clearly separate from `--wtv-indent-size`. Every page now draws its layout from the single shared `examples-shared.css` (aligned with `@keenmate/web-multiselect`'s), with page-level `<style>` reserved for genuinely demo-specific markup; the shared sheet gained the `form` / `.form-actions` / `.demo-area > button` helpers and a uniform `.controls select` / `input` style so control panels read the same everywhere.
- New e2e fixture `/test/clipboard-extended.html` + `e2e/clipboard-extended.spec.ts` covering Delete (key + API + `beforeDelete` block), the paste-transform null-skip + `skipped` count, and the `onTreeKeydown` suppression. Existing `/test/*` fixtures and specs updated to the ctx-object signatures.
- **CSS custom-property cleanup.** `--wtv-node-padding` is now actually wired onto `.wtv__node-content` (it mirrors svelte-treeview's `--stv-node-content-padding`, which *is* consumed there — web-treeview declared it but never used it; pixels unchanged, left stays `0` so the highlight hugs the label). Removed 7 dead tokens with no consumer and no used svelte-treeview counterpart: `--wtv-border` (+ its now-orphaned `--wtv-border-width-base`), `--wtv-toggle-size` (a redundant alias of `--wtv-column-width`), `--wtv-transition-normal`, `--wtv-easing`, `--wtv-border-radius-md`, `--wtv-font-size-base`. A both-directions token/class audit now reports no remaining phantom variables.
- `examples-drag-drop.html` now hands each tree a `structuredClone` of its seed-data const (instead of the const itself), so in-place tree mutations can't pollute the shared literal and a hot-module reload — which re-runs interaction state but not the const literals — starts clean.
- **Runtime state moved off the node objects (web-grid house-pattern alignment).** Highlight + checkbox selection are read from controller-owned sets via the render snapshot (like `focusedNode`/`cutPaths` already were); selection is re-applied + visual state recomputed after each re-insert; expansion is captured/restored around a re-insert. New helpers on `TreeController`: `_reapplyRuntimeSelection`, `_reconcileVisualStatesForMode`, `_collectExpandedPaths`, `_reapplyExpanded`, `_applyToggleClasses`. Note: this deliberately diverges web-treeview's state model from svelte-treeview's (state-on-reactive-nodes) — the accepted trade for aligning with the web-grid pattern.
- **`examples-drag-drop.html` "Drag Between Trees" panel brought to svelte-treeview parity** — adds the Selection-mode (single/multi), Built-in-keyboard-shortcuts, and Show-drop-zone-when-empty controls; wires cross-tree clipboard (paste transform with `uniqueName`, self-paste redirect, copy/cut/paste/delete logging), live source/target highlight readouts, multi-drag cross-tree fan-out via `ctx.dragged`, and a 🔒-pinned (`isDraggable:false`) node (wired before `.data` so the stored flag is correct).
- New e2e coverage: `e2e/checkbox-mode.spec.ts` + `/test/checkbox-mode.html`, `e2e/state-persistence.spec.ts` (now also the A2-guard block — cosmetic resends don't recreate, genuine changes do), a no-drop-node section + a `drag-drop-mode` same-tree gate (`self`/`cross`) in `e2e/drag-drop.spec.ts`, and leaf↔folder toggle-transition tests in `e2e/branch-operations.spec.ts`.

### Notes

- Virtual-scroll uniform-row-height (svelte-treeview rc14's `flatGap` fix) is **N/A**
  here: web-treeview is virtual-scroll-first and already enforces uniform rows
  (single-line label truncation + `min-height`), with no per-row level-transition
  margin in flat mode. No change required.

## [2.0.0-rc05] - 2026-06-25 [PUBLISHED]

### Changed (BlissFramework `/validate-web-component` cleanup — breaking)

Three batches of fixes landed against the `validation_2026-06-19_1918.md` punch-list. The RC cycle is still active so these are clean breaking renames — no deprecation aliases.

- **Selection / highlight / focus API normalized into three symmetric verb-families** (mirrors `@keenmate/svelte-treeview`). The imperative methods had drifted: `selectNode`/`selectNodes` were `@deprecated` aliases for the *highlight* set, `selectAll` highlighted (didn't check boxes), the highlight set cleared with `clearHighlight()` but the checkbox set with `deselectAll()`, `highlightNodes()` silently *replaced* the set, and there was no path-targeted checkbox setter or imperative focus method. Now three concerns × one shape. **Highlight (`highlightedPaths`):** `highlightNode(path, mode?, opts?)`, `highlightNodes(paths, opts?)` (**additive**), `setHighlightedPaths(paths, opts?)` (replace), `highlightAll(opts?)` (was `selectAll`), `clearHighlight(paths?, opts?)` (path-optional). **Selection (`selectedPaths`):** `selectNode(path, opts?)` (now checks the box + cascades), `selectNodes(paths, opts?)` (additive), `setSelectedPaths(paths, opts?)`, `selectAll(opts?)` (now checks every box), `deselectNode(path, opts?)`, `clearSelection(paths?, opts?)` (was `deselectAll`). **Focus (`focusedNode`):** new `focusNode(path, opts?)` / `clearFocus(opts?)`. Two shared types replace the inline literals: `HighlightMode = 'replace' | 'toggle' | 'range'` and `TreeMutationOptions = { silent?: boolean }` (both re-exported). `Ctrl+A` now calls `highlightAll()` (was the highlight-`selectAll`); the navigation methods (`navTo`/`navNext`/…) repointed from the old highlight-`selectNode` to `highlightNode`. Breaking within the RC: `deselectAll` → `clearSelection`; `selectAll` is now checkbox-all, with highlight-all moved to `highlightAll`; `clearHighlight({silent})` → `clearHighlight(undefined, {silent})`; `selectNode`/`selectNodes` are now real checkbox setters; `highlightNodes` is additive (use `setHighlightedPaths` for replace). `vite build` clean; full e2e green (135 passing).
- **Theming migration to Strategy B (`color-scheme` flipping + `light-dark()`)**. The four dark-mode-signal blocks in `_dark-mode.css` (~100 lines of `--wtv-*` variable redeclarations) collapse to a single `color-scheme: dark` / `color-scheme: light` declaration on the same signal selectors (~50 lines). Every color fallback in `variables.css` now uses `light-dark(<light>, <dark>)` and the variables flip automatically based on the inherited `color-scheme`. `:root` selector dropped from `variables.css` (the rc09 subtree-theming bug: a consumer wrapping `<web-treeview>` in `<div style="--base-accent-color: red">` couldn't override anything because variables were resolved at `:root`). Hover / active / selected switched to `color-mix` chains so highlights stay visible at any base luminance. `--wtv-context-menu-bg` now chains through `--base-dropdown-bg` → `--base-elevated-bg`. Per-instance `:host([data-theme])` selectors added alongside the existing `.wtv__container[data-theme]` so consumers using `<web-treeview data-theme="dark">` get a flip without needing the JS-prop forwarder.
- **CSS structure cleanup**. The duplicate non-BEM `.web-treeview` class added in `render()` is gone (the BEM `.wtv__container` already lived on the same element; layout properties moved there). `main.css` now declares `@layer variables, component, overrides;` and wraps every `@import` in `layer(...)` so consumers can override component rules from outside the shadow root without specificity wars or `!important`. The four CSS files lost their SASS-partial `_` prefix (`_variables.css` → `variables.css`, etc.) — they're plain CSS modules, not partials. The 17 section markers in `tree.css` upgraded from box-drawing-char `── Section ──` to the canonical `==== SECTION ====` banner format.
- **Public API rename (every `on*` event handler → `*Callback`; boolean prefixes per `naming-conventions.md`)**. The web-component config now follows the `*Callback` convention universally (`on*` is the Svelte idiom — kept inside the internal renderer→controller `NodeCallbacks` bridge, but removed from every consumer-facing surface):
  - `onNodeClicked` → `nodeClickedCallback`
  - `onNodeDragStart` → `nodeDragStartCallback`
  - `onNodeDragOver` → `nodeDragOverCallback`
  - `onNodeDrop` → `nodeDropCallback`
  - `onSelectionChange` → `selectionChangeCallback`
  - `onHighlightChange` → `highlightChangeCallback`
  - `onRenderStart` → `renderStartCallback`
  - `onRenderProgress` → `renderProgressCallback`
  - `onRenderComplete` → `renderCompleteCallback`

  Boolean Config props now follow the `is*` / `should*` rule:
  - `accordionExpand` → `isAccordionExpand`
  - `progressiveRender` → `isProgressiveRender`
  - `useFlatRendering` → `isFlatRenderingEnabled`
  - `virtualScroll` → `isVirtualScrollEnabled`
  - `alignNodeIcons` → `shouldAlignNodeIcons`
  - `allowCopy` → `isCopyAllowed`
  - `autoHandleCopy` → `shouldAutoHandleCopy`
  - `autoHandleMove` → `shouldAutoHandleMove`
  - `showCheckboxes` → `shouldShowCheckboxes`
  - `clickTogglesCheckbox` → `shouldClickToggleCheckbox`

  HTML attribute names stay unchanged (`show-checkboxes`, `allow-copy`, `accordion-expand`, `virtual-scroll`, etc.) — they're already short and readable; the renames apply only to the JS property / config surface. The `ATTRIBUTE_TABLE` in `web-component.ts` maps each kebab-case attribute to its renamed camelCase config key (single source of truth — `observedAttributes` and the `buildConfig()` body both derive from it). Rename applied by `scripts/rename-api.mjs`, kept in-tree.

- **`component-variables.manifest.json` repaired.** Prefix field `tv` → `wtv`, all 108 entries renamed (`tv-*` → `wtv-*`), stale entries fixed (`glow-above` / `glow-below` → `glow-before` / `glow-after` to match the code, added missing `wtv-cut-opacity` and `wtv-font-family`).

- **`VALIDATION-NOTES.md` register** now documents four accepted deviations (C-CST-4/10 namespace-style Logic split, C-CSS-1 lean strategy, C-TC-15 `data-ready` FOUC guard, C-NC-6 D-NC-7=C member-only structural extractors). Future validation runs downgrade matching flags to ⚠️ Exception instead of re-promoting them on every run.

### Fixed
- **Escape now clears the highlight set instead of the checkbox set** (parity with the svelte-treeview rc13 fix). The previous handler in `dom-renderer.ts` Escape branch called `deselectAll()` (clears the checkbox / `selectedPaths` set) — that was written before the rc06 three-level selection split; in the new model the user's "selection" after Ctrl/Shift+click is the highlight set (`highlightedPaths`), not the checkbox set. Now Escape runs in priority order: pending cut → highlight set → fall through. Checkboxes are *not* cleared by Escape; consumers wanting that call `clearSelection()` themselves.
- **`.wtv__node-content--focused` is now a pure CSS hook with no default styles** (parity with the svelte-treeview rc13 fix). The rc03 always-on marker shipped a subtle outline as a built-in "keyboard focus is visible even without a custom `focusedNodeClass`" default, but consumers who explicitly chose to ship no focus visual were stuck with the ring anyway. Now the rule is empty — apps that want a built-in focus look write their own CSS targeting `.wtv__node-content--focused` (or pass a class via `focusedNodeClass`). `--wtv-focused-outline` is no longer referenced and is dropped. `.wtv__node-content--highlighted` keeps a default look — but it's now a fallback that yields to a configured class (see the next bullet).
- **`addNode` now also seeds `isCollapsible` / `allowedDropPositions` on added/copied nodes** (parity with the svelte-treeview rc13 `addNode` seed fix). web-treeview's `addNode` already seeded the drag/drop flags (`isDraggable` / `isDropAllowed` / `isExpanded` / `isSelectable` / `isSelected`) from the `getIs*Callback` / `*Member` props — so the cross-tree "dropped node is frozen" bug that hit svelte-treeview never manifested here — but it skipped these last two, meaning a node copied via `copyNodeWithDescendants` could silently lose its `allowedDropPositions` restriction. Added for completeness.
- **Multi-drag now respects per-node draggability — a locked node (`isDraggable=false`) in the highlight set no longer rides along** (parity with the svelte-treeview rc13 fix). The `isMultiDrag` branch in the controller's `_onNodeDrop` built its move list from `_getTopLevelHighlightedPaths()` without re-checking draggability, so a pinned node that was Ctrl/Shift-highlighted alongside draggable siblings got moved despite the single-drag path being gated at drag start. Fix adds a `getNodeIsDraggable()` `.filter()` on the top-level paths. Regression coverage: new "Multi-drag with a locked node" section in `test/drag-drop.html` + a case in `e2e/drag-drop.spec.ts`.
- **`.wtv__node-content--highlighted` marker is now a FALLBACK — it no longer fights a configured `highlightedNodeClass`** (parity with the svelte-treeview rc13 fix). The `DomRenderer` added the marker unconditionally whenever `node.isHighlighted`, then *also* added `highlightedNodeClass` on top — so the marker's default background/outline was painted underneath the consumer's chosen highlight style and fought it (e.g. "Bold" showed bold text over the marker tint). Both render paths now gate the marker on the class being unset: `_createNodeElement` adds `--highlighted` only in the `else` branch of `if (highlightedNodeClass)`, and `_updateNodeElement` toggles it with `!!node.isHighlighted && !hasCustomHighlight`. The marker still supplies a default when nothing is configured (so `selectionMode='multi'` has visible feedback out of the box) and steps aside entirely once a highlight class is set. Note: web-treeview's diff renderer only re-renders a row when its `_rev` bumps, so switching `highlighted-node-class` on an *already-highlighted* row doesn't hot-swap the class the way the Svelte reactive binding does — set the class before the row is highlighted. Covered by the new `test/highlight-focus.html` fixture + `e2e/highlight-focus.spec.ts` (7 tests).
- **`collapseNodes`, `collapseAll`, `expandAll` now bump `_rev` on every `isExpanded` mutation** (parity with `expandNodes`). Mirrors the rc13 `@keenmate/svelte-treeview` fix where the same gap manifested as a stale toggle chevron (collapsed node, chevron still pointing down) in `clickBehavior='select'` dblclick-collapse. The DOM renderer here keys node refreshes off `data-expanded` directly, so the user-visible symptom didn't surface — but custom `TreeViewRenderer<T>` implementations that key off `_rev` (matching the documented invariant) would have hit the same staleness. Four sites fixed in `src/ltree/ltree.ts`: `expandAll`'s `setExpandedRecursive`, `expandAll`'s spine-walk, `collapseAll`'s `collapseRecursive`, and `collapseNodes`. Each is guarded by an "actually changed" check so already-correct rows don't churn.
- **`tsc --noEmit` is clean again — the two unimported UMD loglevel copies are excluded from the project**. `src/vendor/loglevel/loglevel.js` and `loglevel-plugin-prefix.js` are the original UMD distributions kept for reference only; the code imports the `-esm.js` variants via `index.js` / `prefix.js`. Under the project's `declaration: true` + `emitDeclarationOnly: true` config the UMD IIFE wrapper can't be represented in declaration emit and threw `TS9005` ("requires using private name 'Logger'") on a standalone `tsc --noEmit -p tsconfig.json` run. The `vite build` dts pipeline already skipped them, so the real build never surfaced it — only the standalone typecheck did. Both files are now in the tsconfig `exclude` array (with an inline comment), so the standalone check and the build agree. The imported ESM versions are untouched; declaration output is unchanged.

### Added
- **`.wtv__node-content--highlight-glow` built-in highlight flavor** (parity with `@keenmate/svelte-treeview`'s `.stv__node-content--highlight-glow`). A fifth opt-in highlight class joining bold / border / brackets — a tinted background plus an accent-colored soft `box-shadow` glow ring. Pass it via the `highlighted-node-class` attribute / `highlightedNodeClass` config. (The Svelte build also ships a `--highlight-fill` variant; web-treeview doesn't yet — tracked separately as it needs a dedicated `--wtv-highlight-bg` token.)

## [2.0.0-rc04] - 2026-06-19

### Changed
- **BEM class shape**: every CSS class now follows the BlissFramework `naming-conventions.md` BEM rule (`<prefix>__element--modifier`, two underscore levels max). Mechanical for elements (`.wtv-X` → `.wtv__X`, e.g. `.wtv-node` → `.wtv__node`, `.wtv-node-content` → `.wtv__node-content`, `.wtv-context-menu-item` → `.wtv__context-menu-item`). State classes are explicit modifiers — `.wtv-drag-over` → `.wtv__node-content--drag-over`, `.wtv-context-menu-item-disabled` → `.wtv__context-menu-item--disabled`, `.wtv-icon-expand` → `.wtv__toggle-icon--expand`, `.wtv-drop-zones-around` → `.wtv__drop-zones--around`. Highlight family folded into BEM modifiers too: `.wtv-highlight-bold` → `.wtv__node-content--highlight-bold` (same for border / brackets), and the always-on `.wtv-highlighted` / `.wtv-focused` markers introduced in rc03 are now `.wtv__node-content--highlighted` / `--focused`. One non-BEM utility kept: `.wtv__clickable` (was `.wtv-clickable`) — applied to both the toggle-icon span and the node-content div, so it stays as a standalone block. CSS variables (`--wtv-*`) are unchanged. `BlissFramework/guidelines` reservation table now lists `wtv` (web-treeview) and `stv` (svelte-treeview) instead of the legacy `ltree` exception. The full rename was applied by `scripts/rename-bem.mjs`, kept in-tree.

## [2.0.0-rc03] - 2026-06-18 (unpublished)

Catch-up release pulling forward the features `@keenmate/svelte-treeview` shipped from `5.0.0-rc05` through `5.0.0-rc10` so the two packages expose the same surface again. Public API parity is the goal — prop names, method signatures, callback shapes, CSS class names, and event semantics mirror the Svelte side.

### Changed (5.0.0 consolidation rename)
- **CSS class prefix: `.ltree-*` → `.wtv-*`** across every class the package ships and applies. Every selector consumers may have written against the tree's DOM (e.g. `.ltree-node`, `.ltree-node-content`, `.ltree-checkbox`, `.ltree-context-menu`, `.ltree-drop-before`, `.ltree-glow-child`, etc.) must be renamed to the `wtv-` prefix. The `ltree-` prefix was inherited from the internal "LTree" data-structure name and leaked an implementation detail into the public CSS API; the new prefix is package-specific and parallels svelte-treeview's `stv-*` after the same 5.0.0 rename.
- **CSS variable prefix: `--tv-*` → `--wtv-*`** for the same reason. Every variable consumers override for theming (`--tv-accent-color`, `--tv-bg-color`, `--tv-node-height`, etc.) must rename to `--wtv-*`. The base-layer (`--base-accent-color`, `--base-text-color-1`, etc.) is **unchanged** — those are the shared KeenMate design tokens and continue to feed the component variables.
- **`.wtv-selected-{bold,border,brackets}` → `.wtv-highlight-{bold,border,brackets}`**: the three opt-in flavor classes you assign via the `highlightedNodeClass` prop are renamed to match the rc03 three-level model. In rc03 "selected" means the checkbox/data-state set (`selectedPaths`); "highlighted" means the multi-select set (`highlightedPaths`) — these classes paint the *highlighted* set, so the new name matches the semantics.
- **New always-on `.wtv-highlighted` marker class** applied to every node in the highlight set (in addition to whatever `highlightedNodeClass` you opt into). Ships a subtle default style (`--wtv-highlighted-bg` + `--wtv-highlighted-outline`) so enabling `selectionMode='multi'` produces visible feedback without configuring `highlightedNodeClass`. Pair it with `highlightedNodeClass="wtv-highlight-bold"` (or your own) for layered styling.
- **New always-on `.wtv-focused` marker class** applied to the single focused node, with a subtle default outline so keyboard navigation is visible without configuring `focusedNodeClass`.

### Added
- **Checkbox UI (`shouldShowCheckboxes`, `checkboxMode`, `beforeCheckboxToggleCallback`)**: Mirrors svelte-treeview rc06+. The DOM renderer draws an `.ltree-checkbox` element between the toggle column and the node content when `shouldShowCheckboxes` is true and the node is `isSelectable`. Clicks route through a new `nodeCallbacks.onCheckboxToggle` → `controller._onCheckboxToggle(node)` which honors:
  - **`checkboxMode='independent'`** (default): each checkbox is standalone; toggling a parent does NOT touch descendants and a parent never auto-checks itself from its descendants.
  - **`checkboxMode='cascade'`**: toggling a parent cascades to every descendant; a parent's `visualState` reflects its descendants (`selected` / `notSelected` / `indeterminate`) and is synced back to its `isSelected`.
  - **Bulk via highlight**: when the toggled node is in a multi-highlight set (`highlightedPaths.size > 1`), the toggle applies to every highlighted node.
  - **`beforeCheckboxToggleCallback(node, checked, affectedPaths)`** interceptor: return `false` to cancel, return a `string[]` to override which paths are actually affected, or return `void` to apply unchanged.
  - **`shouldClickToggleCheckbox`** (boolean, default `false`): when `true` AND `shouldShowCheckboxes` is on AND the node is selectable, a plain click on the node label runs the checkbox-toggle path instead of focusing/highlighting. Expand-on-click still fires when `clickBehavior` is `'expand'` or `'expand-and-focus'`.
- **`theme` prop / attribute** (`'dark' | 'light' | null`): Per-instance theme override forwarded to the root `.ltree-container` as `data-theme="..."`. The new `_dark-mode.css` partial flips the `--tv-*` color tokens against four signals — OS preference (`@media (prefers-color-scheme: dark)`), framework theme classes (`[data-theme="dark"]`, `[data-bs-theme="dark"]`, `.dark`), per-instance `data-theme` on the container, and symmetric `light` variants so a single tree can force light on a dark page. Default behaviour with `theme=null|undefined` is to inherit from the page. Mirrors `@keenmate/svelte-treeview` rc10's `theme` prop.
- **`getIsExpandedCallback`, `getIsSelectableCallback`, `getIsSelectedCallback`, `getIsDropAllowedCallback` props**: Callback variants for the matching `is*Member` data-field props, matching the same pattern as the existing `getIsDraggableCallback` / `getIsCollapsibleCallback` / `getAllowedDropPositionsCallback`. Seed-only: invoked once per node at `insertArray` / `addNode` time so subsequent user mutations (checkbox clicks, expand button) aren't overridden by the callback. Precedence: callback > member > default. Mirrors `@keenmate/svelte-treeview` rc09–rc10. Also: `getIsDraggableCallback` is now actually applied at seed time (previously the prop existed but didn't run during insert). New `getNodeIsDropAllowed(node)` method on the LTree mirrors the lazy lookup helpers (`getNodeIsDraggable`, `getNodeIsCollapsible`).
- **`isAccordionExpand` prop / `accordion-expand` attribute** (boolean, default `false`): Per-parent accordion behaviour — expanding a node via the toggle UI automatically collapses any expanded siblings. Respects `isCollapsibleMember` / `getIsCollapsibleCallback` (non-collapsible siblings are not force-collapsed). Programmatic `expandNodes` / `expandAll` are unaffected. Implemented via a new `toggleNodeExpanded(path)` method on the controller / facade; the DOM renderer's toggle-icon click now routes through it. While here, the renderer's toggle now also matches svelte-treeview's gate of blocking the toggle entirely on nodes where `getNodeIsCollapsible(node)` is false. Mirrors `@keenmate/svelte-treeview` rc03.
- **Array variants + option bags on `expandNodes` / `collapseNodes` / `expandAll` / `collapseAll`**: all four now accept `string | string[] | null` instead of a single path. `expandNodes` and `expandAll` take `{ exclusive?: boolean; noEmit?: boolean }`; `collapseNodes` and `collapseAll` take `{ noEmit?: boolean }`. `exclusive` collapses anything off the union-of-spines so downstream listeners (URL sync, virtualised renderers, transition animations) don't see the intermediate fully-collapsed state. `noEmit` skips the change emission so consumers can batch several mutations and emit once at the end via `tree.refresh()`. Single emit per call regardless of array length. Mirrors `@keenmate/svelte-treeview` rc08.

### Changed
- **`DropPosition` renamed `'above' | 'below' | 'child'` → `'before' | 'after' | 'child'`** for full naming parity with svelte-treeview (which renamed the same in its rc02). Knock-on effects:
  - Per-node `allowedDropPositions` data arrays must change from `['above', 'below']` → `['before', 'after']`. Same for the values returned by `getAllowedDropPositionsCallback`.
  - The `position` argument of `nodeDropCallback`, `beforeDropCallback`, `moveNode`, `pasteNodes`, `copyNodeWithDescendants` is now `'before' | 'after' | 'child'`.
  - CSS class names follow: `.ltree-drop-above` → `.ltree-drop-before`, `.ltree-drop-below` → `.ltree-drop-after`, `.ltree-glow-above` → `.ltree-glow-before`, `.ltree-glow-below` → `.ltree-glow-after`. Consumers theming the glow indicators or styling the drop zones via these classes will need to update their selectors.
  - CSS variables follow: `--tv-glow-above-*` → `--tv-glow-before-*`, `--tv-glow-below-*` → `--tv-glow-after-*`.
  - `dropZoneLayout` values (`'around' | 'above' | 'below' | 'wave' | 'wave2'`) are **unchanged** — those are layout names (where the floating zones sit), distinct from position values (which target the floating zones identify). The CSS class names `.ltree-drop-zones-above` / `.ltree-drop-zones-below` likewise stay.
- **Drag-and-drop: multi-drag, non-highlighted drag replaces highlight, `shouldAutoHandleMove` opt-out**:
  - **Multi-drag** (same-tree, `operation='move'`, `shouldAutoHandleMove=true`): when the dragged node is in `highlightedPaths` and the set has more than one entry, the controller moves every **top-level highlighted** subtree (a path whose nearest highlighted ancestor is NOT in the set). The first move uses the requested drop position; subsequent moves chain `'below'` the previously-moved node, so the whole set lands as siblings in source order: dropping `{A, B, C}` `'below D'` → `[D, A, B, C]`; `'above D'` → `[A, B, C, D]`; `'child of D'` → `D`'s children = `[A, B, C]`. Selected descendants of a top-level node are absorbed (they ride along inside their ancestor's subtree, not separately extracted).
  - **Non-highlighted drag**: dragging a node that isn't in `highlightedPaths` now replaces the highlight with that single node before the drag completes. Matches Windows Explorer / macOS Finder where mousedown on an unselected item selects it. Skipped when the node is already in the set (multi-drag) or is not selectable. Runs in a `requestAnimationFrame` after the browser commits the drag image so the source row's DOM isn't disturbed mid-drag.
  - **`shouldAutoHandleMove`** prop (boolean, default `true`): set to `false` to receive the `nodeDropCallback` callback without the controller mutating the tree (consumer handles the move). Mirrors svelte-treeview's `shouldAutoHandleMove`.
  - Mirrors `@keenmate/svelte-treeview` rc09.
- **Three-level selection model (`focusedNode` / `highlightedPaths` / `selectedPaths`)** — biggest behaviour change in rc03. Mirrors svelte-treeview rc06+.
  - **`focusedNode`** (was `selectedNode`): single focused node (click, arrow keys). The web component now dispatches `focused-node-changed` (was `selected-node-changed`) with `detail.focusedNode`. The controller getter / setter is `focusedNode`.
  - **`highlightedPaths`**: multi-select set built by Ctrl/Shift+click and arrow extensions. New methods `highlightNode(path, mode, options)` / `highlightNodes(paths, options)` / `clearHighlight(options)` / `getHighlightedNodes()` / `getHighlightedPaths()` / `isNodeHighlighted(path)`. The web component dispatches `highlight-change` with `detail.highlightedNodes` and `detail.highlightedPaths`.
  - **`selectedPaths`** is now the checkbox / data-state selection set (was: the multi-select set). When `shouldShowCheckboxes` is false, every change to `highlightedPaths` is mirrored into `selectedPaths` so consumers reading the form-style selection still reflect what the user picked via the mouse. With checkboxes visible, the two sets stay independent.
  - **`selectionMode` prop** (`'single' | 'multi'`, default `'single'`): in `'single'`, Ctrl/Shift+click degrade to plain click. In `'multi'`, Ctrl+click toggles, Shift+click range-extends.
  - **`shouldShowCheckboxes`**, **`shouldClickToggleCheckbox`** props added (wiring; checkbox UI ports in the next commit).
  - **`highlightChangeCallback`** callback added.
  - **`{ silent: true }`** option on `highlightNode` / `highlightNodes` / `clearHighlight` / `deselectAll` skips the change callback + mirror. Useful for URL-restore flows where firing the change would re-trigger external sync.
  - **`highlightedNodeClass`** (was `selectedNodeClass`) is the CSS class applied to every node in the highlight set. **`focusedNodeClass`** is new — applied only to the single focused node.
  - **`node.isHighlighted`** added to `LTreeNode` (the existing `node.isSelected` now means "checked", not "selected via mouse").
  - `selectNode` / `selectNodes` are kept as `@deprecated` aliases that forward to `highlightNode` / `highlightNodes`.
- **`.ltree-container` paints its own background**: `background: var(--tv-bg-color)` and `color: var(--tv-text-color)` are now declared directly on `.ltree-container` (previously the surface was inherited from whatever element the consumer wrapped the tree in). Lets the tree render a visible surface without a colored wrapper, and makes the dark-mode flip self-contained. Set `--tv-bg-color: transparent` to restore the pre-rc03 layered behaviour. Mirrors svelte-treeview rc10's `--ltree-bg`.

### Fixed
- **`isSelectedMember` / `getIsSelectedCallback` now actually seed `selectedPaths`**: the previous rc02 code applied the value (via the buggy routing — see below) to `node.isSelectable`, never to `node.isSelected`, and the controller never walked the tree post-`insertArray` to populate the `_selectedPaths` Set. Selecting nodes via the initial data field was therefore a no-op. The new `_seedSelectedPathsFromTree()` walk runs after every `insertArray` (constructor, `data` setter, and tree recreation) and adds every path where `node.isSelected` is truthy. Consumers reading `getSelectedPaths()` / `getSelectedNodes()` immediately reflect server-side initial selection. Mirrors svelte-treeview rc07.
- **`isSelectedMember` was being routed into the `isSelectableMember` factory slot**: In `mapToControllerConfig` the line `isSelectedMember: options.isSelectedMember ?? options.isSelectableMember` and the matching positional call to `createLTree` plumbed `isSelectedMember` into `_isSelectableMember`, so the value documented as marking nodes as initially-selected was actually flipping their `isSelectable` flag (and the real `isSelectable` couldn't take effect). The factory signature and the wiring are now distinct. While here, the controller's `createLTree` call passes the new `is*Member` / `getIs*Callback` props explicitly (parallel to `getIsDraggableCallback`) and `updateProps` recreates the tree when any of them changes.

---

## [2.0.0-rc02] - 2026-03-15 (unpublished)

### Added

#### Multi-Select
- **Ctrl+click** toggles individual nodes in/out of selection
- **Shift+click** range-selects between the last selected node and the clicked node
- Plain click replaces selection with a single node (backward-compatible)
- `rangeSelectionMode` config: `'visual'` (uses visible flat nodes, default) or `'logical'` (walks full tree)
- `selectNode(path, modifiers?)`, `selectNodes(paths)`, `deselectAll()`, `selectAll()` API methods
- `getSelectedNodes()`, `getSelectedPaths()`, `isNodeSelected(path)` query methods
- `selectionChangeCallback` callback and `selection-change` CustomEvent
- `range-selection-mode` HTML attribute on `<web-treeview>`
- `selectedPaths: Set<string>` in `TreeControllerSnapshot` for renderer access

#### Clipboard (Copy/Cut/Paste)
- Module-level clipboard singleton (`src/clipboard.ts`) enabling cross-tree copy/paste
- `copyNodes(paths?)`, `cutNodes(paths?)`, `pasteNodes(targetPath, transformData?, position?)` API methods
- `cancelCut()`, `hasClipboardContent()`, `getClipboardOperation()` helpers
- Cut nodes rendered with `.ltree-cut` class (dimmed via `--tv-cut-opacity: 0.4`, italic)
- Deep clone of node data and descendants with relative path preservation
- Cut+paste removes source nodes after successful paste

#### Keyboard Navigation
- Tree body gains focus on click (`tabindex="0"`)
- **Arrow Down/Up** — navigate to next/previous visible node at the same level (crosses parent boundaries)
- **Arrow Right** — expand and move to first child
- **Arrow Left** — move to parent node
- **Backspace** — collapse parent and move to it
- **Enter/Space** — toggle expand/collapse on current node
- **Home/End** — jump to first/last visible node
- **Ctrl+A** — select all visible nodes
- **Ctrl+C/X/V** — copy/cut/paste selected nodes
- **Escape** — cancel cut or deselect all
- Full navigation API: `navTo`, `navNext`, `navPrev`, `navInto`, `navOut`, `navBackOut`, `navToggle`, `navFirst`, `navLast`, `navNextSibling`, `navPrevSibling`
- `TreeNavigation<T>` and `TreeNavigationOverrides<T>` interfaces (`src/navigation.ts`)

#### Bulk Operations (LTree)
- `insertBranch(parentPath, data[])` — insert multiple children under a parent in one operation
- `replaceBranch(parentPath, data[])` — remove all children then insert new data
- `deleteBranch(path, keepParent?)` — remove a node and all descendants (optionally keep the parent)
- Single `_emitTreeChanged()` per bulk operation for efficient rendering
- Proxied through TreeController, WebTreeView facade, and WebTreeViewElement

#### Examples
- `examples-multiselect.html` — interactive demos: multi-select, keyboard navigation, cross-tree clipboard, bulk operations, range selection mode, clickBehavior setting (persisted to localStorage)

### Changed
- **`clickBehavior`** replaces `shouldToggleOnNodeClick` — new `ClickBehavior` type: `'select'` | `'expand'` | `'expand-and-focus'` (default)
  - `'expand-and-focus'`: single click selects + expands (same as old `shouldToggleOnNodeClick: true`)
  - `'select'`: single click selects only, double-click expands/collapses
  - `'expand'`: single click expands/collapses only, no selection
- `NodeCallbacks.nodeClickedCallback` signature extended with optional `SelectionModifiers` parameter
- `TreeControllerSnapshot` now includes `selectedPaths` and `cutPaths` sets
- DomRenderer click handler respects `clickBehavior` and skips toggle when Ctrl or Shift is held
- `.ltree-selected-border` uses `outline` instead of `border`+`padding` to prevent layout shift on selected nodes
- **Context menu `offset` middleware reduced from `4` to `0`**: The root menu's top-left now lands exactly at `(cursor.x + contextMenuXOffset, cursor.y + contextMenuYOffset)` with no implicit 4px vertical gap. Restores the pre-Floating UI positioning so consumers' `xOffset` / `yOffset` props are honored pixel-exactly. Submenu positioning is unchanged.
- **`scrollToPath` retries the DOM lookup across rAF frames before giving up**: With `isFlatRenderingEnabled` + `isProgressiveRender` (the default), `expandNodes` reveals new rows in rAF-deferred batches sized `initialBatchSize` (default 20) and doubling. Previously, `scrollToPath` queried the DOM after one microtask flush — only the immediate batch was rendered, so any target row past that batch produced a `console.warn("DOM element not found")` and the function returned `false` without scrolling or highlighting. Now retries for up to ~6 additional frames before giving up. Same fix as `@keenmate/svelte-treeview` rc-next.

### Removed
- `shouldToggleOnNodeClick` property/attribute — replaced by `clickBehavior`

---

## [2.0.0-rc01] - 2026-03-08

Complete rewrite as a framework-agnostic web component. The rendering engine, controller layer, and LTree core have been ported from `@keenmate/svelte-treeview` v4.0.0 to vanilla TypeScript with minimal runtime dependencies (`@floating-ui/dom` for context menu positioning, `flexsearch` for full-text indexing).

### Added

#### Core

- **Web Component** — `<web-treeview>` custom element with Shadow DOM, attribute/property binding, and SSR-safe base class
- **LTree Core Engine** — Hierarchical path-based tree data structure (`createLTree`) ported from svelte-treeview
  - Materialized path model (`1`, `1.1`, `1.1.2`) with configurable separator
  - Automatic parent path, level, and `hasChildren` calculation from paths
  - `insertArray`, `moveNode`, `removeNode`, `addNode`, `updateNode`, `applyChanges` mutations
  - `visibleFlatNodes` computed from expand/collapse and filter state
  - Full-text search indexing via FlexSearch with async batch indexing
  - `filterNodes` / `searchNodes` for tree filtering and search
  - `expandAll` / `collapseAll` / `expandNodes` / `collapseNodes`
  - `scrollToPath` with expand-ancestors, highlight, and smooth scroll options
- **TreeController** — Stateful controller managing tree logic, drag-and-drop, context menu, and progressive rendering
  - Ported from Svelte 5 runes (`$state`, `$derived`, `$effect`) to vanilla TS with `queueMicrotask` batching
  - Typed `EventEmitter` with `state-change`, `config-change`, `data-change` events
  - Snapshot pattern: controller emits frozen state snapshots, renderer never mutates controller
- **Pluggable Renderer Architecture** — `TreeViewRenderer<T>` interface for framework-specific renderers
  - `DomRenderer` — Default flat-mode DOM renderer with event delegation and keyed reconciliation
  - `setRenderer()` on `WebTreeView` to swap renderers at runtime without losing tree state
  - `RenderCoordinator` for progressive rendering with `requestAnimationFrame` batching
- **Batched Property Updates** — Web component property setters use `queueMicrotask` to coalesce multiple sync changes into a single update
- **Global API** — `window.components['web-treeview'].version()`, `.config`, `.register()`, `.getInstances()`
- **DOM Events** — Web component dispatches proper CustomEvents with `composed: true` to cross shadow DOM boundary: `node-clicked`, `selected-node-changed`, `node-drop`, `tree-changed`

#### Rendering

- **Two rendering modes** —
  - **Flat rendering** (`isFlatRenderingEnabled`, default `true`) — single DOM list with `paddingLeft` indentation
  - **Virtual scroll** (`isVirtualScrollEnabled`, default `false`) — only renders rows visible in the viewport, suitable for 100k+ node trees. Configurable via `virtualRowHeight`, `virtualOverscan`, `virtualContainerHeight`.
- **Progressive rendering** — `requestAnimationFrame`-batched rendering for smooth initial load of large trees
- **Full-width clickable node rows** — Entire node row is clickable including indent zone, with uniform hover highlight
- **Node row layout** — Each row is `[toggle/icon column] [content]` with unified `--tv-column-width` (24px) controlling toggle, icon, and indent step
- **Per-node icons** — `iconMember` (data field) and `iconCallback` (dynamic function) for assigning icons to individual nodes. `shouldAlignNodeIcons` reserves column width for alignment.
- **Custom render callbacks** — `renderNodeCallback`, `renderEmptyStateCallback`, `renderEmptyZoneCallback`, `renderLoadingCallback`, `renderHeaderCallback`, `renderFooterCallback`, `renderContextMenuCallback`

#### Drag and Drop

- **Full DnD support** ported from svelte-treeview
  - `dragDropMode`: `'none'` | `'cross'` | `'both'`
  - Drop zone modes: `'glow'` (CSS highlight) and `'floating'` (positioned drop targets)
  - Drop zone layouts: `'around'` | `'above'` | `'below'` | `'wave'` | `'wave2'`
  - Drop positions: `'above'` | `'below'` | `'child'`
  - Configurable `dropZoneStart` threshold for child zone
  - Per-node `allowedDropPositionsMember` for restricted drop positions
  - Copy operations with `isCopyAllowed` / `shouldAutoHandleCopy`
  - `beforeDropCallback` for validation/interception
  - Touch drag support with ghost element
  - Cross-tree drag detection via shared global state
- **Empty state vs empty zone** — `renderEmptyStateCallback` for informational "no data" display; `renderEmptyZoneCallback` for drop target in empty trees during drag

#### Context Menu

- **Multi-level context menu with Floating UI** — Viewport-aware positioning (flip, shift, offset). `ContextMenuItem` supports `children` for nested submenus at any depth. Submenus open on hover with a 150ms delay.
- **Unified ContextMenuItem interface** — Aligned types across `web-treeview`, `svelte-treeview`, and `canvas-tree`:
  - `ContextMenuEntry = ContextMenuItem | ContextMenuDivider` — discriminated union
  - `ContextMenuDivider` — `{ divider: true, label?: string }`. Named dividers render as `──── LABEL ────` (uppercase, letter-spaced).
  - `ContextMenuItem` fields: `label`, `id`, `icon`, `shortcut`, `isDisabled`, `isVisible`, `className`, `onclick`, `children`
- **Keyboard shortcuts** — `ContextMenuItem.shortcut` displays shortcut text and registers a `keydown` listener when menu is open. Escape closes the menu.
- **`renderContextMenuItemCallback`** — Per-item render callback with "fill or fall through" pattern for mixing custom and default items.
- **`contextMenuXOffset` / `contextMenuYOffset`** — Numeric offsets (px) applied via Floating UI `offset()` middleware.
- **`shouldDisplayContextMenuInDebugMode`** — Keeps context menu permanently open for debugging (ignores outside click and scroll).
- **Icon column alignment** — When any item in a menu level has an icon, all items reserve the icon column for label alignment.
- **19 scoped CSS variables** — `--tv-context-menu-*` variables for fully independent menu styling (bg, border, shadow, padding, font size, icon width, danger color, divider, disabled opacity).

#### CSS & Theming

- **Full CSS custom properties system** — All values flow from `--base-*` design system tokens through `--tv-*` component tokens with hardcoded fallbacks
- **`--base-*` variable alignment** — Uses canonical names from `@keenmate/theme-designer` (`--base-text-color-1`, `--base-text-color-3`, `--base-main-bg`, `--base-elevated-bg`)
- **90+ CSS variables** across 13 categories: colors, node states, typography, spacing, border radius, transitions, DnD glow indicators, DnD state colors, context menu, loading, empty zone, z-index layers
- **`customStylesCallback`** — Injects `<style>` into Shadow DOM for theme overrides
- **`component-variables.manifest.json`** — Machine-readable manifest of all base and component variables for `@keenmate/theme-designer`
- **`--tv-tree-min-height`** — Controls min-height for empty and loading states

#### Logging

- **Categorized Logging** — Runtime-configurable logging with categories: `TREEVIEW:INIT`, `TREEVIEW:DATA`, `TREEVIEW:INDEX`, `TREEVIEW:UI`, `TREEVIEW:DRAG`, `TREEVIEW:RENDER`
- **Performance Logging** — `enablePerfLogging()`, `setPerfThreshold()` for operation timing

#### Examples

- 8+ interactive example pages: basic usage, drag-drop, templates/context menus, programmatic API, logging, theming, icons grid, performance
- Example 3b: Node-aware context menu with `renderContextMenuItemCallback`, custom avatar/chip rendering, CSS variable config panel
- Live theme editor with `customStylesCallback` injection

### Changed

- **Architecture** — From monolithic web component to three-layer architecture:
  1. `WebTreeViewElement` (web component) — attribute/property binding, Shadow DOM
  2. `WebTreeView` (facade) — thin wrapper coordinating controller + renderer
  3. `TreeController` + `TreeViewRenderer` — decoupled state and rendering
- **Member Mapping Defaults** — Only `idMember` (`'id'`), `pathMember` (`'path'`), and `displayValueMember` (`'displayValue'`) have defaults. All other optional members are left `undefined` so LTree auto-calculates them from path structure.
- **`background-color:` → `background:`** — Themed surfaces use the `background` shorthand, allowing gradients or images through variables
- **Context menu offset handling** — Moved from controller (baked into raw coordinates) to renderer (applied as Floating UI `offset()` middleware)

### Removed

- **Svelte dependency** — No framework dependencies; pure vanilla TypeScript
- **Nested DOM rendering** — Replaced by flat rendering with CSS indentation for better performance at scale
