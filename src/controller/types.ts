/**
 * Controller-layer type definitions.
 * Ported from TreeEngine.svelte.ts interfaces.
 */

import type { LTreeNode } from '../ltree/ltree-node';
import type { TreeMenuEntry } from '../interaction';
import type {
  DropPosition,
  DragDropMode,
  DropOperation,
  InsertArrayResult,
  TreeChange,
  ProcessChangesResult
} from '../ltree/types';
import type { RenderStats } from '../renderer/render-coordinator';
import type { NavigationPreset, TreeNavigationOverrides } from '../navigation';
import type { TreeKeyBindings } from '../key-bindings';
import type { PasteResult, ClipboardEntry, ClipboardOperation } from '../clipboard';
import type { Index, SearchOptions } from 'flexsearch';

// ─── Selection ──────────────────────────────────────────────────────────

export interface SelectionModifiers {
  isCtrlPressed: boolean;
  isShiftPressed: boolean;
}

export type RangeSelectionMode = 'visual' | 'logical';

/** Gesture mode for selectNode(): replace = plain click, toggle = Ctrl+click, range = Shift+click. */
export type SelectMode = 'replace' | 'toggle' | 'range';

/** Options shared by every imperative select/check/focus mutator. */
export interface TreeMutationOptions {
  /** Update state without firing the change callbacks (e.g. when restoring
   *  state from URL params or other external sources). Events only — the tree
   *  still re-renders. */
  isSilent?: boolean;
}

// ─── Shared interfaces (also used by renderers) ────────────────────────

export interface NodeCallbacks<T> {
  handleNodeSelectClick: (node: LTreeNode<T>, modifiers?: SelectionModifiers) => void;
  handleNodeContextMenu: (node: LTreeNode<T>, event: MouseEvent) => void;
  handleCheckboxToggle: (node: LTreeNode<T>, options?: { skipFocus?: boolean }) => void;
}

export type ToggleIconMode = 'rotate' | 'swap';
/**
 * Which disclosure glyph the toggle shows. Selecting a set re-points the ONE
 * --wtv-icon-* variable set (glyph + rotation) via a `:host([icon-set=…])` rule —
 * it does NOT switch between parallel CSS class families. Concept names mirror the
 * --base-icon-* contract: 'chevron' → --base-icon-chevron (default, parity with
 * @keenmate/svelte-treeview), 'triangle' → --base-icon-caret-down (the pre-rc09
 * look), 'plus-minus' → --base-icon-expand/-collapse (a swap set), 'arrow' → inline
 * Lucide arrows (no base equivalent yet).
 */
export type IconSet = 'chevron' | 'triangle' | 'plus-minus' | 'arrow';
export type ClickBehavior = 'select' | 'expand' | 'expand-and-focus';
/**
 * Placement of a node tooltip relative to its row (same 12 values as Floating UI /
 * the core createTooltip preset). Default `'top-start'` so the tooltip anchors to a
 * full-width row's start edge rather than centring on it. Parity with svelte-treeview.
 */
export type TooltipPlacement =
  | 'top' | 'top-start' | 'top-end'
  | 'right' | 'right-start' | 'right-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end';
/** Tooltip show / hide delay, in ms. A single number sets both. */
export type TooltipDelay = number | { show?: number; hide?: number };
/**
 * Context passed as the LAST argument to the render callbacks (renderNodeCallback,
 * renderIconCallback) so they can branch on the current device / container space AND
 * the node's live render state. `deviceClass`/`container` come from the responsive
 * signal (@keenmate/web-components-core/environment); the rest mirror the node at
 * render time. Parity with svelte-treeview's NodeRenderContext.
 */
export interface NodeRenderContext {
  /** Device capability class from classifyDevice. */
  deviceClass: 'mobile' | 'tablet' | 'desktop';
  /** The tree's own container border-box, in px. */
  container: { width: number; height: number };
  isExpanded: boolean;
  isChecked: boolean;
  isSelected: boolean;
  isFocused: boolean;
  level: number;
  hasChildren: boolean;
}
export type CheckboxMode = 'independent' | 'cascade';
/**
 * Which paths the selection EMITS in cascade mode (the projection of the canonical
 * checked set that `checkedPaths` + the `checked-change` event expose).
 * ONLY applies when `checkboxMode === 'cascade'`. 'rolled-up' = minimal cover (a
 * fully-checked subtree collapses to its root; a partial branch descends to emit
 * its checked bits); 'leaves' = only checked leaf nodes; 'all' = the canonical set
 * (every fully-checked node). (svelte-treeview rc14)
 */
export type CascadeCheckPolicy = 'rolled-up' | 'leaves' | 'all';

