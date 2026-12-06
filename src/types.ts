import type { TreeViewLabels } from './labels';
import type { TreeViewContext } from './interaction';
import type { RenderLoadingCallback, ResponsiveMap, ResponsiveCallback, SlotResult } from '@keenmate/web-components-core';
import type { MenuDrawerSide, MenuPresentation } from '@keenmate/web-components-core/menu';
import type { TranslateCallback } from '@keenmate/web-components-core/locale';
// Re-export core types from LTree engine
export type { LTreeNode as TreeNode, LTreeNode, NodeId, DropPosition } from './ltree/ltree-node';
export { VisualState } from './ltree/ltree-node';
export type {
  Ltree,
  InsertArrayResult,
  InsertBranchResult,
  ReplaceBranchResult,
  RemoveBranchResult,
  RemoveBranchOptions,
  TreeChange,
  ProcessChangesResult,
  DragDropMode,
  DropZoneLayout,
  DropOperation
} from './ltree/types';

// The interaction model: controller facade, callback contexts, menu items, event details.
export type {
  TreeViewController,
  TreeViewContext,
  NodeContext,
  SortContext,
  NodeRenderCallbackContext,
  IconRenderContext,
  ContainerRenderContext,
  TreeMenuContext,
  TreeViewAction,
  TreeMenuItem,
  TreeMenuEntry,
  ContextMenuRenderContext,
  ContextMenuItemRenderContext,
  TreeViewActionEventDetail,
  BeforeCheckboxToggleContext,
  KeydownContext,
  TreeViewBeforeScrollContext,
  BeforeExpandContext,
  NodeTransformCallbackContext,
  NodeTransformCallback,
  BeforeCopyCallbackContext,
  BeforeCutCallbackContext,
  BeforeDeleteCallbackContext,
  BeforePasteCallbackContext,
  BeforeDropCallbackContext,
  BeforeDragStartContext,
  NodeEventDetail,
  NodeDragEventDetail,
  NodeDropEventDetail,
  ExternalDropEventDetail,
  ExternalDragOverCallbackContext,
  NodeCopyEventDetail,
  NodeCutEventDetail,
  NodeDeleteEventDetail,
  NodePasteEventDetail,
  SelectionChangeEventDetail,
  CheckedChangeEventDetail,
  FocusChangeEventDetail,
  ExpandedChangeEventDetail,
  NodesSortEventDetail,
  TreeEventDetail,
  RenderStartEventDetail,
  RenderStatsEventDetail,
  ContainerResizeEventDetail,
  IndexProgressEventDetail,
  SearchStatusEventDetail,
  FilterScope,
  IndexProgress,
  SearchStatus,
} from './interaction';

// Re-export controller types
export type {
  NodeCallbacks,
  NodeConfig,
  ClickBehavior,
  CheckboxMode,
  CascadeCheckPolicy,
  SelectionModifiers,
  RangeSelectionMode,
  SelectMode,
  TreeMutationOptions,
  TreeViewStateOptions,
  TreeViewStateSnapshot,
  TreeViewStateEvents,
  // ctx-object context types (rc07 parity with svelte-treeview)
  NodeRef,
  NodeEventContext,
  NodeDragContext,
  NodeDropContext,
  NodeCopyContext,
  NodeCutContext,
  NodeDeleteContext,
  SelectionChangeContext,
  CheckedChangeContext,
  TreeKeydownContext,
  NodeTransformContext,
  BeforeCopyContext,
  BeforeCutContext,
  BeforeDeleteContext,
  BeforePasteContext,
  BeforeDropContext,
  DragStartContext,
  DropGroup,
  NodeRenderContext
} from './controller/types';

// Re-export clipboard types
export type { ClipboardEntry, TreeClipboard, ClipboardOperation, PasteResult } from './clipboard';

// Re-export navigation types
export type { TreeNavigation, TreeNavigationOverrides, NavigationPreset } from './navigation';

// Re-export renderer types
export type { TreeViewRenderer, RendererConfig, NodeTitleOverflow, ContainerSize } from './renderer/types';
export type { RenderCoordinator, RenderStats, RenderCoordinatorCallbacks } from './renderer/render-coordinator';

// ── Configuration ──────────────────────────────────────────────────────

import type { LTreeNode } from './ltree/ltree-node';
import type { DropPosition } from './ltree/ltree-node';
import type { DragDropMode, DropOperation, ExpandOptions, SortOptions, InsertBranchResult, ReplaceBranchResult, RemoveBranchResult, RemoveBranchOptions } from './ltree/types';
import type {
  ClickBehavior,
  RangeSelectionMode,
  SelectMode,
  TreeMutationOptions,
  DropGroup,
  TreeViewScrollOptions,
} from './controller/types';
import type { PasteResult } from './clipboard';
import type { NavigationPreset, TreeNavigationOverrides } from './navigation';
import type { TreeKeyBindings } from './key-bindings';
import type { NodeTitleOverflow, ContainerSize } from './renderer/types';
import type { TreeLayerOpener } from './renderer/layers';
import type { SearchOptions } from 'flexsearch';
import type {
  TreeViewController,
  NodeContext,
  SortContext,
  NodeRenderCallbackContext,
  IconRenderContext,
  ContainerRenderContext,
  TreeMenuContext,
  TreeMenuEntry,
  ContextMenuRenderContext,
  ContextMenuItemRenderContext,
  TreeViewActionEventDetail,
  BeforeCheckboxToggleContext,
  KeydownContext,
  TreeViewBeforeScrollContext,
  BeforeExpandContext,
  NodeTransformCallbackContext,
  NodeTransformCallback,
  BeforeCopyCallbackContext,
  BeforeCutCallbackContext,
  BeforeDeleteCallbackContext,
  BeforePasteCallbackContext,
  BeforeDropCallbackContext,
  BeforeDragStartContext,
  NodeEventDetail,
  NodeDragEventDetail,
  NodeDropEventDetail,
  ExternalDropEventDetail,
  ExternalDragOverCallbackContext,
  NodeCopyEventDetail,
  NodeCutEventDetail,
  NodeDeleteEventDetail,
  NodePasteEventDetail,
  SelectionChangeEventDetail,
  CheckedChangeEventDetail,
  FocusChangeEventDetail,
  ExpandedChangeEventDetail,
  NodesSortEventDetail,
  TreeEventDetail,
  RenderStartEventDetail,
  RenderStatsEventDetail,
  ContainerResizeEventDetail,
  IndexProgressEventDetail,
  SearchStatusEventDetail,
  FilterScope,
} from './interaction';

