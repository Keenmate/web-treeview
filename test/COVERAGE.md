# E2E Test Coverage Checklist

Tracks which features of `web-treeview` have end-to-end test coverage in
`e2e/`. Each row is one user-observable feature. Status legend:

- `✗` — no coverage
- `△` — partial coverage (some paths)
- `✓` — covered

When a row is marked `✓`/`△`, the **Spec** column points at the file under
`e2e/` that exercises it, and **Fixture** at the dedicated HTML page under
`test/` (the specs hit no example pages, only fixtures). Known component bugs
are numbered in `test/NOTES.md` (`#N`); tests pinning them are `test.fail`.

Run privately: `npx playwright test -c node_modules/.pw-12520.config.mjs --workers=2`.

**Drag on WebKit:** the drag is pointer events since 2026-11-22 (core `createPointerDrag`, no HTML5 drag), so the
mouse-drag specs run on every engine — the old Windows-WebKit skip (`hasNoNativeDnd`, WebKit delivered no HTML5 `drop`
for a mouse drag) is gone. The touch-drag
specs (`touch-drag`, `drag-visuals` "touch: …") send real touch input through CDP `Input.dispatchTouchEvent` (the touch
drag is core `createPointerDrag`, driven by pointer events), so they run in Chromium only.

---

## 1. Rendering & data

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| Renders nodes at `expand-level` | ✓ | `basic.spec.ts` | `basic.html` |
| Dot-path hierarchy (`path-member`) | ✓ | `data.spec.ts` | `data.html` |
| Custom `tree-path-separator` (`/`, `::`) | ✓ | `data.spec.ts` | `data.html` |
| `insertResult` diagnostics (orphans, empty, duplicate) | ✓ | `data.spec.ts` | `data.html` |
| `labels` key `labels.noDisplayValue` (display fallback) | ✓ | `data.spec.ts` | `data.html` |
| Default display-value order, `order-member`, sibling `sortCallback` (descending, children kept) | ✓ | `data-members.spec.ts` | `data-members.html` |
| `sortCallback` called once per sibling group, never on the flat list (NOTES #16) | ✓ | `data-members.spec.ts` | `data-members.html` |
| `sorted` hint: pre-sorted data rendered as given, no sort runs, misordered child → `failed`; `addBranch` still re-sorts the affected parent | ✓ | `data-members.spec.ts` | `data-members.html` |
| `getDisplayValueCallback` | ✓ | `data-members.spec.ts` | `data-members.html` |
| `parent-path-member` / `level-member` / `id-member` | ✓ | `data-members.spec.ts` | `data-members.html` |
| `nodes` reassign re-renders, keeps collapsed state even when nothing was open (NOTES #17) | ✓ | `data-members.spec.ts` | `data-members.html` |
| Leaf ↔ folder toggle reconciliation | ✓ | `branch-operations.spec.ts` | `branch-operations.html` |
| Per-row class hooks (`getNodeClassCallback` / `getNodeContentClassCallback`) | ✓ | `feature-port.spec.ts` | `feature-port.html` |
| Per-node icons (`icon-member`, `icon-color-member`, emoji, core `renderIcon` order: element `renderIconCallback` > page hook, `null` falls through, built-ins never hooked, icon-font `<i class="wtv__icon …">`; page hook / own hook changes repaint in place, incl. a `renderNodeCallback` drawing `renderIcon` icons) | ✓ | `node-icons.spec.ts` | `node-icons.html` |
| `icon-set` (chevron/triangle/plus-minus/arrow, custom classes) | ✓ | `icon-set.spec.ts` | `icon-set.html` |
| Render ctx (device, container, node state) | ✓ | `render-context.spec.ts` | `render-context.html` |
| Empty-state / header / footer callbacks, empty drop zone | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| Render results (core `renderSlot`): string / Node / `null` = built-in / `false` = hidden for node, header, footer, empty state; node memo (cut repaint keeps a focused input); an unrelated input change keeps custom-rendered rows (same element, focus) and doesn't re-run the header / footer hooks, a replaced callback redraws; ctx `labels` / `isReadonly` / `isDisabled` (+ page-wide locale) change re-runs node + region callbacks in place (same row element) | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| `renderLoadingCallback` (NOTES #19; core `LoaderRenderContext`, cleanup, redraw on change), default `.wtv__loader`, page hook `window.components.renderLoadingCallback` (instance beats it), late `renderEmptyZoneCallback` (NOTES #20) | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| `labels` (`messages.noData`, `''` = nothing, `messages.dropHere`, `ariaLabels.loading` aria-label, `menuItems.*`; JSON attr + live), `loading` on/off; `messages.noResults` after a no-match search (`search-config.spec.ts`) | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| Page-wide labels (core `/locale`): flat full-key dictionary: drop pads `labels.dropBefore/After/Child` (instance wins per key), `localeChanged()` live re-render + `translateCallback`, page-wide `labels.noDisplayValue` repaint (state kept) | ✓ | `labels-locale.spec.ts` | `drag-visuals.html`, `render-callbacks.html`, `data.html` |
| `locale` input (C-CA-38): `{ctx.count}` in the search announcement via core `formatNumber` — element `locale` → page `window.components.locale.locale`; `auto` = unset; `TreeViewEngine` `locale` option (default `null`) + `update({ locale })` keeps the tree | ✓ | `locale-input.spec.ts` | `announce.html` |
| Public engine seam: `TreeViewEngine` + a custom `TreeViewRenderer`, no element (rows from the snapshot, click → engine → `onNodeExpand`, engine methods, own `translateCallback` beats the page-wide one, `labels` beat both; an engine given only `nodes` has the element's defaults and renders like `<web-treeview>`; a headless `TreeViewState` given only `data` has the same defaults; a partial `setOptions({ isReadonly })` keeps `renderNodeCallback` + regions and hands the renderer only its keys; an equal `tooltipDelay` object emits no `config-change`) | ✓ | `engine-custom-renderer.spec.ts` | `engine-custom-renderer.html` |
| `getCustomStylesCallback` lands in the shadow root | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| Custom CSS (core `createCustomStyles`): `custom-styles` / `customStyles` (callback wins), page-wide `window.components['web-treeview'].customStyles` on every tree + instance override (page `<style>` first), page `getCustomStylesCallback(ctx)` per tree, `@import` linked once in the document head and released on `destroy()` | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` (+ `custom-import.css`) |
| `body-class`, `leaf-icon-class`, `align-node-icons` (default on / off) | ✓ | `render-callbacks.spec.ts` | `render-callbacks.html` |
| Virtual scroll (DOM rows ≈ viewport + overscan, scroll window, far `scrollToPath`; a `25rem` container height sizes the window by the measured height) | ✓ | `virtual-scroll.spec.ts` | `virtual-scroll.html` |
| `flat-indent-size` (CSS length: bare number = px, invalid refused), runtime changes incl. `enable-progressive-render` (NOTES #9) | ✓ | `virtual-scroll.spec.ts` | `virtual-scroll.html` |
| `enable-progressive-render` batches complete, also after a mid-flight tree change (NOTES #10) | ✓ | `virtual-scroll.spec.ts` | `virtual-scroll.html` |
| Lazy load via `beforeExpandCallback` (async load → `addBranch` → expand; re-expand no reload) | ✓ | `lazy-load.spec.ts` | `lazy-load.html` |
| `beforeExpandCallback`: `false` cancels, rejection (warn), spinner + `aria-busy` while pending, repeat toggles ignored, keyboard waits for the load, no call for `expandAll` | ✓ | `lazy-load.spec.ts` | `lazy-load.html` |
| `node-expand` / `node-collapse` for click, keyboard, `expandNodes` / `collapseNodes`; none for `expandAll` / `collapseAll` | ✓ | `lazy-load.spec.ts` | `lazy-load.html` |

## 2. Expand / collapse

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| `expandNodes` / `collapseNodes` (string, array, `isExclusive`) | ✓ | `expand-collapse.spec.ts` | `expand-collapse.html` |
| `expandAll` / `collapseAll` (all, subtree, array, `isExclusive`) | ✓ | `expand-collapse.spec.ts` | `expand-collapse.html` |
| `expand-as-accordion` | ✓ | `basic.spec.ts` | `basic.html` |
| Exclusive expand collapses previously-open sibling | ✓ | `exclusive-expand.spec.ts` | `exclusive-expand.html` |
| `scrollToPath` highlights the target | ✓ | `basic.spec.ts` | `basic.html` |
| `expandedPaths` round-trip + `expanded-change`; `toggleNodeExpanded` `{ isSilent, isExclusive }`; isSilent expand/collapse family still re-renders | ✓ | `expand-members.spec.ts` | `expand-members.html` |
| `is-expanded-member` | ✓ | `expand-members.spec.ts` | `expand-members.html` |
| `getIsExpandedCallback` reading `node.data` on the initial load (NOTES #12) | ✓ | `expand-members.spec.ts` | `expand-members.html` |
| `is-collapsible-member` ignores toggle | ✓ | `expand-members.spec.ts` | `expand-members.html` |
| `scroll-highlight-class` / `-timeout` | ✓ | `nav-api.spec.ts` | `nav-api.html` |

## 3. Click, selection & focus

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| `click-behavior` expand / select / expand-and-focus | ✓ | `interaction.spec.ts` | `interaction.html` |
| Ctrl+click / Shift+click multi-selection | ✓ | `interaction.spec.ts` | `interaction.html` |
| Double-click (`node-double-click`); an intervening Ctrl/toggle click breaks it (NOTES #25) | ✓ | `feature-port.spec.ts` | `feature-port.html` |
| Selected / focused markers, `selected-node-class`, `focused-node-class` | ✓ | `selection-focus.spec.ts`, `focused-style-bug.spec.ts` | `selection-focus.html` |
| `selectNode` / `selectNodes` / `clearSelection` / `uncheckAll` loud + silent | ✓ | `silent-selection.spec.ts` | `silent-selection.html` |
| `rangeSelectionMode` visual | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| `rangeSelectionMode` logical includes collapsed descendants, forwards + backwards (NOTES #7) | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| `selectionMode='single'` blocks Ctrl/Shift click | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| `selectionMode='single'` blocks Ctrl+A / `selectAll` (NOTES #3) | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| Core `createSelection` rules: Ctrl+Shift adds the range, Shift keeps the anchor, single-mode Ctrl+click clears | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| `selectAll` moves focus + emits `focus-change` | ✓ | `range-selection.spec.ts` | `range-selection.html` |
| `selectAll`, assigning `selectedPaths` (+ silent replace), `focusNode` / `clearFocus`, `focus-change` payload | ✓ | `selection-api.spec.ts` | `selection-api.html` |
| Silent focus / select fire no `focus-change` (NOTES #11) | ✓ | `selection-api.spec.ts` | `selection-api.html` |
| Runtime state survives a config-change re-insert | ✓ | `state-persistence.spec.ts` | `selection-focus.html` |

## 4. Checkboxes

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| `show-checkboxes`, cascade vs independent | ✓ | `interaction.spec.ts` | `interaction.html` |
| `checkbox-mode` switch re-derives indeterminate | ✓ | `checkbox-mode.spec.ts` | `checkbox-mode.html` |
| `click-toggle-checkbox` | ✓ | `interaction.spec.ts` | `interaction.html` |
| `isSelectableMember` / `isCheckedMember` / `checkedPaths` | ✓ | `member-props.spec.ts` | `member-props.html` |
| `checkNode/checkNodes/checkedPaths=/checkAll/uncheckNode/uncheckNodes/uncheckAll` (+ silent) | ✓ | `checkbox-api.spec.ts` | `checkbox-api.html` |
| `cascade-check-policy` rolled-up / leaves / all | ✓ | `checkbox-api.spec.ts` | `checkbox-api.html` |
| `beforeCheckboxToggleCallback` (ctx, false cancels, `string[]` overrides) | ✓ | `checkbox-api.spec.ts` | `checkbox-api.html` |
| `disabled` (no pointer / keyboard / drag / drop / menu, not focusable, `aria-disabled`, dimmed, menu closes, code calls work, re-enable restores, reflects) | ✓ | `disabled-readonly.spec.ts` | `disabled-readonly.html` |
| `readonly` (no check / drag / drop / cut / paste / delete, menu items greyed; focus, keyboard nav, expand, selection, copy work; reflects) | ✓ | `disabled-readonly.spec.ts` | `disabled-readonly.html` |

## 5. Keyboard

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| Arrow Up/Down/Left/Right, Backspace, Enter (expand / collapse), Home/End | ✓ | `keyboard-nav.spec.ts` | `keyboard-nav.html` |
| PageUp/PageDown + Shift+Arrow/Home/End/PageUp/PageDown extend (multi; no-op in single) | ✓ | `keyboard-nav.spec.ts` | `keyboard-nav.html` |
| `navigationOverrides` (single-key override, `focusAndSelectNode` override, controller routing, runtime swap / `null`, `beforeKeydownCallback` first) | ✓ | `keyboard-nav.spec.ts` | `keyboard-nav.html` |
| Keyboard moves scroll the focused node into view (`block: 'nearest'`): PageDown ×3, End/Home, Shift+End, no scroll inside the viewport / on click, `focusAndSelectNode` override; virtual End/Home + PageDown | ✓ | `keyboard-scroll.spec.ts` | `keyboard-scroll.html`, `virtual-scroll.html` |
| `beforeScrollCallback`: ctx per source (`scroll-to-path` / `keyboard` / `paste`, container, default options), `false` skips (container + page still, `scrollToPath` resolves true), `{ block: 'start' }` re-aligns, keyboard instant; `scrollToPath` `shouldRevealContainer` reveals an off-screen tree / page stays put without it | ✓ | `before-scroll.spec.ts` | `before-scroll.html` |
| Motion level (core rc17): default speeds, `motion` none / snappy / smooth on the element, `window.components.motion`, a `data-motion` section, `none` stops the drop-zone bob, OS reduced motion beats `motion="smooth"` | ✓ | `motion.spec.ts` | `motion.html` |
| Delete key + `beforeDeleteCallback` | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `beforeKeydownCallback` returning false suppresses | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| Ctrl+C/X/V, Ctrl/Shift+Insert, Shift+Del, Esc cancels cut | ✓ | `keyboard-clipboard.spec.ts` | `keyboard-clipboard.html` |
| Cut rows are dimmed, Escape un-dims (NOTES #6) | ✓ | `keyboard-clipboard.spec.ts` | `keyboard-clipboard.html` |
| Copy + paste keeps both rows rendered (rows keyed by path, NOTES #8) | ✓ | `keyboard-clipboard.spec.ts` | `keyboard-clipboard.html` |
| `enable-keyboard-shortcuts=false` | ✓ | `keyboard-clipboard.spec.ts` | `keyboard-clipboard.html` |
| Ctrl+A selects visible selectable; Esc clears selection, keeps checks | ✓ | `keyboard-clipboard.spec.ts` | `keyboard-clipboard.html` |
| `focusAndSelectNode/Next/Prev/First/Last/Into/Out/Toggle/NextSibling/PrevSibling` API | ✓ | `nav-api.spec.ts` | `nav-api.html` |

## 6. Clipboard & mutation API

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| `addBranch` / positioned `insertBranch` (+ `orderMember`, `data-members.spec.ts`) / `replaceBranch` / `removeBranch`; `insertNode`; `processChanges` add / insert / update / remove (`mutation-api.spec.ts`) | ✓ | `branch-operations.spec.ts` | `branch-operations.html` |
| `addBranch` failed[] (mixed validity, empty / duplicate / not-under-parent / orphan), subtree insert, warn once; `replaceBranch` shape (NOTES #1) | ✓ | `branch-operations.spec.ts` | `branch-operations.html` |
| `replaceBranch` notifies the tree once (NOTES #2) | ✓ | `branch-operations.spec.ts` | (LTree direct) |
| Cut / paste branch, paste-into-self error | ✓ | `branch-operations.spec.ts` | `branch-operations.html` |
| Copy/paste/cut events, `beforeCopyCallback`, `beforePasteCallback` | ✓ | `feature-port.spec.ts` | `feature-port.html` |
| `nodeInputTransformationCallback` null skips | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `removeNodes()` API (no veto / no `node-delete`) | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `beforeCutCallback` veto / override, `nodeOutputTransformationCallback` on copy-paste | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `cancelCut` / `hasClipboardContent` / `getClipboardOperation` | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `auto-handle-paste=false` (event with entries, no mutation) | ✓ | `clipboard-extended.spec.ts` | `clipboard-extended.html` |
| `auto-handle-copy=false` (copy-drop only notifies) | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html` |
| `addNode/updateNode/removeNode/moveNode(s)/duplicateNodes/duplicateNode/processChanges` | ✓ | `mutation-api.spec.ts` | `mutation-api.html` |
| `duplicateNodes` without transform keeps rows rendered (NOTES #8) | ✓ | `mutation-api.spec.ts` | `mutation-api.html` |

## 7. Drag & drop

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| Single-tree drag, before / child positions | ✓ | `drag-drop.spec.ts` | `drag-drop.html` |
| `allowedDropPositionsMember` / `getAllowedDropPositionsCallback` | ✓ | `drag-drop.spec.ts` | `drag-drop.html` |
| Multi-drag (child / after, locked node) | ✓ | `drag-drop.spec.ts` | `drag-drop.html` |
| Multi-drag top-level absorption — child + after drop (NOTES #5, closed) | ✓ | `drag-drop.spec.ts` | `drag-drop.html` |
| Cross-tree absorption: move carries top-level paths only, Ctrl copy-drop no duplicates (NOTES #5) | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html?multi` |
| Cross-tree `dragged` refs resolve to the source nodes (NOTES #26) | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html?multi` |
| Cross-tree `source.parent` / `siblings` come from the source tree (paths shared with the target) | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html` |
| `enable-external-drop`: native drops from outside (text, links, files) → `external-drop` / `onExternalDrop`; allowed positions, refusing nodes, root drop, `getIsExternalDropAllowedCallback`, disabled, `drag-drop-mode="none"`, floating pads | ✓ | `external-drop.spec.ts` | `external-drop.html` |
| `isDropAllowed=false`, `drag-drop-mode` self/cross | ✓ | `drag-drop.spec.ts` | `drag-drop.html` |
| Esc during drag restores selection | ✓ | `drag-esc-cancel.spec.ts` | `drag-esc-cancel.html` |
| Touch drag via core `createPointerDrag` (ghost in a core `.km-layer`, `pointer-events: none`, highlight, drop; a move before the long press = no drag; Escape cancels; `touchDragDelay` set live) | ✓ | `touch-drag.spec.ts` | `drag-drop.html` |
| Floating drop pads as a core layer: in `<body>`, not clipped by an `overflow: hidden` ancestor, pad drop lands; host tokens (`cssVars`) + `customStyles` reach the layer | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |
| `beforeDropCallback` false / redirect / copy / `DropGroup[]` / async | ✓ | `drag-hooks.spec.ts` | `drag-hooks.html` |
| `beforeDragStartCallback` prune + veto | ✓ | `drag-hooks.spec.ts` | `drag-hooks.html` |
| Cross-tree move (consumer-owned, `dropped=null`), Ctrl-drag copy same/cross tree, `allow-copy` | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html` |
| `nodeOutputTransformationCallback` on copy-drop, same tree + cross-tree (NOTES #21) | ✓ | `drag-cross-tree.spec.ts` | `drag-cross-tree.html` |
| Drag classes (`--dragged`, `dragged-node-class`, glow), floating `drop-zone-*`, `dropZoneMaxWidth = 90` → `90px` (no `input-rejected`) | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |
| Touch: `node-drag-reject` + 🚫, `indicate-undraggable=false`, `touch-drag-delay` | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |
| Desktop: drop on no-drop node refused | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |
| Desktop: `node-drop-reject` + `enable-tree-drop-zone` routing (NOTES #22) | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |
| Desktop: refusing row → `dropEffect: 'none'` (🚫 cursor), no hover indicators; reject from `dragend`; accepting row afterwards = normal drop; zone on → dragover accepted (NOTES #22) | ✓ | `drag-visuals.spec.ts` | `drag-visuals.html` |

## 8. Search

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| Filter / clear / Escape / `searchNodes` | ✓ | `search.spec.ts` | `search.html` |
| Result navigation expands + scrolls collapsed hits | ✓ | `search-deep.spec.ts` | `search-deep.html` |
| `search-term` attribute / `searchTerm` prop at runtime; a config change doesn't re-insert `nodes` (NOTES #18) | ✓ | `search-config.spec.ts`, `attr-reactivity.spec.ts` | `search-config.html`, `attr-reactivity.html` |
| `search-value-member` / `getSearchValueCallback` | ✓ | `search-config.spec.ts` | `search-config.html` |
| Internal index off; `filterNodes` | ✓ | `search-config.spec.ts` | `search-config.html` |
| Index stays correct across `removeNode` / `removeBranch`; `addNode` indexes the new node | ✓ | `search-index-removal.spec.ts` | `search.html` |
| A tree that STARTS with a `search-term` (filtered before the index is built) shows its matches once indexing completes (completion re-filter) | ✓ | `search-status.spec.ts` | `search-status.html` |
| `max-search-result-count` (default 1000, not FlexSearch's silent 100) + `search-status-change` `isLimited`; `index-progress` completes with processed === total | ✓ | `search-status.spec.ts` | `search-status.html` |
| EXPERIMENTAL `filter-scope` (`matches` / `descendants` / `tree-depth` / `subtree-height` / `levels-below`) + `filter-descendant-depth` + `expand-filter-descendants` | ✓ | `filter-scope.spec.ts` | `filter-scope.html` |

## 9. Context menu & actions

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| `getContextMenuItemsCallback` items, submenu, disabled, divider | ✓ | `context-menu.spec.ts` | `context-menu.html` |
| Core action items, built-ins (incl. expand / collapse -subtree / -all, selection targeting), `beforeActionCallback`, `action` event | ✓ | `interaction-model.spec.ts` | `interaction-model.html` |
| Sorting: numeric display sort, sortCallback > orderMember, `isSortingEnabled` / `enable-sorting` (input order, addNode appends, exact insert / move positions, re-enable re-sorts), `sortNodes` / `sortAll` + `SortOptions`, `nodes-sort` (orderMember rewrite), `sort*` menu built-ins | ✓ | `sorting.spec.ts` | `sorting.html` |
| svelte parity: search-index default on, `initializeIndexCallback`, `filterNodes` / `searchNodes` `searchOptions`, `refreshNode` / `refreshSiblings`, `isNodeDropAllowed`, `render-start/progress/complete` + `isRendering`, `containerSize` + `container-resize`, `selectionAnchor`, `toggleFocusedSelect`, `auto-handle-move`, `node-title-overflow` (wrap / ellipsis / info reveal; the reveal closes on a checkbox click, a tree-body scroll and a page scroll, not on a scroll inside it), `scrollToPath` options | ✓ | `parity.spec.ts` | `parity.html` |
| event semantics: silent `expandedPaths` / `selectedPaths` / `checkedPaths` assignment (incl. pre-build replay), synchronous `expanded-change` from methods, `nodes-change` = structure only (one per mutation), WAI-ARIA `Space` (checkbox / multiple toggle / single select), checkboxes hidden: row clicks never check, `checkNode` cascades + rolls up | ✓ | `events.spec.ts` | `events.html` |
| `el.nodes` = input before the build, live state after (core `getLiveValue`) | ✓ | `lifecycle.spec.ts` | (inline) |
| One-ctx callbacks + `el.controller` | ✓ | `interaction-model.spec.ts` | `interaction-model.html` |
| `renderContextMenuCallback` / `renderContextMenuItemCallback` | ✓ | `context-menu-render.spec.ts` | `context-menu-render.html` |
| `openContextMenu(path,x,y)` + offsets, `closeContextMenu`; shortcut keys + Escape in menu | ✓ | `context-menu-render.spec.ts` | `context-menu-render.html` |
| Context menu keyboard (WAI-ARIA): Shift+F10 / ContextMenu key open, ↑↓ wrap + skip disabled, Home/End, →/Enter submenu, ←/Esc back, Enter/Space run, Esc/Tab close + focus return, mouse-opened menu operable, menu roles | ✓ | `context-menu-render.spec.ts` | `context-menu-render.html` |

## 10. Tooltips, theming, misc

| Feature | Status | Spec | Fixture |
| --- | :-: | --- | --- |
| Node tooltips (text, rich, follow-cursor, toggle off) | ✓ | `tooltip.spec.ts` | `tooltip.html` |
| `tooltip-placement` / `-offset`, `tooltip-delay` attribute | ✓ | `tooltip.spec.ts` | `tooltip.html` |
| `tooltipDelay = { show, hide }` property (NOTES #23) | ✓ | `tooltip.spec.ts` | `tooltip.html` |
| Theming (library defaults, brand light-dark, page signals, `theme`, `theme-source="closest"` incl. a section themed later) | ✓ | `theming.spec.ts` | `theming.html` |
| Attribute removal resets to default (`show-checkboxes`, `selected-node-class`) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| Removing `expand-level` resets to roots only (NOTES #14) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| Removing number / boolean attributes resets to the engine default (loading, virtual-scroll, virtual-scroll-overscan, context-menu-x-offset; NOTES #14 follow-up) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| `setProperties` batch; `setProperties({ nodes })` survives a later write (the old public `update()` lost it) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| Enum getters read the engine default when unset; `drag-drop-mode` refuses an unknown mode (`input-rejected`) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| Treeview converters: `tooltip-delay` (integer attr / `{ show, hide }` prop, invalid refused), `drop-zone-start` (bare number = %, string as-is) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| `el.prop = x; el.method()` sees x (NOTES #13; element methods flush first) | ✓ | `attr-reactivity.spec.ts` | `attr-reactivity.html` |
| Lifecycle: listeners survive a move, fire once; detached config applied on reconnect | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |
| Lifecycle: re-parent / remove + re-append keeps expansion, selection, checks, focus, search (NOTES #15, D1) | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |
| Lifecycle: virtual-scroll offset survives a move | ✓ | `lifecycle.spec.ts` | `virtual-scroll.html` |
| Lifecycle: no duplicated document/window listeners after N moves; released while detached; open context menu closes on a move | ✓ | `lifecycle.spec.ts` | `lifecycle.html` |
| Logging silent by default (warn level, no direct console.*) (NOTES #24) | ✓ | `logging.spec.ts` | `logging.html` |
| `logging.enableLogging()` turns categories on | ✓ | `logging.spec.ts` | `logging.html` |
| `el.enableLogging()` turns on one tree's engine lines (`#id` label); `el.disableLogging()` silences them | ✓ | `logging.spec.ts` | `logging.html` |
| Screen-reader announcements (core `announce()`, `[data-km-announcer]`): settled search count / no results, placed drop, refused drop + reason; `''` labels silent | ✓ | `announce.spec.ts` | `announce.html` |
| ARIA tree: `role="tree"` body (`ariaLabels.tree`, `aria-multiselectable`), `treeitem` rows (`aria-level` / `-posinset` / `-setsize` / `-expanded` / `-selected` / `-checked` incl. `mixed`), `aria-activedescendant` following ArrowDown / ArrowRight / End (core `/a11y`), posinset in a scrolled virtual window, a pasted copy (same node id) gets its own row id and `aria-activedescendant` hits it | ✓ | `aria-tree.spec.ts` | `aria-tree.html` |
| `tree-id`; removed debug inputs (`should-display-debug-information`, `shouldDisplayContextMenuInDebugMode`) are inert | ✓ | `logging.spec.ts` | `logging.html` |
| Uncaught page errors fail every test (`e2e/fixtures.ts`) | ✓ | all | — |