export interface NodeConfig {
  clickBehavior: ClickBehavior;
  iconSet: IconSet;
  leafIconClass: string;
  toggleIconMode: ToggleIconMode;
  selectedNodeClass: string | null | undefined;
  focusedNodeClass: string | null | undefined;
  checkedNodeClass: string | null | undefined;
  dragOverNodeClass: string | null | undefined;
  draggedNodeClass: string | null | undefined;
  dragDropMode: DragDropMode;
  dropZoneMode: 'floating' | 'glow';
  dropZoneLayout: 'around' | 'before' | 'after' | 'wave' | 'wave2';
  dropZoneStart: number | string;
  dropZoneMaxWidth: string;
  isCopyAllowed: boolean;
  iconMember: string | null | undefined;
  // Per-node icon color (iconColorMember / iconColorCallback resolve it; applied to the
  // .wtv__node-icon element). shouldAlignNodeIcons reserves the icon column so labels align.
  iconColorMember: string | null | undefined;
  shouldAlignNodeIcons: boolean;
  isCheckboxesShown: boolean;
  // Hover/focus tooltip per node (the direct analog of web-multiselect's option
  // tooltips). The callback returns plain text OR a built HTMLElement (the wtv analog
  // of svelte-treeview's `tooltip` snippet). No content ⇒ no tooltip.
  isNodeTooltipsShown: boolean;
  getNodeTooltipCallback: ((node: LTreeNode<any>) => string | HTMLElement | null | undefined) | undefined;
  tooltipPlacement: TooltipPlacement;
  tooltipDelay: TooltipDelay;
  tooltipOffset: number;
  shouldTooltipFollowCursor: boolean;
  /** Data-driven per-row class hook. Applied to `.wtv__node`. */
  nodeClass?: ((node: LTreeNode<any>) => string | null | undefined) | undefined;
  /** Data-driven per-row class hook. Applied to `.wtv__node-content`. */
  nodeContentClass?: ((node: LTreeNode<any>) => string | null | undefined) | undefined;
}

// ─── Node reference & event/transform context types ───────────────────────
// Ported from svelte-treeview rc13. Every on* event and every clipboard/drag
// callback receives ONE context object built around the shared NodeRef shape,
// so a consumer never has to re-resolve a node's parent/siblings by hand.

/**
 * A pointer to one node plus the relational context the tree already knows about
 * it: its live `parent` node and `siblings` (the children of that parent, which
 * includes the node itself). Shared shape across the clipboard callbacks (as
 * `NodeTransformContext`'s `source`/`target`) and the on* event contexts.
 *
 * `path` is always present. `node`/`parent`/`siblings` are the tree's OWN live nodes
 * (references, not copies — `node.data` is the consumer's row): read them during the
 * handler, change data via updateNode() / moveNode() / removeNode(), keep the path rather
 * than the node. A node from another tree (a cross-tree drag) is resolved in the tree that
 * owns it. null/[] only when the node isn't reachable (removed by a cut, or its tree
 * unmounted mid-drag).
 */
export interface NodeRef<T> {
  path: string;
  node: LTreeNode<T> | null;
  parent: LTreeNode<T> | null;
  /** Children of `parent` (includes `node` itself); top-level nodes when `parent` is null. */
  siblings: LTreeNode<T>[];
}

/**
 * Context for onNodeClick / onNodeDoubleClick. It IS a NodeRef: the clicked node
 * plus its live parent/siblings.
 */
export type NodeEventContext<T> = NodeRef<T>;

/**
 * Context for onNodeDragStart / onNodeDragOver. A NodeRef (for dragStart the node
 * that started the drag; for dragOver the node currently hovered) plus the raw
 * PointerEvent and `dragged` — the FULL top-level set in flight. A drag is
 * single-origin at the DOM level, so the event fires once; `dragged` is the whole
 * multi-selection (or just the one node for a single drag) so a handler doesn't
 * have to read `controller.selectedPaths` itself.
 */
export interface NodeDragContext<T> extends NodeRef<T> {
  event: PointerEvent;
  /** The full top-level set being dragged (multi-selection; a single-item array otherwise). */
  dragged: NodeRef<T>[];
}

/**
 * Context for beforeDragStartCallback — the set-level PRE-drag interceptor (the
 * write twin of the read-only `dragged` on the on* drag events). Fires ONCE at
 * drag start, before onNodeDragStart + before the cross-tree publish. `lead` is
 * the grabbed node; `dragged` is the COMPLETE FLATTENED set (the grabbed
 * subtree(s) + every descendant), so the callback can filter descendants.
 * Return a `string[]` authoritative manifest (landing order; an omitted
 * descendant of a kept root becomes a HOLE left behind), `false` to cancel the
 * drag, or `void` to keep the default.
 */