export interface TreeViewConfig<T = any> {
  // Required
  /** The node objects to render (input). Read back (`el.nodes` / `controller.nodes`) it is
   *  the current state — every node's data in tree order, mutations included. */
  nodes: T[];
  idMember: string;
  pathMember: string;

  // Tree identification
  treeId?: string | null;

  // Optional member mappings
  parentPathMember?: string | null;
  levelMember?: string | null;
  isExpandedMember?: string | null;
  isCheckedMember?: string | null;
  isDraggableMember?: string | null;
  isDropAllowedMember?: string | null;
  hasChildrenMember?: string | null;
  displayValueMember?: string | null;
  searchValueMember?: string | null;
  isSelectableMember?: string | null;
  isCollapsibleMember?: string | null;
  orderMember?: string | null;
  allowedDropPositionsMember?: string | null;

  // Behavior
  expandLevel?: number | null;
  treePathSeparator?: string | null;
  clickBehavior?: ClickBehavior | null;
  /** When true, expanding a node via the toggle UI auto-collapses its
   *  siblings. Programmatic `expandNodes` / `expandAll` are unaffected.
   *  Respects `isCollapsibleMember` / `getIsCollapsibleCallback`.
   *  Mirrors svelte-treeview rc03. */
  shouldExpandAsAccordion?: boolean | null;
  /** Performance hint: the input is already in insert order (parents before
   *  children, siblings in display order) — `data` / addBranch skip sorting the
   *  input (no depth sort, no `sortCallback`). addBranch still re-sorts each
   *  affected parent's children, since the hint covers the batch, not the existing
   *  tree. A child listed before its parent is dropped as an orphan
   *  (`insertResult.failed`) — caller's responsibility. */
  isSorted?: boolean | null;
  /** `false` = never auto-sort: the input order is kept, `addNode` appends, `insertNode` /
   *  `insertBranch` / `moveNode` / drop keep the exact position (with `orderMember` the order
   *  values are still computed between the neighbours, for persistence). `sortNodes` /
   *  `sortAll` still sort. Switching it back on re-sorts the whole tree. Default `true`. */
  isSortingEnabled?: boolean | null;

  // Search
  /** Build the internal FlexSearch index (needed by `filterNodes` / `searchNodes` / `searchTerm`). Default `true`. */
  isInternalSearchIndexEnabled?: boolean | null;
  /** Factory for a custom FlexSearch `Index` (tokenizer, charset, …) used instead of the
   *  built-in one. JS only; a change rebuilds the index. */
  initializeIndexCallback?: (() => import('flexsearch').Index) | null;
  /** Max nodes indexed per idle slot (default 1000). Each slot is also time-boxed (≤16 ms,
   *  ≤8 ms when forced on a busy page) — the time budget keeps the UI smooth. */
  indexerBatchSize?: number | null;
  indexerTimeout?: number | null;
  /** Max matches a search / filter returns (default 1000 — FlexSearch's own silent default
   *  was 100). Check `isLimited` in `search-status-change` to tell users it was truncated. */
  maxSearchResultCount?: number | null;
  /** EXPERIMENTAL — which descendants of a filter match stay visible (ancestors always do):
   *  `matches` (default), `descendants`, `tree-depth`, `subtree-height`, `levels-below`. */
  filterScope?: FilterScope | null;
  /** EXPERIMENTAL — the `x` for the depth-limited filter scopes. Default 1. */
  filterDescendantDepth?: number | null;
  /** EXPERIMENTAL — expand the descendants a filterScope adds (default `true`); `false` keeps
   *  them collapsed (matches + ancestors stay expanded) — keeps a top-level match on a big tree cheap. */
  shouldExpandFilterDescendants?: boolean | null;

  // Progressive rendering
  isProgressiveRenderEnabled?: boolean | null;
  initialBatchSize?: number | null;
  maxBatchSize?: number | null;
  /** Rows an expand reveals animate in (part of `motion` — `motion="none"`, reduced motion or
   *  `--wtv-row-animation-duration: 0s` make it instant). At most this many rows animate per
   *  expand; the rest appear at once. Default `50`; `0` = none. */
  maxAnimatedRowCount?: number | null;

  // Row indent
  flatIndentSize?: string | number;

  // Virtual scroll
  isVirtualScrollEnabled?: boolean | null;
  virtualScrollItemHeight?: number | null;
  virtualScrollOverscan?: number | null;
  virtualScrollContainerHeight?: string | number;

