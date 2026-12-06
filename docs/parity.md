# web-treeview ↔ svelte-treeview API parity

Living checklist of the public API of `@keenmate/web-treeview` (`<web-treeview>`) against its
sibling `@keenmate/svelte-treeview` (`<Tree>`) — the same content as svelte-treeview's `docs/parity.md`. **Any public API change must update this file and
be mirrored in the sibling library (or recorded here as intentional).**

Status: **same** = identical name, type, default and semantics · **intentional** = a deliberate
difference (the reason is given) · **OPEN** = not decided yet (do not build). Web names are element properties / `TreeViewConfig` keys (HTML
attribute in parentheses); svelte names are `<Tree>` props / exports. Decided 2026-10-28, synced against both codebases 2026-10-29
(parity pass: `_agent-progress/parity-brief.md`, audit `_agent-progress/treeview-parity.md`).

## 1. Data / config inputs

| web | svelte | status |
|---|---|---|
| `treeId`, `idMember`, `pathMember`, `displayValueMember`, `parentPathMember`, `levelMember`, `isExpandedMember`, `isCheckedMember`, `isDraggableMember`, `isDropAllowedMember`, `hasChildrenMember`, `searchValueMember`, `isSelectableMember`, `isCollapsibleMember`, `orderMember`, `allowedDropPositionsMember`, `iconMember`, `iconColorMember` | same | same |
| defaults `idMember` `'id'`, `pathMember` `'path'`, `displayValueMember` `'displayValue'` (svelte had none until 2026-11-28); a duplicate path keeps the first row in input order, later rows → `failed` `Duplicate path: …` (insert + `addBranch`, 2026-11-28) | same | same |
| changing an option built into the LTree after setup (every `*Member`, the `get*Callback` mappings, `orderMember`, `isSorted`, `sortCallback`, `treePathSeparator`, `expandLevel`, the search-index options) — rebuilds it from the current data; expansion / selection / checks / focus kept by path, re-seeded by a new `expandLevel` / `isExpandedMember` / `getIsExpandedCallback` (expansion) or `isCheckedMember` / `getIsCheckedCallback` (checks) | same (`ltree.reconfigure` + re-insert; `update()` and `<Tree>` props) | same (2026-11-23, svelte REVIEW §3.1 B17) |
| changing `treeId` after setup — renames the tree (registry, nodes) | init-only: the change is ignored with a warning (re-create the tree: `{#key treeId}`) | intentional (2026-11-23, svelte B16) — a Svelte component is re-created with `{#key}`; the element lives on and renames |
| `treePathSeparator` (`'.'`), `clickBehavior` (`'expand-and-focus'`), `shouldExpandAsAccordion`, `isSortingEnabled` (`true`), `isSorted` | same | same |
| before / after placement (move / drop, paste of several roots, `insertNode`, `insertBranch`): kept exactly only with `orderMember` (order values between the neighbours) or `isSortingEnabled: false`; auto-sort without `orderMember` → lands where it sorts | same | same (2026-11-28 — web used to place it directly, svelte `insertNode` too) |
| `clickBehavior` modes — plain click: `'expand-and-focus'` select + focus + toggle a folder; `'expand'` a folder only toggles (selection + focus stay), a leaf is selected + focused; `'select'` select + focus, double-click toggles. Ctrl / Shift select in every mode, never toggle; `onNodeDoubleClick` in every mode (2026-11-27) | same | same. **svelte-treeview-canvas** reads it its own way on purpose: every click selects (a spatial view selects what you click); `'expand'` / `'expand-and-focus'` toggle, `'expand-and-focus'` also pans the camera ("focus" = camera); `'select'` toggles only on the chevron or a double-click |
| `expandLevel` (`expand-level`, default `0` = roots only) | `expandLevel` (`0`) | same |
| `isInternalSearchIndexEnabled` (`enable-internal-search-index`, default `true`) | same (`true`) | same |
| `initializeIndexCallback` (JS only, `() => Index`) | same | same |
| `indexerTimeout`, `searchTerm` | same (`searchTerm` `$bindable`) | same |
| `indexerBatchSize` default `1000` (was 25; each idle slot is time-boxed ≤16 ms, ≤8 ms when forced, so the cap no longer governs smoothness — 55k nodes: svelte ~2 s, web ~21 s (being investigated), both ~2 min before) | same | same |
| `maxSearchResultCount` (`max-search-result-count`, default `1000`; replaces FlexSearch's silent 100) | same | same |
| `filterScope` (`filter-scope`: `matches` \| `descendants` \| `tree-depth` \| `subtree-height` \| `levels-below`, default `matches`), `filterDescendantDepth` (`filter-descendant-depth`, default `1`), `shouldExpandFilterDescendants` (`expand-filter-descendants`, default `true`) — EXPERIMENTAL | same | same |
| `isKeyboardShortcutsEnabled` (`enable-keyboard-shortcuts`, default `true`) | same (`true`) | same |
| `shouldAlignNodeIcons` (`align-node-icons`, default `true`) | same (`true`) | same |
| `bodyClass`, `selectedNodeClass`, `focusedNodeClass`, `checkedNodeClass`, `dragOverNodeClass`, `draggedNodeClass` | same | same |
| — (removed 2026-11-10; per-instance theme is `data-theme="dark"` / `"light"` on the host, the switch every Keenmate web component shares, and core's page / `theme-source` detection) | `theme` | **intentional** — svelte has no core theme detection; its `theme` prop stays |
| `isNodeTooltipsShown`, `tooltipPlacement`, `tooltipDelay`, `tooltipOffset`, `shouldTooltipFollowCursor` | same | same |
| `iconSet`, `leafIconClass`, `toggleIconMode` | same | same |
| — (`expandIconClass` / `collapseIconClass` removed) | — (removed) | same |
| `scrollHighlightClass` (null → built-in `wtv__…`), `scrollHighlightTimeout` | `scrollHighlightClass` (`'stv__…'`), same | intentional — class prefix |
| `nodeTitleOverflow` (`node-title-overflow`: `wrap` \| `ellipsis` \| `info`, default `ellipsis`) | `nodeTitleOverflow` (default `ellipsis`) | same. The `info` popover is core `createPopover` in both (svelte since 2026-11-25): closes on a scroll that moves its row (not one inside the popover or of an unrelated scroller), Escape / an outside press via core's overlay tree; Enter / Space on the focused ⓘ open it (the tree keydown leaves them to a row control) |
| `flatIndentSize` | `flatIndentSize` | same |
| `contextMenuXOffset`, `contextMenuYOffset`, `isLoading` | same | same |
| `isDisabled` (`disabled`, reflects) + `isReadonly` (`readonly`, reflects) — core SPEC §6.4, every data-input component has the pair (2026-11-08). Disabled: no user interaction, out of the tab order, `aria-disabled`, dimmed (`--wtv-disabled-tree-opacity`). Readonly: no check / drag / drop / cut / paste / delete / menu sort, but focusable + navigable (keyboard, expand / collapse, selection, copy), not dimmed. Code calls work under both | `isDisabled` / `isReadonly` props | same (svelte 2026-11-28): the same gates, `.stv__container--disabled` / `--readonly`, `aria-disabled`, `--stv-disabled-tree-opacity`; both on the render ctx (`NodeRenderContext.isReadonly` / `.isDisabled`). No attribute to reflect (a Svelte prop); no `<fieldset>` inheritance (web's element is not form-associated either) |
| `dragDropMode`, `dropZoneMode`, `dropZoneLayout`, `dropZoneStart`, `dropZoneMaxWidth`, `isCopyAllowed`, `touchDragDelay`, `shouldIndicateUndraggable`, `isTreeDropZoneEnabled` | same | same. `dropZoneMaxWidth`: web takes a number (pixels) or any CSS length string (default `'120px'`), svelte a number (default `120`) |
| `shouldAutoHandleCopy`, `shouldAutoHandleMove` (`auto-handle-move`), `shouldAutoHandlePaste` | same | same |
| `isExternalDropEnabled` (`enable-external-drop`) + `getIsExternalDropAllowedCallback` + `onExternalDrop` / `external-drop` (`{ target, position, external: { types, files, data }, event }`): native drops from outside the tree (files, text, links, other pages); the library inserts nothing | same | same (2026-11-30, both — the pointer drag can't leave its page, so this is the only way in from outside) |
| `labels` | `labels` | same (keys: §7) |
| `isEmptyDropPlaceholderShown`, `isProgressiveRenderEnabled`, `initialBatchSize`, `maxBatchSize` | same | same |
| `maxAnimatedRowCount` (`max-animated-row-count`, default `50`, `0` = none): the rows an expand reveals fade in + slide (`wtv__node--opening`, `@keyframes wtv-row-in`, `--wtv-row-animation-duration` → `transition-normal` / `-distance`), first N in visible order; never on first render, a re-render, a reload or a filter. A collapse animates the hidden rows out first (`wtv__node--closing` + `inert`, core `animateOut`, `@keyframes wtv-row-out` shrinking from `--km-exit-height`), then applies (events then; re-expanding mid-animation cancels it; a related expand applies it at once). **On by default — no on/off input:** core `motion` is the one switch (SPEC §12.16, rulebook C-NC-15); `motion="none"` / reduced motion / `--wtv-row-animation-duration: 0s` (rows only) → instant | same (`stv__node--opening` / `--closing`) | same (2026-11-16; `docs/PLAN-row-animation.md` phases 1 + 2) |
| ~~`isFlatRenderingEnabled`~~ (`enable-flat-rendering`) | — | removed in both (flat is the only mode; svelte rc16, web 2026-11-22) |
| `shouldHighlightOnPageDrag` (`highlight-on-page-drag`): node drag anywhere → drop-active + `isDropActive`, empty tree shows its zone (`drop-placeholder-bg-drop-active` / `-border-color-drop-active`); names = web-dropzone's | same — `.stv__container--drop-active` + `data-drop-active` on the container, `controller.isDropActive` | web: `drop-active` attr + `:state(drop-active)` on the host ("armed" until core rc26) (mirrored in svelte 2026-11-29) |
| Empty drop zone look: icon above the label (`--wtv-drop-placeholder-icon` / `-icon-size`), thin 45% dashed border, engaged = spotlight bg + solid border + lift shadow (no halo ring) + the icon bob, `-border-style-hover`, `-accent` | the same look and tokens (`--stv-drop-placeholder-*`) | same (web 2026-11-02, svelte 2026-12-01); e2e drop-target-tokens in both |
| `isVirtualScrollEnabled`, `virtualScrollItemHeight`, `virtualScrollOverscan`, `virtualScrollContainerHeight` | same | same |
| `selectionMode`, `rangeSelectionMode`, `navigationOverrides`, `navigationPreset` (`navigation-preset`, `'classic'` \| `'wai-aria'`, 2026-11-27), `keyBindings` (`key-bindings`, chord → action name from `NAVIGATION_ACTIONS`, 2026-11-27), `isCheckboxesShown`, `checkboxMode`, `cascadeCheckPolicy`, `shouldClickToggleCheckbox` | same | same |
| `sortCallback`, `nodeOutputTransformationCallback`, `nodeInputTransformationCallback` | same | same. `sortCallback` gets one parent's children per call — on the initial load too (svelte since 2026-11-26; it got the whole flat dataset there). A copy-drop (same- or cross-tree) runs the source's output transform, then the input one (svelte since 2026-11-30; it ran only the input one) |
| `customStyles` (`custom-styles`), `getCustomStylesCallback` (wins) + page-wide `window.components['web-treeview'].customStyles` / `.getCustomStylesCallback(ctx)` (core `createCustomStyles()`, before the instance layer) | — | intentional — shadow-DOM style injection; svelte styles are global CSS |
| `renderer` (pluggable `TreeViewRenderer`) | — | intentional — web-only DOM renderer swap |
| core element plumbing: `defer` / `release()` / `whenReady()` / `whenSettled()` / `flush()` / `destroy()` / `isDisabled` | — | intentional — `BlissElement` lifecycle |
| `motion="auto \| none \| snappy \| smooth"` (core rc17, SPEC §12.16) + `window.components.motion` + `data-motion` ancestors | `motion` prop (same values) → `data-motion` on `.stv__container`; vendored core `motion.ts` adopts the presets + publishes `window.components.motion` (shared state — one page level for both); `data-motion` ancestors | same (2026-11-14). Every animation runs on `--*-transition-*`, so `none` stops them all — the empty-zone icon bob too |
| responsive rules (core SPEC §6.7): `responsive` (JSON attribute `responsive`) / `responsiveCallback` per instance + page-wide / per-tag `window.components` rules — a partial config per `device` class / window-width `breakpoint` | — | **OPEN** — web = yes, svelte = not decided (don't build until decided) |

## 2. State

| web | svelte | status |
|---|---|---|
| `nodes` (input + live state) | `nodes` (`$bindable`) | same |
| `expandedPaths: string[]` (get / set) | `expandedPaths: Set<string>` (`$bindable`) | intentional — `string[]` vs `Set` (framework idiom) |
| `selectedPaths: string[]` (get / set) | `selectedPaths: Set<string>` (`$bindable`) | intentional — same |
| `checkedPaths: string[]` (get / set) | `checkedPaths: Set<string>` (`$bindable`) | intentional — same |
| `focusedNode` (read-only; `focusNode()` / `clearFocus()` move it) | `focusedNode` (`$bindable`, writable) | intentional — bindable in svelte |
| `insertResult` (read-only) | `insertResult` (`$bindable`) | same |
| `isRendering` (read-only) | `isRendering` (`$bindable`) | same |
| `containerSize` (read-only, `{ width, height } \| null`) | `containerSize` (`$bindable`) | same |
| `selectionAnchor` (get / set) | `selectionAnchor` (get / set) | same |

## 3. Events (web) ↔ callback props (svelte)

Every web event has an `on<Name>` twin receiving the detail; every detail / ctx carries `controller`
(svelte: `controller` too; web also `element`).

| web event (twin) | svelte prop | status |
|---|---|---|
| `node-click`, `node-double-click`, `node-expand`, `node-collapse` | `onNodeClick`, `onNodeDoubleClick`, `onNodeExpand`, `onNodeCollapse` | same |
| `node-copy`, `node-cut`, `node-paste`, `node-delete` | `onNodeCopy`, `onNodeCut`, `onNodePaste`, `onNodeDelete` | same |
| `node-drag-start`, `node-drag-over`, `node-drop`, `node-drag-reject`, `node-drop-reject` | `onNodeDragStart`, `onNodeDragOver`, `onNodeDrop`, `onNodeDragReject`, `onNodeDropReject` | same. Refs are the tree's own live nodes (not copies — usage.md "Event refs are live"); a cross-tree drop's `source` / `dragged[]` (+ their `parent` / `siblings`) are resolved in the tree that owns them, through the registry (2026-11-30, both: svelte looked `dragged` up by path in the target, both did so for `source.parent` / `siblings`) |
| `selection-change`, `checked-change` (`paths: string[]`) | `onSelectionChange`, `onCheckedChange` (`paths: Set`) | intentional — `string[]` vs `Set` |
| `focus-change` (`{ focusedNode }`) | `onFocusChange` | same |
| `expanded-change` (`{ paths }`) | `onExpandedChange` (`paths: Set`) | intentional — `string[]` vs `Set` |
| `nodes-sort`, `nodes-change`, `action` | `onNodesSort`, `onNodesChange`, `onAction` | same |
| `render-start`, `render-progress`, `render-complete` (`{ pending, processed }`) | `onRenderStart`, `onRenderProgress`, `onRenderComplete` | same — both fire them around the progressive FLAT render (rAF batches; `processed` counts rows) |
| `container-resize` (`{ size, deviceClass }`) | `onContainerResize` | same |
| `index-progress` (`{ processed, total, isComplete }`, per idle batch + once on completion) | `onIndexProgress` | same |
| `search-status-change` (`{ searchTerm, matchCount, isLimited, limit, isIndexing }`, on every applied/cleared filter incl. the auto re-filter when indexing completes) | `onSearchStatusChange` | same |
| `ready` (core) | — | intentional — core element lifecycle |

## 4. before*Callbacks

| web | svelte | status |
|---|---|---|
| `beforeCopyCallback`, `beforeCutCallback`, `beforePasteCallback`, `beforeDeleteCallback`, `beforeDropCallback`, `beforeDragStartCallback`, `beforeCheckboxToggleCallback`, `beforeKeydownCallback`, `beforeExpandCallback`, `beforeActionCallback` | same | same |
| `beforeScrollCallback({ node, path, source: 'keyboard' \| 'scroll-to-path' \| 'paste', container, options: { block, inline, behavior, shouldRevealContainer } })` → `false` skips / partial replaces the defaults; sync, no event (web 2026-11-02, core §12.15) | same (2026-11-24, REVIEW §4): every self-initiated scroll (keyboard move, `scrollToPath`, the paste reveal) goes through one gate + vendored core `scrollIntoContainer` / `scrollContainerToBox` | same |

## 5. get* callbacks / render hooks

| web | svelte | status |
|---|---|---|
| `getDisplayValueCallback`, `getSearchValueCallback`, `getIsExpandedCallback`, `getIsCheckedCallback`, `getIsSelectableCallback`, `getIsDraggableCallback`, `getIsDropAllowedCallback`, `getIsCollapsibleCallback`, `getAllowedDropPositionsCallback`, `getIconCallback`, `getIconColorCallback`, `getNodeClassCallback`, `getNodeContentClassCallback` | same | same |
| `getNodeTooltipCallback` (→ `string \| HTMLElement`) | `getNodeTooltipCallback` (→ `string`) + `tooltip` snippet | intentional — rich content is a snippet in svelte |
| `getContextMenuItemsCallback(ctx)` — ctx `{ node, path, parent, siblings, controller }`; entries = core action items + `createMenuDivider()` + built-in names `copy cut paste delete expand collapse expand-subtree collapse-subtree expand-all collapse-all sort sort-subtree sort-all`; order `beforeActionCallback` → item `onClick` → built-in → `action` | same model (vendored core types + runner) | same — **no default menu in either** (the menu is what the callback returns) |
| `renderNodeCallback`, `renderIconCallback`, `renderEmptyStateCallback`, `renderEmptyZoneCallback`, `renderLoadingCallback`, `renderHeaderCallback`, `renderFooterCallback`, `renderContextMenuCallback`, `renderContextMenuItemCallback` | snippets `nodeTemplate`, `icon`, `noData`, `dropPlaceholder`, `loadingPlaceholder`, `treeHeader`, `treeFooter`, `contextMenu` (+ exported `ContextMenuItem`) | intentional — render callbacks vs Svelte snippets |
| `isLoading` overlay = the suite's shared loader (core `renderLoader`, context `'overlay'`): `renderLoadingCallback` > page-wide `window.components.renderLoadingCallback` > default `.wtv__loader`; container `role="status"` + `aria-label` = label `loading` | `loadingPlaceholder` snippet > page-wide `window.components.renderLoaderCallback` (read without core: `window.components` / `Symbol.for('@keenmate/web-components-core:loader')`; ctx `{ component: 'svelte-treeview', context: 'overlay', containerElement, element: .stv__container, label }`, cleanup honoured, a throwing hook → default) > default `.stv-loader`; same `role` / `aria-label` | same precedence (snippet in place of the instance hook) |
| per-node lazy-load loader (async `beforeExpandCallback`): the loader shape in the toggle, CSS-only (row `aria-busy` + `data-loading`, no hook, no `role="status"`) | same | same |

## 6. Methods (web: element + `el.controller`; svelte: `<Tree>` exports + controller)

| web | svelte | status |
|---|---|---|
| `expandNodes`, `toggleNodeExpanded` (sync); `collapseNodes`, `collapseAll` return a Promise (settles after the rows animated out and the collapse applied) | same (all async) | same for the collapse Promise (2026-11-16); expand: intentional — svelte returns a Promise |
| `expandAll`, `sortNodes`, `sortAll` | same | same |
| `filterNodes(term, searchOptions?)`, `searchNodes(term, searchOptions?)` | same | same |
| `scrollToPath(path, { shouldExpandAncestors = true, shouldHighlight = false, behavior?, block?, inline? }): Promise<boolean>` | same | same |
| `scrollToPath` option `shouldRevealContainer` (default `true`): first scroll the page to an off-screen tree (web 2026-11-02) | same (2026-11-24) — `scrollToPath` now scrolls the row's scroll container (core `scrollIntoContainer`; the page when there's none), no longer `scrollIntoView` | same |
| `getNodeByPath`, `getChildren`, `getSiblings`, `getNodeRef(path)`, `getVisibleFlatNodes()`, `getTree()` | same | same |
| `refreshNode(path)`, `refreshSiblings(parentPath)` | same | same |
| `isNodeDropAllowed(path): boolean` | same | same |
| `addNode`, `insertNode`, `updateNode`, `removeNode`, `removeNodes`, `moveNode`, `moveNodes`, `duplicateNodes(…, transform?, sourceTree?)`, `processChanges`, `duplicateNode` | same | same |
| `deleteNodes(paths?)` — the user's Delete command (`beforeDeleteCallback` → remove → `node-delete`); default = the selection, else the focused node (element + controller, 2026-11-23) | `deleteNodes(paths?)` (was `runDeleteCommand`) | same |
| `addBranch` / `insertBranch` → `InsertBranchResult`; `replaceBranch` → `ReplaceBranchResult`; `removeBranch(path, { shouldKeepParent? })` → `RemoveBranchResult` (`{ success, count, error? }`; 2026-11-24: options object, was a bare `keepParent` boolean — still honoured + warned); `removeNode(path)` (the dead `includeDescendants` dropped) | same (exported types identical) | same |
| `selectNode`, `selectNodes`, `selectAll`, `clearSelection`, `getSelectedNodes`, `isNodeSelected`, `toggleFocusedSelect()` — selection, anchor and click / Ctrl / Shift / Ctrl+Shift rules = core `createSelection` (SPEC §12.27); single mode holds one node through the API too (`selectNodes` keeps the first path, `selectAll` no-op) | same | same (2026-11-26: svelte moved onto core `createSelection` — its REVIEW §4; before, its methods ignored single mode and Ctrl+Shift+click toggled) |
| `checkNode(s)`, `checkAll`, `uncheckNode(s)`, `uncheckAll`, `getCheckedNodes`, `getAllCheckedNodes`, `isNodeChecked`; state `checkedPaths` (folded by `cascadeCheckPolicy`) + `allCheckedPaths` (every ticked node, never folded) | same | same (2026-11-24, D-NC-14: one name per meaning — svelte's controller `checkedPaths` and both `getCheckedNodes()` used to return the unfolded set) |
| `focusNode`, `clearFocus` (honour `isSilent`) | same | same |
| `openContextMenu(path, x, y)`, `closeContextMenu()` | same | same |
| `activateMenuItem(item, ctx, trigger?, event?)` (element + controller) — for `renderContextMenuCallback`, whose ctx carries the resolved `entries` | `controller.activateMenuItem(item, ctx, trigger?, event?)` + `controller.menuContext(node \| null)`, `controller.menuItemDefaults(item, ctx)` — activation = the built-in menu's path (`beforeActionCallback` veto → `onClick` → built-in → `onAction`); a node-less ctx (`menuContext(null)`, menus over empty space) runs only the node-free built-ins | same activator. Intentional svelte-only: `menuContext` / `menuItemDefaults` and node-less menus (headless controller + custom renderers, e.g. svelte-treeview-canvas); web hands its renderer pre-resolved `ctx.entries` |
| `focusAndSelectNode`, `focusNext`, `focusPrevious`, `focusNextAtLevel`, `focusPreviousAtLevel`, `focusFirstChild`, `focusParent`, `collapseParent`, `toggleFocusedNodeExpanded`, `focusFirst`, `focusLast`, `focusNextPage`, `focusPreviousPage`, `extendSelectionNext`, `extendSelectionPrevious`, `extendSelectionToFirst`, `extendSelectionToLast`, `extendSelectionNextPage`, `extendSelectionPreviousPage` | same | same |
| `copyNodes`, `cutNodes`, `pasteNodes`, `cancelCut`, `hasClipboardContent`, `getClipboardOperation` | same | same |
| `setProperties(props)` (element, core: one validated batch) / `TreeViewEngine.setOptions(props)` | `<Tree>` `update(partial)` | intentional (2026-11-08) — the element's `update()` is core's protected hook (rulebook C-CA-14); the public batch write is core's `setProperties()`, which validates and fires `input-rejected`. `TreeViewEngine.setOptions` (engine wrapper, rulebook C-CA-39 — renamed from `update` 2026-11-21) = svelte's `update` |
| `release`, `whenReady`, `whenSettled`, `flush`, `destroy` (core) | — (`destroy` on the controller) | intentional — core element lifecycle |

## 7. Labels (`labels` input, partial, English defaults)

web keys are flat `<elementType>.<name>` (core `/locale`, D-NC-24); the svelte column compares the same strings under its own (pre-rename) key names.

| key | web | svelte | status |
|---|---|---|---|
| `messages.noData`, `messages.noResults`, `labels.noDisplayValue`, `messages.loading` / `ariaLabels.loading`, `messages.dropHere` | ✓ | ✓ | same |
| `menuItems.*`: `copy`, `cut`, `paste`, `delete`, `expand`, `collapse`, `expandSubtree`, `collapseSubtree`, `expandAll`, `collapseAll`, `sort`, `sortSubtree`, `sortAll` | ✓ | ✓ | same |
| `ariaLabels.showFullLabel` ("Show full label" — aria-label of the `nodeTitleOverflow: 'info'` button) | ✓ | ✓ | same |
| `ariaLabels.tree` ("Tree" — aria-label of the `role="tree"` body) | ✓ | ✓ (2026-11-24; on `.stv__container`, svelte's focus owner) | same |
| `ariaLabels.searchResults*`, `ariaLabels.moved*` / `copied*`, `ariaLabels.drop*` (screen-reader announcements, core `announce()`) | ✓ — templates `{ctx.count}` / `{ctx.name}` / `{ctx.target}` / `{ctx.searchTerm}` | ✓ (2026-11-24) — same `{ctx.*}` templates and `params.ctx` | same |
| `labels.dropBefore`, `labels.dropAfter`, `labels.dropChild` (floating drop pads) | ✓ | — | gap — svelte pads still hard-coded |
| page-wide flat `window.components.locale.labels['web-treeview.<key>']` + `translateCallback` (core `/locale`, `localeChanged()` re-render) | ✓ | — | intentional — core element feature |
| export `DEFAULT_LABELS`, type `TreeViewLabels` | ✓ | `DEFAULT_LABELS`, type `TreeLabels` | intentional — type named after each library's component |

## 8. Exports

`VisualState` (2026-11-24, both): `'checked' | 'unchecked' | 'indeterminate'` — computed, never read from data.

Event ctx types (2026-11-24, both): one type per event — `SelectionChangeContext` / `CheckedChangeContext`, `BeforeCopyContext` / `BeforeCutContext`, `NodeCopyContext` / `NodeCutContext` / `NodeDeleteContext` (no shared `ClipboardEventContext`); web adds the `…EventDetail` / `…CallbackContext` twins (`& { controller, element }`).

| web | svelte | status |
|---|---|---|
| `createMenuDivider`, `DEFAULT_LABELS`, `RemoveBranchResult`, `ReplaceBranchResult`, `InsertBranchResult`, `NodeTitleOverflow`, `RenderStats`, `ScrollToPathOptions` | same | same |
| menu types `TreeMenuContext`, `TreeMenuItem`, `TreeMenuEntry`, `TreeViewAction`, `TreeViewActionEventDetail` | `TreeMenuContext`, `TreeMenuItem`, `TreeMenuEntry`, `TreeAction`, `TreeActionEventDetail` | intentional — named after each library's component (like `TreeViewLabels` / `TreeLabels`) |
| ctx `controller` + `element` (core component context, non-enumerable) | ctx `controller` (non-enumerable) | intentional — no host element in svelte |
| ctx `controller` = `TreeViewController`, a frozen core `createControllerFacade` (SPEC §12.34) over the engine: the public methods + read-only state | ctx `controller` = `TreeController`, the same core facade over the `TreeEngine` (2026-11-23, svelte REVIEW #6; was the engine itself) — methods = `<Tree>`'s exports minus `update` | same |
| `createLTree`, `TreeViewState`, `EventEmitter`, `DomRenderer`, `createRenderCoordinator`, clipboard / drag-set registry helpers, per-category loggers | — | intentional — web is renderer-pluggable / headless-capable |
| pointer-events drag for mouse / pen / touch through core `createPointerDrag` (ctx `event` = `PointerEvent`); a cross-tree target is found by `.wtv__container[data-tree-id]` + the tree registry (2026-11-22; was HTML5 drag for mouse / pen) | pointer-events drag for mouse / pen / touch through vendored core `createPointerDrag` (ctx `event` = `PointerEvent`); custom renderers: `controller.attachPointerDrag(container)` + `[data-tree-path]` / `[data-drop-position]` — the HTML5 `startDrag` / `dragOver` / `drop` / `dropAt` were removed (rc18, 2026-11-22) | same — both on core `createPointerDrag` (svelte vendors it, core-sync group "pointer-drag") |
| `getMenuChildren`, `ResolvedMenuEntry` (re-exported from core `/actions`) | `resolveMenuEntries`, `getMenuChildren`, `ResolvedMenuEntry` (vendored core `/actions` resolvers) | `getMenuChildren` / `ResolvedMenuEntry` same; `resolveMenuEntries` svelte-only (web resolves for its renderer — `ctx.entries`; or import it from `@keenmate/web-components-core/actions`) |
| — | `TreeProvider`, `createTreeEngine`, `TreeEngine`, `ContextMenuItem` / divider components, `tooltip` action, environment helpers | intentional — Svelte framework exports |

## 9. Behaviour notes

- Keyboard (WAI-ARIA, both): `Enter` = the node's default action (expand / collapse); `Space` = toggle selection — the checkbox when checkboxes are shown, the focused node in the selection in `multiple` mode, selects the focused node in `single` mode; `Space` never expands / collapses — same.
- Modifiers (both, 2026-12-01): copy / cut / paste / select-all are core `Mod` shortcuts (⌘ on Apple platforms, Ctrl elsewhere) + the CUA aliases Ctrl+Insert / Shift+Insert / Shift+Delete; Delete and `Mod+Backspace` (⌘⌫) delete; a copy-drag (`isCopyAllowed` / `allow-copy`) reads Option on Apple, Ctrl elsewhere — same.
- ARIA tree (svelte since 2026-11-24): the element that holds focus is `role="tree"` and owns `aria-activedescendant` (core `createActiveDescendant`, ARIA-only) — web: the tree body, svelte: `.stv__container` (intentional); rows `role="treeitem"` + `aria-level` / `-posinset` / `-setsize` (every visible sibling) / `-expanded` / `-selected` / `-checked`; row ids `{treeId}-{path}` (`rowDomId`); announcements for a settled search, a placed drop, a refused drop — same (svelte e2e `aria-tree`).
- Assigning the expanded / selected / checked set (`expandedPaths` / `selectedPaths` / `checkedPaths`; web: also the values held before the first build) is silent in both — no `expanded-change` / `selection-change` / `checked-change` / `focus-change` / `nodes-change`. The methods (`expandNodes`, `selectNodes`, `checkNodes`, …) and user interaction announce (unless `{ isSilent: true }`) — same.
- The event order of a node click is the same in both: node-click → selection-change → focus-change (never checked-change — a row click doesn't check, with or without checkboxes; 2026-12-06) → (expand-and-focus) node-expand / node-collapse + expanded-change, all synchronous; the state is applied before the first one.
- Selected vs checked (2026-12-06, both): independent with or without visible checkboxes — a row click changes only the selected set (`selection-change`); the checked set changes only through checks (checkbox click, `checkNode(s)` / `uncheckNode(s)`, assigned `checkedPaths`, the data's checked member), and `checkboxMode` / `cascadeCheckPolicy` apply the same with checkboxes hidden. `isCheckboxesShown` gates only the rendered checkbox (+ checkbox click / Space-toggles-check). The old "no checkboxes → checked = selection" mirror is gone in both.
- `expanded-change` / `onExpandedChange` from the expand / collapse methods (and toggle / keyboard) fires synchronously, after that call's `node-expand` / `node-collapse`; after a data change it follows on the next microtask — same.
- `nodes-change` / `onNodesChange`: only after data / structure mutations (add / insert / update / move / remove / `processChanges` / branch ops / paste / drop / duplicate / sort), one per change (coalesced on a microtask), never for expand / select / check / focus nor for loading `nodes` — same.
- An `isSilent` expand still runs `beforeExpandCallback` (a gate, not a notification); `expandAll` flags leaves `isExpanded`, so they are in `expandedPaths` — same.
- svelte only: callbacks invoked while rendering (`getContextMenuItemsCallback`, per-node `get*Callback`s) must not write `$state` synchronously (Svelte's `state_unsafe_mutation`) — defer with `queueMicrotask` if needed. Intentional (framework rule).
- Class prefixes `wtv__` vs `stv__`, CSS custom properties `--wtv-*` vs `--stv-*` — intentional prefix.
- Neither exposes `::part()` / `<slot>` (render callbacks vs snippets) — intentional.
- Loader (`isLoading` overlay, per-node lazy-load toggle): web draws the shared Keenmate loader — a `currentColor` mask from `--wtv-loader-*` → `--base-loader-*` (one look across components, slows under reduced motion, never stops); the overlay is `role="status"` + `aria-label` = the `ariaLabels.loading` label while loading, removed after — same in svelte (`--stv-loader-*`). Sizes: `loader-size` (→ `--base-loader-size`), the overlay `loader-overlay-size` (2×) and the per-node `loader-inline-size` (0.75×, CSS-only, `aria-busy` on the row) — same.
- Scrolling — keyboard moves (`focusAndSelectNode`: arrows, PageUp / PageDown, Home / End, Shift range moves; virtual scroll included) **always scroll instantly** (`behavior: 'auto'`), never with the token, so a held key never lags behind an animation — same (Keenmate rule, 2026-10-29). Programmatic jumps — `scrollToPath` with no `behavior` passed — read `--*-scroll-behavior` (→ `--base-scroll-behavior`: `smooth`, `auto` under reduced motion); an explicit `behavior` always wins — same.
- Scroll target — **web**: keyboard moves, `scrollToPath` and the paste reveal all go through core's `scrollIntoContainer` (2026-11-02, core rc16): only the row's scroll container moves (the tree's own or a wrapper around the element — slots walked, `scroll-padding` / `scroll-margin` honoured, RTL-aware `inline`, no `scrollTo()` when nothing moves); with no container the page gets the caller's `block` (a `center` jump centres the row in the window). **svelte**: the same — keyboard moves, `scrollToPath` and the paste reveal all go through the vendored core `scrollIntoContainer` (`TreeEngine._scrollToPath`; `scrollContainerToBox` in virtual scroll) — same.
- Keyboard scroll position: `block: 'nearest'` — a visible row doesn't scroll, an off-screen one is brought in to the nearest edge (svelte: inside the tree's scroll container only, never the page; virtual scroll included) — same.
- Paste into a node (`position: 'child'`): expands it (announced, like `expandNodes`) and brings the first pasted node into view with `block: 'nearest'` — a programmatic jump, so `--*-scroll-behavior`; `before` / `after` land beside a visible node — nothing to open — same.
- Indent: `--*-indent-size` = `calc(var(--base-tree-indent, 1.6) * var(--*-rem))` — a 16px visual step per level in both (both: flat rows offset (level − 1) × it — the toggle column sits inside every row, so the offset is the whole step, measured by an e2e test in each repo).
- Checkboxes while a filter is active (`checkboxMode: 'cascade'`): checked state lives on the real nodes, so a parent's box reflects ALL its children, hidden ones included (filter shows one checked child of many → parent `[-]`), and checks made while filtered survive clearing the filter. A UI click on a parent checks / unchecks only its VISIBLE matches — all visible descendants checked → uncheck them, else check them — after which each touched branch is re-derived from its real children (partial → `[-]`, not in the checked set). `checkAll` while filtered checks the visible nodes and keeps hidden checks. Programmatic `checkNode(s)` / `uncheckNode(s)` / assigning `checkedPaths` stay whole-subtree regardless of the filter. A runtime `checkboxMode` change re-renders every row in the new mode — same (e2e: svelte `checkbox-policy` + `checkbox-mode`, web `checkbox-mode`).
- Search limit + status: a search/filter asks the index for `maxSearchResultCount + 1` hits, so `isLimited` distinguishes "exactly N" from "N+, cut off"; `searchNodes(term, { limit })` overrides per call. `onSearchStatusChange` / `onIndexProgress` handlers run untracked (svelte) — reading state inside them must not re-trigger the filter. Same (e2e: svelte `search-status`, web `search-status`).
- Filter scope (EXPERIMENTAL): ancestors of a match always show; `filterScope` adds (some of) its descendants — `descendants` = whole subtree; `tree-depth` = whole subtree only for a match at level ≥ (max tree depth − x); `subtree-height` = whole subtree only if the match's own subtree is ≤ x levels deep; `levels-below` = x levels under every match (x = `filterDescendantDepth`). With `shouldExpandFilterDescendants: false` the added nodes start collapsed (matches + ancestors stay expanded) — this is what keeps a top-level match on a big tree cheap. Same (e2e: svelte `filter-scope`, web `filter-scope`).
- Data loaded while a filter is active (e.g. a tree that starts with a non-empty `searchTerm`) is inserted into the real tree, never the filtered view; the filter re-applies when indexing completes. Same.

## 10. CSS custom properties

One token list for both libraries — `--wtv-<name>` (web) = `--stv-<name>` (svelte). 197 shared names; the few library-only names belong to a feature only that library renders. Every token chains to `--base-*` the same way (checked by `npm run check:contract` and the `contract-parity` e2e spec in each repo); both `component-variables.manifest.json` list the same names. Motion: only `--*-transition-fast | -normal | -medium | -slow` (→ `--base-duration-*`) and `--*-ease-*`; `prefers-reduced-motion` sets the speeds to `0s`; motion off = `--*-transition-*: 0s` (no prop / attribute).

### Shared names

| group | names |
|---|---|
| sizing | `rem` |
| color | `accent-color`, `accent-color-hover`, `active-bg`, `danger-color`, `danger-text-color`, `hover-bg`, `main-bg`, `shadow-color`, `success-color`, `text-color-1`, `text-color-3`, `text-color-on-accent` |
| surface | `elevated-bg`, `focused-bg`, `node-info-reveal-bg`, `node-info-reveal-border-color`, `node-info-reveal-text-color`, `selected-bg`, `selected-bg-hover`, `selected-fill-bg` |
| border | `border-color`, `border-radius-lg`, `border-radius-sm`, `border-width`, `input-border-color`, `selected-preset-ring-color` |
| state | `disabled-opacity`, `focus-color`, `focused-outline`, `focused-text-color`, `selected-fill-text-color`, `selected-outline`, `selected-text-color` |
| typography | `font-family`, `font-size`, `font-size-sm`, `font-size-xs`, `font-weight-normal`, `font-weight-medium`, `font-weight-semibold` |
| spacing | `spacing-lg`, `spacing-md`, `spacing-sm`, `spacing-xl`, `spacing-xs` |
| animation | `ease-in`, `ease-out`, `ease-standard`, `node-transition`, `row-animation-distance`, `row-animation-duration`, `scroll-behavior`, `toggle-icon-transition`, `transition-fast`, `transition-medium`, `transition-normal`, `transition-slow` |
| tree | `focused-outline-offset`, `icon-collapse`, `icon-expand`, `icon-leaf`, `icon-rotate-collapsed`, `icon-rotate-expanded`, `icon-size-glyph`, `indent-size`, `node-bg-active`, `node-bg-hover`, `node-border-radius`, `node-icon-color`, `node-icon-margin-right`, `node-icon-width`, `node-info-bg-hover`, `node-info-color`, `node-info-color-hover`, `node-label-font-weight`, `node-padding`, `scroll-highlight-box-shadow`, `toggle-icon-color`, `toggle-icon-size`, `toggle-icon-width` |
| icon | `icon-info` |
| checkbox | `checkbox-bg`, `checkbox-border-color`, `checkbox-border-radius`, `checkbox-border-width`, `checkbox-checked-bg`, `checkbox-checked-bg-hover`, `checkbox-checked-border-color`, `checkbox-checkmark-color`, `checkbox-focus-box-shadow`, `checkbox-focus-ring-color`, `checkbox-focus-ring-width`, `checkbox-gap`, `checkbox-scale`, `checkbox-size`, `icon-check`, `icon-check-size`, `icon-indeterminate` |
| dnd | `drag-denied-flash-bg`, `drag-over-bg`, `drag-over-box-shadow`, `drag-over-highlight-bg`, `drag-over-highlight-border`, `dragged-opacity`, `dragged-scale`, `drop-arrow-after-image`, `drop-arrow-after-rotation`, `drop-arrow-before-image`, `drop-arrow-before-rotation`, `drop-arrow-child-image`, `drop-arrow-child-rotation`, `drop-arrow-position`, `drop-arrow-size`, `drop-glow-after-color`, `drop-glow-before-color`, `drop-glow-child-bg`, `drop-glow-child-color`, `drop-glow-size`, `drop-valid-bg`, `drop-zone-after-bg`, `drop-zone-after-bg-active`, `drop-zone-after-box-shadow-active`, `drop-zone-after-text-color`, `drop-zone-after-text-color-active`, `drop-zone-before-bg`, `drop-zone-before-bg-active`, `drop-zone-before-box-shadow-active`, `drop-zone-before-text-color`, `drop-zone-before-text-color-active`, `drop-zone-border-radius`, `drop-zone-child-bg`, `drop-zone-child-bg-active`, `drop-zone-child-box-shadow-active`, `drop-zone-child-text-color`, `drop-zone-child-text-color-active`, `scroll-highlight-bg`, `touch-ghost-bg`, `touch-ghost-box-shadow`, `touch-ghost-text-color` |
| empty | `drop-placeholder-bg`, `drop-placeholder-bg-drop-active`, `drop-placeholder-bg-hover`, `drop-placeholder-border`, `drop-placeholder-border-color-drop-active`, `drop-placeholder-border-color-hover`, `drop-placeholder-border-radius`, `drop-placeholder-box-shadow-hover`, `drop-placeholder-color`, `drop-placeholder-min-height`, `drop-placeholder-scale-hover` |
| tooltip | `tooltip-bg`, `tooltip-border-radius`, `tooltip-box-shadow`, `tooltip-font-size`, `tooltip-max-width`, `tooltip-min-width`, `tooltip-padding`, `tooltip-text-color`, `tooltip-width`, `tooltip-z-index` |
| context-menu | `context-menu-bg`, `context-menu-bg-hover`, `context-menu-border`, `context-menu-border-radius`, `context-menu-box-shadow`, `context-menu-danger-bg-hover`, `context-menu-danger-color`, `context-menu-disabled-opacity`, `context-menu-divider-color`, `context-menu-divider-label-color`, `context-menu-divider-margin`, `context-menu-font-size`, `context-menu-icon-font-size`, `context-menu-icon-width`, `context-menu-item-gap`, `context-menu-item-padding`, `context-menu-min-width`, `context-menu-padding`, `context-menu-shortcut-color`, `context-menu-shortcut-font-size`, `context-menu-text-color`, `context-menu-text-color-hover`, `context-menu-toggled-color`, `context-menu-z-index` |
| loading | `loader-color`, `loader-duration`, `loader-icon`, `loader-inline-size`, `loader-overlay-size`, `loader-rotate`, `loader-size`, `loading-bg`, `loading-color` |
| z-index | `z-index-drop-zones`, `z-index-dropdown`, `z-index-ghost`, `z-index-overlay` |

**Context menu:** the names are the same; web's are unset inputs mapped onto web-components-core's `--_km-menu-*` (defaults live in core, a page-wide `--km-menu-*` reaches the tree), svelte renders its own menu and declares them with defaults.

**Drop target:** the drag-over row, the row accepting the drop (`drag-over-highlight-*`) and the empty-tree drop placeholder read the contract's `--base-drop-target-bg` (valid target while dragging) / `--base-drop-target-bg-active` (target under the pointer; the placeholder's engaged `bg-hover` = `drag-over-highlight-bg`) / `--base-drop-target-border-color` (borders, outline, placeholder text) — standalone fallbacks: the success tints; a refused drop (`drag-denied-flash-bg`) keeps the danger tint — same (base-css-variables 2.0.0-rc06; e2e `drop-target-tokens` in each repo).

### Same name, different default

Kept as each library looked before (aligning them changes one library's look — open).

| name | why |
|---|---|
| `drop-placeholder-min-height` | same 60px; web reads --wtv-tree-min-height |

### Library-only names

| name | library: why |
|---|---|
| `context-menu-arrow-font-size` | web: core's menu draws the submenu arrow as a text glyph (svelte: a mask icon) |
| `drag-denied-badge-color` | svelte: the no-entry badge is a mask icon (web: a text glyph) |
| `drop-zone-max-width` | svelte: width cap of a side drop zone (web: sized by JS) |
| `icon-arrow-left` | svelte: arrows of the scrollToPath highlight |
| `icon-arrow-right` | svelte: arrows of the scrollToPath highlight |
| `icon-ban` | svelte: the no-entry badge is a mask icon (web: a text glyph) |
| `icon-chevron-right` | svelte: submenu arrow mask of its own menu |
| `node-height` | web: min row height — the virtual scroller needs a fixed row |
| `node-path-color` | svelte: the path shown next to the label |
| `node-path-font-size` | svelte: the path shown next to the label |
| `scroll-highlight-arrow-color` | svelte: arrows of the scrollToPath highlight |
| `text-color-4` | svelte: its own menu's faint text (web: core's menu) |
| `toggle-icon-margin-right` | svelte: extra gap after the toggle column, default 0 (web: the fixed-width column alone) |
| `tree-min-height` | web: min height of the empty / loading tree (svelte sizes the drop placeholder only) |
| `disabled-tree-opacity` | the whole tree while disabled (`disabled` / `isDisabled`) — same in both (2026-11-28) |