export interface DragStartContext<T> {
  lead: NodeRef<T>;
  /** The complete flattened set — grabbed subtree(s) + every descendant. */
  dragged: NodeRef<T>[];
  event: PointerEvent;
}

/**
 * A content-addressed routing destination returned from beforeDropCallback: move
 * `paths` to `targetPath` at `position` (default 'child'). The first path lands
 * at the target and the rest chain 'after'. A path in no group isn't placed.
 */
export interface DropGroup {
  targetPath: string;
  position?: DropPosition;
  paths: string[];
}

/**
 * Context for beforeDropCallback (migrated rc13 from its 5-arg positional form to
 * this object, symmetric with NodeDropContext). `target` is the drop node ref
 * (null = empty/root/tree-zone), `dragged` the FULL top-level set (not just the
 * lead). Return `false` to block, `{ position?, operation? }` to redirect, or a
 * `DropGroup[]` to fan the drop out to several destinations.
 */
export interface BeforeDropContext<T> {
  target: NodeRef<T> | null;
  dragged: NodeRef<T>[];
  position: DropPosition;
  operation: DropOperation;
  event: PointerEvent;
}

/**
 * Context for onNodeDrop, symmetric with NodeTransformContext: `source` is the
 * dragged (lead) node with its parent/siblings, `target` is the drop node (null
 * when dropped into empty space or the tree root), `position`/`operation`
 * describe how it landed, `event` is the original DOM event.
 *
 * `dragged` is the full top-level dragged set (`source` is its lead node); a drop
 * fires once even for a multi-drag, so this is how you see the whole set.
 * `dropped` is the resulting placed nodes AFTER an auto-handled op (move: the
 * moved nodes at their new home; copy: the fresh copies) — null when the library
 * did NOT place them (a cross-tree drop, or shouldAutoHandleMove/Copy=false),
 * because then the consumer owns insertion.
 */
/**
 * What a native drop from OUTSIDE the tree carried (`isExternalDropEnabled`) — files from the
 * desktop, text / a link / HTML from another page or app. Read when the drop happened (the browser
 * only hands the data out during the `drop` event): `types` = the `dataTransfer` types,
 * `files` = the dropped files, `data` = every non-file type's string (`data['text/plain']`,
 * `data['text/uri-list']`, `data['text/html']`, a custom MIME type another page set, …).
 */
export interface ExternalDropData {
  types: string[];
  files: File[];
  data: Record<string, string>;
}

/**
 * ctx of `getIsExternalDropAllowedCallback` — asked while something from outside the tree is dragged
 * over it (and once more at the drop). Only the `types` are known before the drop. `target` = the
 * node under the pointer, null = the tree root; `position` = how it would land.
 */
export interface ExternalDragOverContext<T> {
  target: NodeRef<T> | null;
  position: DropPosition;
  types: string[];
  event: DragEvent;
}

/**
 * ctx of `onExternalDrop` — something from outside the tree (a file, text, a link, another page's
 * data) was dropped on it. The library inserts nothing: turn `external` into rows yourself.
 */
export interface ExternalDropContext<T> {
  target: NodeRef<T> | null;
  position: DropPosition;
  external: ExternalDropData;
  event: DragEvent;
}

export interface NodeDropContext<T> {
  source: NodeRef<T>;
  target: NodeRef<T> | null;
  /** The full top-level dragged set (includes `source`). */
  dragged: NodeRef<T>[];
  /** The placed nodes after an auto-handled move/copy; null when the library didn't place them. */
  dropped: NodeRef<T>[] | null;
  position: DropPosition;
  operation: DropOperation;
  event: PointerEvent;
}

/** ctx of `onCopy` (`node-copy`) — fires after a copy; `nodes` are the live nodes of `paths`. */
export interface NodeCopyContext<T> {
  operation: 'copy';
  paths: string[];
  nodes: LTreeNode<T>[];
}

/** ctx of `onCut` (`node-cut`) — fires after a cut; `nodes` are still live (a cut only dims until the paste). */
export interface NodeCutContext<T> {
  operation: 'cut';
  paths: string[];
  nodes: LTreeNode<T>[];
}

/** ctx of `onDelete` (`node-delete`) — fires after the Delete command; `nodes` are PRE-REMOVAL
 *  snapshots (the tree no longer holds them by the time the event fires). */
export interface NodeDeleteContext<T> {
  paths: string[];
  nodes: LTreeNode<T>[];
}

/** ctx of `onSelectionChange` (`selection-change`) — the new selected set and its live nodes. */
export interface SelectionChangeContext<T> {
  paths: string[];
  nodes: LTreeNode<T>[];
}

/** ctx of `onCheckedChange` (`checked-change`) — the new checked set as emitted (projected
 *  through `cascade-check-policy`) and its live nodes. */