  // Visual
  bodyClass?: string | null;
  /** CSS class applied to every node in the selected set (Ctrl/Shift+click). */
  selectedNodeClass?: string | null;
  /** CSS class applied to the single focused node. */
  focusedNodeClass?: string | null;
  /** CSS class applied to every checked (checkedPaths) node — the checkbox is the
   *  default signal, this is opt-in extra styling for checked rows. */
  checkedNodeClass?: string | null;
  dragOverNodeClass?: string | null;
  /** CSS class for the dragged source row (the dimmed node left in place while its ghost
   *  follows the pointer). When set, REPLACES the built-in `.wtv__node-content--dragged`
   *  visual (opacity + left-anchored scale). Tune the default via `--wtv-dragged-opacity` /
   *  `--wtv-dragged-scale` instead of replacing it. Mirrors `selectedNodeClass`. */
  draggedNodeClass?: string | null;
  /** Enable hover/focus tooltips on node rows (the direct analog of web-multiselect's
   *  option tooltips). Content from `getNodeTooltipCallback`; no content ⇒ no tooltip.
   *  Portaled + Floating-UI positioned (shared core createTooltip), themed via
   *  `--base-tooltip-*`. Parity with svelte-treeview's `isNodeTooltipsShown`. */
  isNodeTooltipsShown?: boolean;
  /** Tooltip content for a node — plain text OR a built `HTMLElement` for rich content
   *  (the wtv analog of svelte-treeview's `tooltip` snippet). Return null/empty to skip. */
  getNodeTooltipCallback?: (ctx: NodeContext<T>) => string | HTMLElement | null | undefined;
  /** Tooltip placement relative to the row. Default `'top-start'`. */
  tooltipPlacement?:
    | 'top' | 'top-start' | 'top-end'
    | 'right' | 'right-start' | 'right-end'
    | 'bottom' | 'bottom-start' | 'bottom-end'
    | 'left' | 'left-start' | 'left-end'
    | null;
  /** Show/hide delay(s), ms. Default `{ show: 400, hide: 100 }`. */
  tooltipDelay?: number | { show?: number; hide?: number } | null;
  /** Gap from the row (or cursor), px. Default `8`. */
  tooltipOffset?: number | null;
  /** Anchor the tooltip to the pointer instead of the row. Default `false`. */
  shouldTooltipFollowCursor?: boolean | null;
  /** Disclosure glyph set: 'chevron' (default) | 'triangle' | 'plus-minus' | 'arrow'.
   *  Re-points the --wtv-icon-* variables; see IconSet in controller/types. */
  iconSet?: 'chevron' | 'triangle' | 'plus-minus' | 'arrow' | null;
  leafIconClass?: string | null;
  toggleIconMode?: 'rotate' | 'swap' | null;
  scrollHighlightTimeout?: number | null;
  scrollHighlightClass?: string | null;
  /** A too-long built-in label: `wrap` (multi-line), `ellipsis` (single-line clip, the
   *  default) or `info` (ellipsis + a trailing info button on clipped rows revealing the
   *  full label). */
  nodeTitleOverflow?: NodeTitleOverflow | null;

  // Per-node icons — drawn INTO a dedicated .wtv__node-icon wrapper on EVERY node with an icon
  // value (branch + leaf). VALUE from iconMember/getIconCallback, rendered by core renderIcon:
  // markup → built-in name → renderIconCallback → page-wide hook → icon-font <i class="wtv__icon …">
  // → text. COLOR from iconColorMember/getIconColorCallback. shouldAlignNodeIcons reserves the column.
  iconMember?: string | null;
  getIconCallback?: (ctx: NodeContext<T>) => string | null;
  /** Per-node icon COLOR from a data key (applied to the icon element). */
  iconColorMember?: string | null;
  /** Per-node icon COLOR from a callback (overrides iconColorMember). */
  getIconColorCallback?: (ctx: NodeContext<T>) => string | null;
  /** This tree's icon hook (core shape, SPEC §12.33): maps an icon NAME (the node's iconMember /
   *  getIconCallback value) to markup. Asked after markup and the built-in names, before the page-wide
   *  `window.components.renderIconCallback`; `null` / `undefined` = not mine (the next rule decides),
   *  `''` = no icon. `ctx.node` + the render state (device, container, isExpanded, …). */
  renderIconCallback?: ((name: string, ctx: IconRenderContext<T>) => string | null | undefined) | null;
  shouldAlignNodeIcons?: boolean | null;

  // Data-driven per-row class hooks
  /** Returns class(es) applied to the node's outer `.wtv__node` element.
   *  Recomputes per render (on the node's `data-rev` bump). */
  getNodeClassCallback?: (ctx: NodeContext<T>) => string | null | undefined;
  /** Returns class(es) applied to the node's inner `.wtv__node-content`. */
  getNodeContentClassCallback?: (ctx: NodeContext<T>) => string | null | undefined;

  // Bindable properties
  searchTerm?: string | null;
  /** Single focused node (click, arrow keys). Distinct from the multi-select
   *  selected set. */
  focusedNode?: LTreeNode<T> | null;
  /** Multi-select selected set (Ctrl/Shift+click). */
  selectedPaths?: string[];
  /** Checkbox / data-state checked set. Independent of `selectedPaths`, with or
   *  without visible checkboxes (changed only by checks). */
  checkedPaths?: string[];

  // Loading
  isLoading?: boolean | null;

  /** Disabled (attribute `disabled`, reflects): native form-control semantics — no user interaction
   *  (check, select, expand / collapse, drag, drop, clipboard, context menu, keyboard), the tree is
   *  out of the tab order, `aria-disabled="true"`, dimmed. Programmatic API calls still work. */
  isDisabled?: boolean | null;
  /** Read-only (attribute `readonly`, reflects): native read-only semantics — the user can't change
   *  the data (no check, drag, drop, cut / paste / delete, menu sort), but the tree stays focusable
   *  and navigable (keyboard, scroll, expand / collapse, selection highlight, copy). Not dimmed.
   *  Programmatic API calls still work. */
  isReadonly?: boolean | null;

  // Callbacks — every one takes ONE ctx (`ctx.node` for the per-node ones)
  getDisplayValueCallback?: (ctx: NodeContext<T>) => string;
  getSearchValueCallback?: (ctx: NodeContext<T>) => string;
  getIsExpandedCallback?: (ctx: NodeContext<T>) => boolean;
  getIsSelectableCallback?: (ctx: NodeContext<T>) => boolean;
  getIsCheckedCallback?: (ctx: NodeContext<T>) => boolean;
  getIsDraggableCallback?: (ctx: NodeContext<T>) => boolean;
  getIsDropAllowedCallback?: (ctx: NodeContext<T>) => boolean;
  getIsCollapsibleCallback?: (ctx: NodeContext<T>) => boolean;
  getAllowedDropPositionsCallback?: (ctx: NodeContext<T>) => DropPosition[] | null | undefined;
  /** Orders the children of ONE parent: `ctx.nodes` are siblings; return them in
   *  the new order. Without it siblings go by `orderMember`, then display value.
   *  Insert order (parents first) is handled internally; not called on the input under
   *  `isSorted` (still used by the per-parent re-sorts). */
  sortCallback?: (ctx: SortContext<T>) => LTreeNode<T>[];
  /**
   * The context-menu entries for the node right-clicked (`ctx.node`, with `parent` /
   * `siblings`): core action items (`{ id, text, icon, shortcut, onClick(detail) }`,
   * `get*Callback(ctx)`, `children` / `getChildrenCallback`), `createMenuDivider(text?)`, or a
   * built-in name (`'copy' | 'cut' | 'paste' | 'delete' | 'expand' | 'collapse' | 'expand-subtree' | 'collapse-subtree' | 'expand-all' | 'collapse-all'`). Every
   * activation fires the `action` event.
   */
  getContextMenuItemsCallback?: (ctx: TreeMenuContext<T>) => TreeMenuEntry<T>[];
  /** Runs before a context-menu item activates: return `false` to cancel its `onClick`, the `action` event and the built-in. May be async. */
  beforeActionCallback?: (detail: TreeViewActionEventDetail<T>) => void | false | Promise<void | false>;

  // Context Menu
  contextMenuXOffset?: number | null;
  contextMenuYOffset?: number | null;

  // Selection model (rc06+: focusedNode / selectedPaths / checkedPaths)
  /** `'single'` (default) — a click selects the node, Ctrl+click on the selected node clears it, Shift is ignored.
   *  `'multiple'` — Ctrl+click toggles, Shift+click selects the anchor…node range, Ctrl+Shift+click adds it
   *  (core `createSelection` rules). */
  selectionMode?: 'single' | 'multiple';
  /** Replace individual keyboard-navigation methods — merged over the defaults
   *  (`{ ...defaults, ...navigationOverrides }`), so a method you leave out keeps its
   *  built-in behavior. Keys: focusAndSelectNode, focusNext, focusPrevious, focusNextAtLevel, focusPreviousAtLevel,
   *  focusFirstChild, focusParent, collapseParent, toggleFocusedNodeExpanded, focusFirst, focusLast, focusNextPage, focusPreviousPage,
   *  extendSelectionNext, extendSelectionPrevious, extendSelectionToFirst, extendSelectionToLast, extendSelectionNextPage,
   *  extendSelectionPreviousPage. Reassign to swap at runtime; `null` restores the defaults. */
  navigationOverrides?: TreeNavigationOverrides<T> | null;
  /** What the arrow keys do: `'classic'` (default — → enters a node, opening it first; ← goes to
   *  the parent) or `'wai-aria'` (→ opens, a second → enters; ← collapses, a second ← goes up;
   *  `*` expands the siblings). Live. */
  navigationPreset?: NavigationPreset;
  /** Rebind keys on top of the preset: key chord (core shortcut syntax — `'Plus'`, `'Shift+End'`,
   *  `'*'`) → a navigation action NAME from the closed set `NAVIGATION_ACTIONS`, or `null` = the tree
   *  ignores that key. Merged over the preset's map per chord; an unknown name is warned + ignored.
   *  Spread `CLASSIC_KEY_BINDINGS` / `WAI_ARIA_KEY_BINDINGS` to build your own. Live. */
  keyBindings?: TreeKeyBindings | null;
  /** Render a checkbox per selectable node. Default `false`. */
  isCheckboxesShown?: boolean;
  /** `'cascade'` (default) — toggling a parent cascades to every descendant; a
   *  partially checked subtree shows an indeterminate state on the parent.
   *  `'independent'` — checkbox state is per-node; toggling a parent does NOT
   *  cascade to descendants. */
  checkboxMode?: 'independent' | 'cascade';
  /** Which paths the selection EMITS in cascade mode (a projection of the canonical
   *  checked set, exposed by `checkedPaths` + the `checked-change` event).
   *  ONLY applies in cascade mode. `'rolled-up'` (default) — minimal cover (a
   *  fully-checked subtree collapses to its root); `'leaves'` — only checked leaf
   *  nodes; `'all'` — every fully-checked node. */
  cascadeCheckPolicy?: 'rolled-up' | 'leaves' | 'all';
  /** When `true`, plain clicks on a selectable node toggle its checkbox
   *  instead of focusing/selecting. Requires `isCheckboxesShown=true`. */
  shouldClickToggleCheckbox?: boolean;
  /** Runs before a checkbox toggle (`ctx.node`, `ctx.isChecked` = the new state,
   *  `ctx.affectedPaths`). Return `false` to cancel, a `string[]` to override which paths
   *  are affected, or nothing to apply unchanged. */
  beforeCheckboxToggleCallback?: (ctx: BeforeCheckboxToggleContext<T>) => string[] | false | void;
  rangeSelectionMode?: RangeSelectionMode;
  /** Twin of `checked-change` (engine use; on the element assign `el.onCheckedChange`). */
  onCheckedChange?: (detail: CheckedChangeEventDetail<T>) => void;
  /** Twin of `selection-change`. */
  onSelectionChange?: (detail: SelectionChangeEventDetail<T>) => void;

  // Drag and Drop
  dragDropMode?: DragDropMode;
  dropZoneMode?: 'floating' | 'glow';
  dropZoneLayout?: 'around' | 'before' | 'after' | 'wave' | 'wave2';
  dropZoneStart?: number | string;
  /** Maximum floating drop-zone width: a CSS length (`'120px'`, `'8rem'`) or a number of pixels (`90` → `'90px'`). Default `'120px'`. */
  dropZoneMaxWidth?: string | number;
  isCopyAllowed?: boolean;
  shouldAutoHandleCopy?: boolean;
  /** When `true` (default), drop operations with `move` semantics call
   *  `moveNode` automatically. Set to `false` to receive the `onNodeDrop`
   *  callback without mutating the tree (consumer handles the move). */
  shouldAutoHandleMove?: boolean;
  /** When `true` (default), `pasteNodes` inserts into the tree. Set to `false`
   *  to receive the cleaned entries via `PasteResult.entries` for manual placement. */
  shouldAutoHandlePaste?: boolean;