export interface CheckedChangeContext<T> {
  paths: string[];
  nodes: LTreeNode<T>[];
}

/**
 * Engine-internal context of the keydown interceptor (the public ctx is
 * `KeydownContext` — this plus `controller` / `element`). A keydown is tree-level
 * (no single anchor node), so it carries BOTH sets. Return `true` to suppress the
 * default + built-in shortcut handling.
 */
export interface TreeKeydownContext<T> {
  event: KeyboardEvent;
  focusedNode: LTreeNode<T> | null;
  selectedNodes: LTreeNode<T>[];
}

/** What made the tree scroll a node into view on its own — `beforeScrollCallback`'s `source`. */
export type TreeViewScrollSource = 'keyboard' | 'scroll-to-path' | 'paste';

/** The scroll the tree is about to do (`beforeScrollCallback`'s `options`; a returned partial is merged over it). */
export interface TreeViewScrollOptions {
  /** Vertical alignment: `'nearest'` scrolls only as far as needed; `'start'` / `'center'` / `'end'` align. */
  block: ScrollLogicalPosition;
  /** Horizontal alignment (same values). */
  inline: ScrollLogicalPosition;
  /** `'auto'` (instant) or `'smooth'`. */
  behavior: ScrollBehavior;
  /** Also bring the scroll container itself into the viewport when it isn't fully visible. */
  shouldRevealContainer: boolean;
}

/** Engine ctx of `beforeScrollCallback` (TreeViewEngine adds `controller` / `element`). */
export interface BeforeScrollContext<T> {
  node: LTreeNode<T>;
  path: string;
  source: TreeViewScrollSource;
  /** The scroll container core found around the row — `null` = only the page scrolls. */
  container: HTMLElement | null;
  options: TreeViewScrollOptions;
}

/**
 * Context passed to BOTH nodeOutputTransformationCallback and
 * nodeInputTransformationCallback, one per node. Keyed on DIRECTION, not
 * operation: `phase: 'output'` = a node LEAVES the source (egress, target null);
 * `phase: 'input'` = a duplicate LANDS in a destination (ingress). `source` is the
 * origin side — always carries the path; node/parent/siblings are live when
 * reachable (same-tree) and null/[] cross-tree or once a cut source has been removed.
 *
 * Symmetric by design: the same field means the same thing in both phases. Return
 * new data to derive ids/values/names; from nodeInputTransformationCallback
 * return null to skip a node (skipping a root skips its whole subtree). Pure —
 * reads the pristine snapshot, never mutates it.
 */
export interface NodeTransformContext<T> {
  operation: ClipboardOperation;
  /** Direction: 'output' at egress/snapshot time, 'input' at ingress/insert time. */
  phase: 'output' | 'input';
  /** True for a top-level node, false for a descendant riding along inside it. */
  isRoot: boolean;
  /** Index of the root entry within this batch (descendants share their root's index). */
  rootIndex: number;
  /** How the pasted roots land relative to `target.node` — null during the copy
   *  phase. Mirrors the DropPosition vocabulary of onNodeDrop. */
  position: DropPosition | null;
  /** The origin side. `path` is always present; node/parent/siblings are live when
   *  the source is reachable (same-tree) and null/[] cross-tree or after a cut. */
  source: NodeRef<T>;
  /** The destination side, symmetric with `source` — null during the copy phase.
   *  `node` is the node you targeted (null when pasting at the tree root); its
   *  `siblings` are the neighbours. The roots' actual landing neighbours depend on
   *  `position`: for 'before'/'after' they ARE `target.siblings`; for 'child' they
   *  are `target.node`'s children (top-level nodes = `target.siblings` at root). */
  target: NodeRef<T> | null;
}

/**
 * ctx of `beforeCopyCallback` — batch policy, runs before the snapshot is taken.
 * Return a new path list to rewrite the set, false to block, or nothing to proceed.
 */
export interface BeforeCopyContext<T> {
  operation: 'copy';
  /** The paths about to be copied (the selected set, or the explicit paths arg). */
  paths: string[];
  /** The resolved live nodes for those paths (missing paths are dropped). */
  nodes: LTreeNode<T>[];
}

/** ctx of `beforeCutCallback` — same as `BeforeCopyContext`, for a cut. */
export interface BeforeCutContext<T> {
  operation: 'cut';
  /** The paths about to be cut (the selected set, or the explicit paths arg). */
  paths: string[];
  /** The resolved live nodes for those paths (missing paths are dropped). */
  nodes: LTreeNode<T>[];
}

/**
 * Context for beforeDeleteCallback — batch policy before the built-in Delete
 * removes nodes. Return a narrowed path list to delete only those, false to block
 * entirely, or nothing to proceed. Same paths/nodes shape as BeforeCopyContext
 * (delete has no copy/cut operation).
 */