  // Event twins (engine use — on the element, core installs them from the event table).
  // Each gets the event detail (the data + controller / element).
  /** Twin of `node-click`: the clicked node with parent + siblings. */
  onNodeClick?: (detail: NodeEventDetail<T>) => void;
  /** Twin of `node-double-click`. Uses manual detection (last path + timestamp, 400ms)
   *  rather than the native `dblclick`, which is unreliable under the flat diff
   *  reconciler. Fires for every `clickBehavior`. */
  onNodeDoubleClick?: (detail: NodeEventDetail<T>) => void;
  /** Twin of `node-expand` — a node actually expanded (UI, keyboard, `expandNodes`; not
   *  `expandAll` / expand-level seeding, which only fire `nodes-change`). */
  onNodeExpand?: (detail: NodeEventDetail<T>) => void;
  /** Twin of `node-collapse` — a node actually collapsed (UI, keyboard, `collapseNodes`,
   *  an accordion sibling; not `collapseAll`). */
  onNodeCollapse?: (detail: NodeEventDetail<T>) => void;
  /** Runs before a node expands via the toggle, the keyboard or `expandNodes()` (not
   *  `expandAll()`, expand-level seeding or accordion side-effects). Return `false` to keep
   *  it collapsed. Return a Promise (e.g. load + `addBranch` the children) to defer the
   *  expand: the node shows a loading state and ignores repeat toggles until it settles;
   *  resolving `false` or rejecting (warned) keeps it collapsed. A sync hook stays sync. */
  beforeExpandCallback?: (ctx: BeforeExpandContext<T>) => boolean | void | Promise<boolean | void>;
  /** Runs before `copyNodes` (synchronous). Return `false` to block, or a `string[]` to
   *  override which paths are copied. */
  beforeCopyCallback?: (ctx: BeforeCopyCallbackContext<T>) => string[] | false | void;
  /** Runs before `cutNodes` (synchronous). Return `false` to block, or a `string[]` to
   *  override which paths are cut. */
  beforeCutCallback?: (ctx: BeforeCutCallbackContext<T>) => string[] | false | void;
  /** Runs before `pasteNodes` (synchronous). Return `false` to block (no `node-paste`
   *  event), or `{ targetPath?, position? }` to redirect the paste target / position. */
  beforePasteCallback?: (
    ctx: BeforePasteCallbackContext<T>
  ) => { targetPath?: string; position?: DropPosition } | false | void;
  /** Runs before the user Delete command (Delete key / context-menu `delete`; synchronous): narrow (return path[]) or block (false). */
  beforeDeleteCallback?: (ctx: BeforeDeleteCallbackContext<T>) => string[] | false | void;
  /** OUTPUT (egress) transform — per-node clean/redact at snapshot time (copy/cut +
   *  the capture side of a copy-drop) before data hits the shared clipboard. `ctx.data`
   *  is the snapshot; return the cleaned data. */
  nodeOutputTransformationCallback?: (ctx: NodeTransformCallbackContext<T>) => T;
  /** INPUT (ingress) transform — per-node at insert time (paste + the insert side of
   *  a copy-drop); derive ids/values/names from `ctx.data`; return null to SKIP a node (+ subtree). */
  nodeInputTransformationCallback?: NodeTransformCallback<T>;
  /** Twin of `node-copy`: `{ operation: 'copy', paths, nodes }`. */
  onNodeCopy?: (detail: NodeCopyEventDetail<T>) => void;
  /** Twin of `node-cut`. */
  onNodeCut?: (detail: NodeCutEventDetail<T>) => void;
  /** Twin of `node-paste`: the paste result. */
  onNodePaste?: (detail: NodePasteEventDetail<T>) => void;
  /** Twin of `node-delete`; nodes are pre-removal snapshots. */
  onNodeDelete?: (detail: NodeDeleteEventDetail<T>) => void;
  onNodeDragStart?: (detail: NodeDragEventDetail<T>) => void;
  onNodeDragOver?: (detail: NodeDragEventDetail<T>) => void;
  /** Intercept — modify/block/route a drop. `false` blocks, `{ position?, operation? }`
   *  redirects, a `DropGroup[]` fans it out to several destinations, nothing proceeds.
   *  Async-capable. */
  beforeDropCallback?: (
    ctx: BeforeDropCallbackContext<T>
  ) =>
    | boolean
    | { position?: DropPosition; operation?: DropOperation }
    | DropGroup[]
    | void
    | Promise<
        | boolean
        | { position?: DropPosition; operation?: DropOperation }
        | DropGroup[]
        | void
      >;
  onNodeDrop?: (detail: NodeDropEventDetail<T>) => void;
  /** Twin of `external-drop` — something from outside the tree was dropped on it. */
  onExternalDrop?: (detail: ExternalDropEventDetail<T>) => void;
  /** Twin of `node-drag-reject` — source side: a locked node was long-pressed / an
   *  undraggable drag was attempted. */
  onNodeDragReject?: (detail: NodeEventDetail<T>) => void;
  /** Twin of `node-drop-reject` — target side: a drop was rejected because the target refuses it. */
  onNodeDropReject?: (detail: NodeEventDetail<T>) => void;
  /** Set-level PRE-drag interceptor (synchronous — dragstart needs the answer now):
   *  prune/augment/veto the dragged set. Return a `string[]` manifest (landing order),
   *  `false` to cancel, or nothing for the default. */
  beforeDragStartCallback?: (ctx: BeforeDragStartContext<T>) => string[] | false | void;
  /** Runs before the built-in keyboard handling (synchronous). Return `false` to
   *  suppress the default + built-in shortcuts for this key. */
  beforeKeydownCallback?: (ctx: KeydownContext<T>) => void | false;
  /** Runs before the tree scrolls a node into view on its own — a keyboard move (`source:
   *  'keyboard'`), `scrollToPath` (`'scroll-to-path'`), the reveal after a paste into a node
   *  (`'paste'`). Return `false` to skip the scroll, or a partial {@link TreeViewScrollOptions} to
   *  replace the defaults. Synchronous. No matching event. */
  beforeScrollCallback?: (ctx: TreeViewBeforeScrollContext<T>) => void | false | Partial<TreeViewScrollOptions>;
  /** Twin of `action` (a context-menu item was activated). */
  onAction?: (detail: TreeViewActionEventDetail<T>) => void;
  /** Twin of `nodes-change` (the data / structure changed — one per mutation; not expand / select / check / focus). */
  onNodesChange?: (detail: TreeEventDetail<T>) => void;
  /** Twin of `focus-change`. */
  onFocusChange?: (detail: FocusChangeEventDetail<T>) => void;
  /** Twin of `expanded-change` (the expanded set changed; `detail.paths` = the whole new set). */
  onExpandedChange?: (detail: ExpandedChangeEventDetail<T>) => void;
  /** Twin of `nodes-sort` (a sort rewrote one parent's `orderMember` values). */
  onNodesSort?: (detail: NodesSortEventDetail<T>) => void;
  /** Twin of `render-start` (a progressive render began). */
  onRenderStart?: (detail: RenderStartEventDetail<T>) => void;
  /** Twin of `render-progress` (`detail.pending` / `detail.processed`). */
  onRenderProgress?: (detail: RenderStatsEventDetail<T>) => void;
  /** Twin of `render-complete`. */
  onRenderComplete?: (detail: RenderStatsEventDetail<T>) => void;
  /** Twin of `container-resize` (`detail.size`, `detail.deviceClass`). */
  onContainerResize?: (detail: ContainerResizeEventDetail<T>) => void;
  /** Twin of `index-progress` (`detail.processed` / `detail.total` / `detail.isComplete`). */
  onIndexProgress?: (detail: IndexProgressEventDetail<T>) => void;
  /** Twin of `search-status-change` (`detail.searchTerm`, `matchCount`, `isLimited`, `limit`, `isIndexing`). */
  onSearchStatusChange?: (detail: SearchStatusEventDetail<T>) => void;
  /** Opt out of the built-in Ctrl/Cmd+C/X/V + Delete + Esc shortcuts. Default `true`. */
  isKeyboardShortcutsEnabled?: boolean;
  /** Long-press hold (ms) before a touch-drag engages. Default `300`. */
  touchDragDelay?: number | null;
  /** Built-in "can't move/drop this" feedback (🚫 badge + haptic). Default `true`. */
  shouldIndicateUndraggable?: boolean | null;
  /** Make the whole populated tree ONE drop target: a drop anywhere lands with
   *  `target = null` regardless of per-node `getIsDropAllowedCallback`. Default `false`. */
  isTreeDropZoneEnabled?: boolean | null;
  /** Accept native drops from OUTSIDE the tree (`enable-external-drop`): files from the desktop, text,
   *  a link or HTML from another page or app. The library inserts nothing — `onExternalDrop` /
   *  `external-drop` gets the target, the position and the data. Lands on the node under the pointer
   *  (its allowed positions apply), else the tree root. Off while `drag-drop-mode="none"`, disabled or
   *  read-only. Default `false`. */
  isExternalDropEnabled?: boolean | null;
  /** Accept or refuse an external drag over a target: `false` = no drop here. Asked on every
   *  `dragover` and once more at the drop; only `ctx.types` is known before the drop. Absent = accept all. */
  getIsExternalDropAllowedCallback?: ((ctx: ExternalDragOverCallbackContext<T>) => boolean) | null;