export interface BeforeDeleteContext<T> {
  /** The top-level paths about to be deleted. */
  paths: string[];
  /** The resolved live nodes for those paths. */
  nodes: LTreeNode<T>[];
}

/**
 * Context for beforePasteCallback — batch policy run once before the insert loop.
 * Return { targetPath?, position? } to redirect, false to block, or nothing to
 * proceed.
 */
export interface BeforePasteContext<T> {
  operation: ClipboardOperation;
  /** The destination side (proposed, pre-insert): `path` ('' = root, after the
   *  leaf-aware position redirect) and the node at that path (null at root). The
   *  hook may still redirect via its return value. */
  target: {
    path: string;
    node: LTreeNode<T> | null;
  };
  /** Immutable clipboard snapshots — NOT live tree nodes (sources may be
   *  cross-tree, or removed on a cut). */
  entries: readonly ClipboardEntry<T>[];
}

// ─── Controller props ─────────────────────────────────────────────────────

export interface TreeViewStateOptions<T> {
  /** Loggers to log through (the element's instance loggers); defaults to the TREEVIEW category loggers. */
  log?: import('../logger').TreeLoggers;
  // MAPPINGS — a key left out gets <web-treeview>'s default (`id`, `path`, `displayValue`, …; C-CA-37).
  idMember?: string;
  pathMember?: string;
  parentPathMember?: string | null | undefined;
  levelMember?: string | null | undefined;
  isExpandedMember?: string | null | undefined;
  getIsExpandedCallback?: (node: LTreeNode<T>) => boolean;
  isCheckedMember?: string | null | undefined;
  getIsCheckedCallback?: (node: LTreeNode<T>) => boolean;
  isSelectableMember?: string | null | undefined;
  getIsSelectableCallback?: (node: LTreeNode<T>) => boolean;
  isDraggableMember?: string | null | undefined;
  getIsDraggableCallback?: (node: LTreeNode<T>) => boolean;
  isDropAllowedMember?: string | null | undefined;
  getIsDropAllowedCallback?: (node: LTreeNode<T>) => boolean;
  allowedDropPositionsMember?: string | null | undefined;
  getAllowedDropPositionsCallback?: (node: LTreeNode<T>) => DropPosition[] | null | undefined;
  isCollapsibleMember?: string | null | undefined;
  getIsCollapsibleCallback?: (node: LTreeNode<T>) => boolean;
  hasChildrenMember?: string | null | undefined;
  isSorted?: boolean | null | undefined;

  displayValueMember?: string | null | undefined;
  getDisplayValueCallback?: (node: LTreeNode<T>) => string;
  /** Text shown for a node with no resolvable display value (neither member nor
   *  callback yields one). Default '[N/A]'; '' renders nothing. */
  displayValueFallback?: string | null | undefined;

  searchValueMember?: string | null | undefined;
  getSearchValueCallback?: (node: LTreeNode<T>) => string;

  orderMember?: string | null | undefined;

  treeId?: string | null | undefined;
  treePathSeparator?: string | null | undefined;
  sortCallback?: (items: LTreeNode<T>[]) => LTreeNode<T>[];

  // DATA
  data: T[];
  focusedNode?: LTreeNode<T> | null | undefined;
  selectedPaths?: string[];
  checkedPaths?: string[];