  // Render callbacks (for DomRenderer) — one ctx each
  /** Return the content of `ctx.node`'s `.wtv__node-content` (render state on the ctx: device, container,
   *  isExpanded, …) — read by core `renderSlot`: a string = HTML, a Node = mounted, `null` / `undefined` = the built-in label, `false` = hidden (the slot is emptied + `hidden`).
   *  Re-run only when the node's version or render state changes, so a focused input inside survives repaints. */
  renderNodeCallback?: (ctx: NodeRenderCallbackContext<T>) => SlotResult;
  /** Return the empty-tree state — core `renderSlot`: a string = HTML, a Node = mounted, `null` / `undefined` = the built-in `messages.noData` / `messages.noResults` label, `false` = hidden (the slot is emptied + `hidden`). */
  renderEmptyStateCallback?: (ctx: ContainerRenderContext<T>) => SlotResult;
  /** UI strings, a partial object of flat `<elementType>.<name>` keys (`messages.noData`, `menuItems.copy`, … — see `TreeViewLabels`) merged per key over the English defaults. */
  labels?: Partial<TreeViewLabels> | null;
  /** BCP-47 locale for the numbers in labels (`{ctx.count}` — core `formatNumber`) and `translateCallback`'s `ctx.locale`;
   *  `null` / unset (default, the element's input-table default) = the page-wide `window.components.locale`, else the
   *  browser language (`'auto'` = unset). An `update({ locale })` re-applies the built-in texts. */
  locale?: string | null;
  /** This tree's translation hook (core `/locale` `TranslateCallback`): asked for every label key this
   *  instance's `labels` did not set, before the page-wide `window.components.locale.translateCallback`;
   *  `null` / `undefined` = not mine (the page-wide hook, then the page dictionary / English decide).
   *  `ctx.key` = the full `web-treeview.<elementType>.<name>`. */
  translateCallback?: TranslateCallback | null;
  /** Return the empty-tree drop zone's content — core `renderSlot`: a string = HTML, a Node = mounted, `null` / `undefined` = the built-in `messages.dropHere` box, `false` = hidden (the slot is emptied + `hidden`)
   *  (hidden = no drop target in an empty tree). */
  renderEmptyZoneCallback?: (ctx: ContainerRenderContext<T>) => SlotResult;
  /** Keep the empty drop zone visible whenever the tree is empty (not only during a
   *  drag), and focus it on hover/pointerdown so a Ctrl/Cmd+V pastes into an empty tree. */
  isEmptyDropPlaceholderShown?: boolean | null;
  /** Mark the tree drop-active while a tree node is dragged anywhere over the page (`highlight-on-page-drag`):
   *  `drop-active` attribute + `:state(drop-active)` on the host; an empty tree shows its drop zone at once.
   *  Element-level (same option as web-dropzone). */
  shouldHighlightOnPageDrag?: boolean | null;
  /** Draw the loading state (`isLoading` overlay) into `ctx.containerElement` — core's shared
   *  loader hook (SPEC §12.14): beats the page-wide `window.components.renderLoadingCallback`;
   *  `ctx.context` is `'overlay'`; may return a cleanup. */
  renderLoadingCallback?: RenderLoadingCallback | null;
  /** Return the header above the tree body — core `renderSlot`: a string = HTML, a Node = mounted, `null` / `undefined` = empty (no built-in header), `false` = hidden (the slot is emptied + `hidden`). */
  renderHeaderCallback?: (ctx: ContainerRenderContext<T>) => SlotResult;
  /** Return the footer below the tree body — core `renderSlot`: a string = HTML, a Node = mounted, `null` / `undefined` = empty (no built-in footer), `false` = hidden (the slot is emptied + `hidden`). */
  renderFooterCallback?: (ctx: ContainerRenderContext<T>) => SlotResult;
  /** Take over the whole context menu: fill `ctx.containerElement` (close it via `ctx.controller.closeContextMenu()`). */
  renderContextMenuCallback?: (ctx: ContextMenuRenderContext<T>) => void;
  /** Fill one item's `ctx.buttonElement` (leave it empty for the default). */
  renderContextMenuItemCallback?: (ctx: ContextMenuItemRenderContext<T>) => void;
  /** Context menu presentation (core `menu-presentation`): `auto` (default — a bottom sheet on a
   *  phone, else floating), `floating`, `sheet` or `drawer`. Read when the menu opens. */
  menuPresentation?: MenuPresentation | null;
  /** The edge a `drawer` context menu slides in from (core `menu-side`): `start` (default) or `end`. */
  menuSide?: MenuDrawerSide | null;
  /** @internal `<web-treeview>` wiring: the live `{ presentation, side }` (its effective config) at menu open. */
  getMenuPresentationOptions?: () => { presentation: MenuPresentation; side: MenuDrawerSide };
  /** @internal `<web-treeview>` wiring: opens the drop pads' / touch ghost's core layer and adopts the
   *  element's custom CSS into it. Standalone: plain core `createLayer()` on the container's host. */
  openLayer?: TreeLayerOpener | null;