  // BEHAVIOUR
  expandLevel?: number | null | undefined;
  /** When true, expanding a node via the toggle UI auto-collapses its
   *  siblings. Programmatic `expandNodes` / `expandAll` are NOT constrained.
   *  Respects `isCollapsibleMember` / `getIsCollapsibleCallback`.
   *  Mirrors svelte-treeview rc03. */
  shouldExpandAsAccordion?: boolean | null | undefined;
  /** `false` = never auto-sort (input order kept, mutations keep the exact position). Default true. */
  isSortingEnabled?: boolean | null | undefined;
  clickBehavior?: ClickBehavior | null | undefined;
  /** Opt out of the built-in Ctrl/Cmd+C/X/V + Delete + Esc shortcuts. Default true. */
  isKeyboardShortcutsEnabled?: boolean | null | undefined;
  /** Read-only: the cut / paste / delete shortcuts are off (copy stays). Default false. */
  isReadonly?: boolean | null | undefined;
  /** Long-press hold (ms) before a touch-drag engages. Default 300. */
  touchDragDelay?: number | null | undefined;
  /** Built-in "can't move/drop this" feedback (🚫 badge + haptic). Default true. */
  shouldIndicateUndraggable?: boolean | null | undefined;
  /** Make the whole populated tree ONE drop target (drop lands target=null
   *  regardless of per-node getIsDropAllowed). Default false. */
  isTreeDropZoneEnabled?: boolean | null | undefined;
  /** Accept native drops from outside the tree (files, text, links, other pages). Default false. */
  isExternalDropEnabled?: boolean | null | undefined;
  /** Accept / refuse an external drag over a target (`false` = no drop); absent = accept. */
  getIsExternalDropAllowedCallback?: ((ctx: ExternalDragOverContext<T>) => boolean) | null;
  initializeIndexCallback?: (() => Index) | null;
  searchTerm?: string | null | undefined;
  isInternalSearchIndexEnabled?: boolean | null | undefined;
  indexerBatchSize?: number | null | undefined;
  indexerTimeout?: number | null | undefined;
  /** Max matches a search/filter returns (default 1000; FlexSearch's own silent default was 100). */
  maxSearchResultCount?: number | null | undefined;
  /** EXPERIMENTAL — which descendants of a filter match stay visible. */
  filterScope?: import('../ltree/types').FilterScope | null | undefined;
  /** EXPERIMENTAL — the `x` for the depth-limited filterScopes (default 1). */
  filterDescendantDepth?: number | null | undefined;
  /** EXPERIMENTAL — expand the descendants a filterScope adds (default true). */
  shouldExpandFilterDescendants?: boolean | null | undefined;
  /** Search-index fill progress (per idle batch + once on completion). */
  onIndexProgress?: (progress: import('../ltree/types').IndexProgress) => void;
  /** State of the applied filter (on every applied/cleared filter incl. the re-filter on index completion). */
  onSearchStatusChange?: (status: import('../ltree/types').SearchStatus) => void;
  isLoading?: boolean;

  // Progressive rendering
  isProgressiveRenderEnabled?: boolean;
  initialBatchSize?: number;
  maxBatchSize?: number;
  // Row animation (docs/PLAN-row-animation.md; on/off = core `motion`)
  maxAnimatedRowCount?: number;
  onRenderStart?: () => void;
  onRenderProgress?: (stats: RenderStats) => void;
  onRenderComplete?: (stats: RenderStats) => void;

  // Row indent
  flatIndentSize?: string;

  // Virtual scroll
  isVirtualScrollEnabled?: boolean;
  virtualScrollItemHeight?: number;
  virtualScrollOverscan?: number;
  virtualScrollContainerHeight?: string;

  // DRAG AND DROP
  dragDropMode?: DragDropMode;
  dropZoneMode?: 'floating' | 'glow';
  dropZoneLayout?: 'around' | 'before' | 'after' | 'wave' | 'wave2';
  dropZoneStart?: number | string;
  dropZoneMaxWidth?: string;
  isCopyAllowed?: boolean;
  shouldAutoHandleCopy?: boolean;
  shouldAutoHandleMove?: boolean;
  /** When true (default), pasteNodes inserts into the tree. False = forward the
   *  cleaned entries to the consumer via PasteResult.entries without mutating. */
  shouldAutoHandlePaste?: boolean;

  // SELECTION MODEL (rc06+: focusedNode / selectedPaths / checkedPaths)
  rangeSelectionMode?: RangeSelectionMode;
  selectionMode?: 'single' | 'multiple';
  /** Replace individual keyboard-navigation methods (merged over the defaults). */
  navigationOverrides?: TreeNavigationOverrides<T> | null;
  /** What the arrow keys do: 'classic' (default) or 'wai-aria'. */
  navigationPreset?: NavigationPreset;
  /** Key chord → navigation action name (closed set) or null, merged over the preset's map. */
  keyBindings?: TreeKeyBindings | null;
  isCheckboxesShown?: boolean;
  checkboxMode?: CheckboxMode;
  /** Which paths the selection EMITS in cascade mode. Default 'rolled-up'. */
  cascadeCheckPolicy?: CascadeCheckPolicy | null | undefined;
  shouldClickToggleCheckbox?: boolean;
  /** Runs before a checkbox toggle: `false` cancels, a `string[]` overrides the affected paths. */
  beforeCheckboxToggleCallback?: (ctx: {
    node: LTreeNode<T>;
    /** The state the node is about to get. */
    isChecked: boolean;
    /** Every path the toggle will change (the cascade included). */
    affectedPaths: string[];
  }) => boolean | string[] | void;
  /** Fires on changes to the checkbox / data-state checked set (checkedPaths). */
  onCheckedChange?: (ctx: CheckedChangeContext<T>) => void;
  /** Fires on changes to the selected set (Ctrl/Shift+click, arrow keys). */
  onSelectionChange?: (ctx: SelectionChangeContext<T>) => void;

  // EVENTS (on* = fire-and-forget; each takes ONE context object)
  /** Fires on a plain node click. ctx = NodeRef of the clicked node. */
  onNodeClick?: (ctx: NodeEventContext<T>) => void;
  /** Fires on a detected node double-click (manual detection, all click behaviors). */
  onNodeDoubleClick?: (ctx: NodeEventContext<T>) => void;
  /** Gate before a node expands (UI toggle, keyboard, expandNodes — not expandAll / seeding).
   *  `false` keeps it collapsed; a Promise defers the expand (the node shows a loading
   *  state meanwhile; resolving `false` cancels). The public hook is adapted by TreeViewEngine. */
  beforeExpandCallback?: (ctx: NodeEventContext<T>) => unknown;
  /** Fires after a node actually expanded (not for expandAll / seeding). */
  onNodeExpand?: (ctx: NodeEventContext<T>) => void;
  /** Fires after a node actually collapsed (not for collapseAll). */
  onNodeCollapse?: (ctx: NodeEventContext<T>) => void;
  /** Clipboard interceptors — return `false` to block, a `string[]` to override the paths. */
  beforeCopyCallback?: (ctx: BeforeCopyContext<T>) => string[] | false | void;
  beforeCutCallback?: (ctx: BeforeCutContext<T>) => string[] | false | void;
  /** Batch policy — return `false` to block the paste, or `{ targetPath?, position? }` to redirect. */
  beforePasteCallback?: (
    ctx: BeforePasteContext<T>
  ) => { targetPath?: string; position?: DropPosition } | false | void;
  /** Narrow (return path[]) or block (false) the built-in Delete set. */
  beforeDeleteCallback?: (ctx: BeforeDeleteContext<T>) => string[] | false | void;
  /** Post-operation clipboard events (symmetric with the controller's clipboard methods). */
  onCopy?: (ctx: NodeCopyContext<T>) => void;
  onCut?: (ctx: NodeCutContext<T>) => void;
  onPaste?: (result: PasteResult<T>) => void;
  /** Fires after the user Delete command (Delete key / context-menu delete); nodes are pre-removal snapshots. */
  onDelete?: (ctx: NodeDeleteContext<T>) => void;
  /** OUTPUT (egress) transform — per-node clean/redact at snapshot time (copy/cut
   *  and the capture side of a copy-drop), before data hits the shared clipboard. */
  nodeOutputTransformationCallback?: (data: T, ctx: NodeTransformContext<T>) => T;
  /** INPUT (ingress) transform — per-node at insert time (paste + the insert side of
   *  a copy-drop); derive ids/values; return null to skip a node (+ its subtree). */
  nodeInputTransformationCallback?: (data: T, ctx: NodeTransformContext<T>) => T | null;
  onNodeDragStart?: (ctx: NodeDragContext<T>) => void;
  onNodeDragOver?: (ctx: NodeDragContext<T>) => void;
  /** Intercept — modify/block/route a drop. `false` blocks, `{ position?, operation? }`
   *  redirects, a `DropGroup[]` fans the drop out to several destinations, `void`
   *  proceeds. Async-capable. (Migrated rc13 from its 5-arg positional form.) */
  beforeDropCallback?: (
    ctx: BeforeDropContext<T>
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
  onNodeDrop?: (ctx: NodeDropContext<T>) => void;
  /** Something from outside the tree was dropped on it (`isExternalDropEnabled`); the library placed nothing. */
  onExternalDrop?: (ctx: ExternalDropContext<T>) => void;
  /** Source-side blocked-action event — fires when a locked node is long-pressed
   *  (or a drag on a non-draggable node is attempted). ctx = NodeRef of the node. */
  onNodeDragDenied?: (ctx: NodeEventContext<T>) => void;
  /** Target-side blocked-action event — fires when a drop is rejected because the
   *  target refuses it (isDropAllowed false). ctx = NodeRef of the refusing node. */
  onNodeDropDenied?: (ctx: NodeEventContext<T>) => void;
  /** Set-level PRE-drag interceptor: prune/augment/veto the dragged set. Return a
   *  `string[]` manifest (landing order), `false` to cancel, or `void` to keep default. */
  beforeDragStartCallback?: (ctx: DragStartContext<T>) => string[] | false | void;
  /** Interceptor — return true to suppress default + built-in shortcuts. Runs first. */
  onTreeKeydown?: (ctx: TreeKeydownContext<T>) => boolean | void;
  /** Runs before every self-initiated scroll (keyboard, scrollToPath, paste reveal): `false` skips
   *  it, a partial replaces the defaults (the adapted public beforeScrollCallback). */
  beforeScrollCallback?: (ctx: BeforeScrollContext<T>) => false | Partial<TreeViewScrollOptions> | void;
  /** The context-menu entries for `node` (the public getContextMenuItemsCallback, adapted by TreeViewEngine). */
  contextMenuCallback?: (node: LTreeNode<T>) => TreeMenuEntry<T>[];

  // Tells the controller whether a context menu renderer exists
  hasContextMenuRenderer?: boolean;

  // VISUALS
  bodyClass?: string | null | undefined;
  selectedNodeClass?: string | null | undefined;
  focusedNodeClass?: string | null | undefined;
  checkedNodeClass?: string | null | undefined;
  dragOverNodeClass?: string | null | undefined;
  draggedNodeClass?: string | null | undefined;
  /** Enable hover/focus tooltips on node rows (content from getNodeTooltipCallback). */
  isNodeTooltipsShown?: boolean;
  /** Tooltip content for a node — plain text or a built HTMLElement (rich). No content ⇒ no tooltip. */
  getNodeTooltipCallback?: (node: LTreeNode<T>) => string | HTMLElement | null | undefined;
  tooltipPlacement?: TooltipPlacement;
  tooltipDelay?: TooltipDelay;
  tooltipOffset?: number;
  shouldTooltipFollowCursor?: boolean;
  iconSet?: IconSet | null | undefined;
  leafIconClass?: string | null | undefined;
  toggleIconMode?: ToggleIconMode | null | undefined;
  scrollHighlightTimeout?: number | null | undefined;
  scrollHighlightClass?: string | null | undefined;
  contextMenuXOffset?: number | null | undefined;
  contextMenuYOffset?: number | null | undefined;

  // Per-node icons
  iconMember?: string | null | undefined;
  iconCallback?: (node: LTreeNode<T>) => string | null;
  /** Per-node icon COLOR from a data key (applied to the .wtv__node-icon element). */
  iconColorMember?: string | null | undefined;
  /** Per-node icon COLOR from a callback (overrides iconColorMember). */
  iconColorCallback?: (node: LTreeNode<T>) => string | null;
  shouldAlignNodeIcons?: boolean | null | undefined;

  // Data-driven per-row class hooks
  nodeClass?: (node: LTreeNode<T>) => string | null | undefined;
  nodeContentClass?: (node: LTreeNode<T>) => string | null | undefined;
}

// ─── Snapshot ─────────────────────────────────────────────────────────────

export interface TreeViewStateSnapshot<T> {
  flatNodesToRender: LTreeNode<T>[];
  draggedNodePath: string | null;
  /** Every TRAVELING path in the active drag — the complete placement manifest (lead +
   *  multi-drag members + their descendants, minus leave-behind holes) — so the dragged visual
   *  dims the whole set, not just the roots. Empty when no drag is in progress. */
  draggedPaths: string[];
  /** Rows the last expand revealed (capped at maxAnimatedRowCount) — a row
   *  CREATED while its path is in here gets `wtv__node--opening`. Empty when idle. */
  revealedPaths: ReadonlySet<string>;
  isDragInProgress: boolean;
  hoveredNodeForDropPath: string | null;
  activeDropPosition: DropPosition | null;
  currentDropOperation: DropOperation;
  isContextMenuOpen: boolean;
  contextMenuX: number;
  contextMenuY: number;
  contextMenuXOffset: number;
  contextMenuYOffset: number;
  contextMenuNode: LTreeNode<T> | null;
  isDropPlaceholderActive: boolean;
  /** `highlight-on-page-drag`: a node is dragged somewhere over the page and this tree accepts drops. */
  isDropActive: boolean;
  isLoading: boolean;
  /** The tree holds at least one node (an empty `flatNodesToRender` with `hasNodes` = the filter hid everything). */
  hasNodes: boolean;
  isRendering: boolean;
  bodyClass: string | null | undefined;
  flatIndentSize: string;
  focusedNode: LTreeNode<T> | null | undefined;
  selectedPaths: Set<string>;
  /** Every node that shows a tick (never folded by `cascadeCheckPolicy`) — what a renderer draws. */
  allCheckedPaths: Set<string>;
  cutPaths: Set<string>;

  // Virtual scroll
  isVirtualScrollEnabled: boolean;
  virtualScrollItemHeight: number;
  virtualScrollContainerHeight: string;
  virtualTotalHeight: number;
  virtualStartIndex: number;
  virtualOffsetY: number;
}

// ─── Events emitted by TreeViewState ─────────────────────────────────────

export interface TreeViewStateEvents<T> {
  'state-change': TreeViewStateSnapshot<T>;
  /** The expanded set changed through an expand / collapse method — emitted synchronously
   *  (after that call's node-expand / node-collapse); the whole new set. */
  'expanded-change': string[];
  /** The data / structure changed (add / insert / update / move / remove, processChanges,
   *  branch ops, paste, duplicate, sort) — one per change, on the microtask after it. */
  'nodes-change': void;
  'config-change': NodeConfig;
  'data-change': { nodes: LTreeNode<T>[] };
}