  // Context (passed by <web-treeview>; a standalone TreeViewEngine defaults them)
  /** The host element — `element` on every ctx / event detail. */
  hostElement?: HTMLElement;
  /** The public facade — `controller` on every ctx / event detail. */
  controller?: TreeViewController<T>;
}

/**
 * The settings of a standalone {@link TreeViewEngine} (rulebook C-CA-39): `new TreeViewEngine(container, options)`,
 * `setOptions(partial)`, `getOptions()`. The {@link TreeViewConfig} keys, every one optional — a key left out gets
 * `<web-treeview>`'s default (one source: the input table).
 */
export type TreeViewEngineOptions<T = any> = Partial<TreeViewConfig<T>>;

// ── Methods ────────────────────────────────────────────────────────────

export interface TreeViewMethods<T = any> {
  expandNodes(
    paths: string | string[],
    options?: ExpandOptions
  ): void;
  collapseNodes(
    paths: string | string[],
    options?: ExpandOptions
  ): void;
  toggleNodeExpanded(path: string, options?: ExpandOptions): void;
  sortNodes(paths: string | string[], options?: SortOptions<T>): void;
  sortAll(paths?: string | string[] | null, options?: SortOptions<T>): void;
  expandAll(
    paths?: string | string[] | null,
    options?: ExpandOptions
  ): void;
  collapseAll(
    paths?: string | string[] | null,
    options?: ExpandOptions
  ): void;
  filterNodes(term: string, searchOptions?: SearchOptions): void;
  searchNodes(term: string | null, searchOptions?: SearchOptions): LTreeNode<T>[];
  scrollToPath(path: string, options?: ScrollToPathOptions): Promise<boolean>;
  closeContextMenu(): void;
  getTree(): import('./ltree/types').Ltree<T>;
  refreshNode(path: string): void;
  refreshSiblings(parentPath: string): void;
  isNodeDropAllowed(path: string): boolean;
  readonly isRendering: boolean;
  readonly containerSize: ContainerSize | null;

  // Bulk operations
  addBranch(parentPath: string, data: T[]): InsertBranchResult<T>;
  insertBranch(targetPath: string, data: T[], position: DropPosition): InsertBranchResult<T>;
  replaceBranch(parentPath: string, data: T[]): ReplaceBranchResult<T>;
  removeBranch(path: string, options?: RemoveBranchOptions): RemoveBranchResult<T>;

  // Selected set (UI multi-select — Ctrl/Shift+click)
  selectNode(path: string, mode?: SelectMode, options?: TreeMutationOptions): void;
  selectNodes(paths: string[], options?: TreeMutationOptions): void;
  selectAll(options?: TreeMutationOptions): void;
  clearSelection(paths?: string[], options?: TreeMutationOptions): void;
  getSelectedNodes(): LTreeNode<T>[];
  selectedPaths: string[];
  isNodeSelected(path: string): boolean;
  selectionAnchor: string | null;
  toggleFocusedSelect(): void;

  // Checked set (checkbox / data state)
  checkNode(path: string, options?: TreeMutationOptions): void;
  checkNodes(paths: string[], options?: TreeMutationOptions): void;
  checkAll(options?: TreeMutationOptions): void;
  uncheckNode(path: string, options?: TreeMutationOptions): void;
  uncheckNodes(paths: string[], options?: TreeMutationOptions): void;
  uncheckAll(options?: TreeMutationOptions): void;
  getCheckedNodes(): LTreeNode<T>[];
  getAllCheckedNodes(): LTreeNode<T>[];
  checkedPaths: string[];
  readonly allCheckedPaths: string[];
  isNodeChecked(path: string): boolean;

  // Focus (single cursor)
  focusNode(path: string, options?: TreeMutationOptions): void;
  clearFocus(options?: TreeMutationOptions): void;

  // Navigation
  focusAndSelectNode(path: string): void;
  focusNext(): void;
  focusPrevious(): void;
  focusNextAtLevel(): void;
  focusPreviousAtLevel(): void;
  focusFirstChild(): void;
  focusParent(): void;
  collapseParent(): void;
  expandOrFocusFirstChild(): void;
  collapseOrFocusParent(): void;
  expandSiblings(): void;
  toggleFocusedNodeExpanded(): void;
  focusFirst(): void;
  focusLast(): void;
  focusNextPage(): void;
  focusPreviousPage(): void;
  extendSelectionNext(): void;
  extendSelectionPrevious(): void;
  extendSelectionToFirst(): void;
  extendSelectionToLast(): void;
  extendSelectionNextPage(): void;
  extendSelectionPreviousPage(): void;

  // Clipboard
  copyNodes(paths?: string[]): void;
  cutNodes(paths?: string[]): void;
  pasteNodes(
    targetPath: string,
    transform?: NodeTransformCallback<T> | null,
    position?: DropPosition
  ): PasteResult<T>;
  cancelCut(): void;
  hasClipboardContent(): boolean;
  getClipboardOperation(): 'copy' | 'cut' | null;

  // Delete (default = current selection). Fires beforeDeleteCallback + onDelete.
  removeNodes(paths: string[]): { removed: number; failed: number };

  destroy(): void;
}

// ── Events ─────────────────────────────────────────────────────────────

// Each event's detail is the same object its `on*` twin receives, with `controller` /
// `element` attached (non-enumerable).
export interface TreeEventMap<T = any> {
  'node-click': CustomEvent<NodeEventDetail<T>>;
  'node-double-click': CustomEvent<NodeEventDetail<T>>;
  'node-expand': CustomEvent<NodeEventDetail<T>>;
  'node-collapse': CustomEvent<NodeEventDetail<T>>;
  'node-copy': CustomEvent<NodeCopyEventDetail<T>>;
  'node-cut': CustomEvent<NodeCutEventDetail<T>>;
  'node-paste': CustomEvent<NodePasteEventDetail<T>>;
  'node-delete': CustomEvent<NodeDeleteEventDetail<T>>;
  'node-drag-start': CustomEvent<NodeDragEventDetail<T>>;
  'node-drag-over': CustomEvent<NodeDragEventDetail<T>>;
  'node-drop': CustomEvent<NodeDropEventDetail<T>>;
  'external-drop': CustomEvent<ExternalDropEventDetail<T>>;
  'node-drag-reject': CustomEvent<NodeEventDetail<T>>;
  'node-drop-reject': CustomEvent<NodeEventDetail<T>>;
  'selection-change': CustomEvent<SelectionChangeEventDetail<T>>;
  'checked-change': CustomEvent<CheckedChangeEventDetail<T>>;
  'focus-change': CustomEvent<FocusChangeEventDetail<T>>;
  'expanded-change': CustomEvent<ExpandedChangeEventDetail<T>>;
  'nodes-sort': CustomEvent<NodesSortEventDetail<T>>;
  'nodes-change': CustomEvent<TreeEventDetail<T>>;
  'action': CustomEvent<TreeViewActionEventDetail<T>>;
  'render-start': CustomEvent<RenderStartEventDetail<T>>;
  'render-progress': CustomEvent<RenderStatsEventDetail<T>>;
  'render-complete': CustomEvent<RenderStatsEventDetail<T>>;
  'container-resize': CustomEvent<ContainerResizeEventDetail<T>>;
  'index-progress': CustomEvent<IndexProgressEventDetail<T>>;
  'search-status-change': CustomEvent<SearchStatusEventDetail<T>>;
}

// ── Scroll Options ─────────────────────────────────────────────────────

/** Options of `scrollToPath(path, options)`. */
export interface ScrollToPathOptions {
  /** Expand the node's ancestors first so its row exists. Default `true`. */
  shouldExpandAncestors?: boolean;
  /** Flash the scroll-highlight class (`scrollHighlightClass`, `scrollHighlightTimeout`) on the row. Default `false`. */
  shouldHighlight?: boolean;
  /** Native ScrollIntoViewOptions. Defaults `--wtv-scroll-behavior` (smooth; auto under reduced motion) / `'center'` / `'nearest'`. */
  behavior?: ScrollBehavior;
  block?: ScrollLogicalPosition;
  inline?: ScrollLogicalPosition;
  /** Also bring the tree's scroll container into the viewport when it isn't fully visible (a jump
   *  to a tree further down the page). Default `true`. */
  shouldRevealContainer?: boolean;
}

/**
 * Responsive rules for `<web-treeview>` (core SPEC §6.7): partial configs on two axes, each keyed
 * `mobile` / `tablet` / `desktop` — `device` (capability: touch phone / tablet; mouse = desktop at any
 * width) and `breakpoint` (window width, 768 / 1024 px lines; device wins on the same key). Applied by
 * core at page (`window.components.responsive`), tag (`window.components['web-treeview'].responsive`)
 * or instance (`el.responsive`, JSON `responsive` attribute) level.
 * Example: `{ device: { mobile: { expandLevel: 1 } }, breakpoint: { mobile: { expandLevel: 1 } } }`.
 */
export type TreeViewResponsiveMap<T = any> = ResponsiveMap<TreeViewConfig<T>>;

/** {@link TreeViewConfig} members that are engine wiring or live state, not `<web-treeview>` inputs. */
type TreeViewEngineOnlyKey = `on${string}` | 'hostElement' | 'controller' | 'getMenuPresentationOptions' | 'openLayer' | 'focusedNode' | 'selectedPaths' | 'checkedPaths';

/**
 * The `<web-treeview>` input properties (core `docs/usage.md` → "Typing the properties"): exactly the
 * input-table rows — the engine config minus its engine-only members, plus the element-only inputs.
 * Merged into {@link WebTreeViewElement}, so `el.dropZoneMaxWidth = 120` is typed.
 */
export interface TreeViewElementConfig<T = any> extends Omit<TreeViewConfig<T>, TreeViewEngineOnlyKey> {
  /** Custom CSS for this instance (after the page-wide layer). Attribute `custom-styles`. */
  customStyles?: string | null;
  /** Returns this instance's custom CSS; wins over `customStyles`. */
  getCustomStylesCallback?: ((ctx: TreeViewContext<T>) => string | null | undefined) | null;
}

/** Callback form of {@link TreeViewResponsiveMap}: `(ctx) => partial config | null | undefined`. */
export type TreeViewResponsiveCallback<T = any> = ResponsiveCallback<TreeViewConfig<T>>;
