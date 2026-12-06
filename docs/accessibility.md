# Accessibility — `@keenmate/web-treeview`

## Keyboard navigation

When the tree body has focus (click any node first), keyboard navigation is active:

| Key | Action |
|-----|--------|
| `ArrowDown` / `ArrowUp` | Focus next / previous visible node at the same level |
| `ArrowRight` | Expand and focus first child — `navigation-preset="wai-aria"`: see below |
| `ArrowLeft` | Focus parent node — `navigation-preset="wai-aria"`: see below |
| `Backspace` | Collapse parent and focus it |
| `Enter` | Toggle expand / collapse on focused node (the node's default action) |
| `Space` | Toggle selection: the focused node's checkbox when checkboxes are shown; otherwise toggle it in the selection (`multiple` mode) / select it (`single` mode) |
| `Home` / `End` | Focus first / last visible node |
| `PageDown` / `PageUp` | Focus the node ~10 visible rows down / up (clamped to the ends) |
| `Shift+ArrowDown` / `Shift+ArrowUp` | Extend the selected range to the next / previous sibling (multi selection mode; no-op in single) |
| `Shift+Home` / `Shift+End` | Extend the selected range to the first / last visible node (multi mode) |
| `Shift+PageDown` / `Shift+PageUp` | Extend the selected range ~10 visible rows down / up (multi mode) |
| `Ctrl+A` (`⌘A` on macOS) | Add every visible node to the selected set |
| `Ctrl/Cmd+C` / `Ctrl/Cmd+X` / `Ctrl/Cmd+V` | Copy / cut / paste |
| `Delete` / `Ctrl+Backspace` (`⌘⌫` on macOS) | Delete selected node(s) |
| `Shift+Delete` | Cut selected node(s) |
| `Escape` | Cancel pending cut, or clear the selection |

### Arrow-key presets (`navigation-preset`)

| Key | `'classic'` (default) | `'wai-aria'` (the WAI-ARIA tree pattern) |
|-----|-----------------------|------------------------------------------|
| `ArrowRight` | Open the node if closed **and** move to its first child | Closed node: open it, focus stays. Open node: move to its first child. Leaf: nothing |
| `ArrowLeft` | Move to the parent (no collapse) | Open node: collapse it, focus stays. Closed node or leaf: move to the parent |
| `*` | — | Expand every sibling of the focused node (focus stays; nothing under `expand-as-accordion`) |

Everything else (Enter, Backspace, Space, Home / End, PageUp / PageDown, the Shift variants) is the
same in both. In a right-to-left tree (`dir="rtl"`) ArrowLeft and ArrowRight swap. The keys call
`focusFirstChild` / `focusParent` (classic) or `expandOrFocusFirstChild` / `collapseOrFocusParent` /
`expandSiblings` (wai-aria) — `navigationOverrides` can replace any of them. Same in svelte-treeview (`navigationPreset`).

### Custom key bindings (`key-bindings`)

`key-bindings` rebinds keys on top of the preset: a key chord, in the same syntax as context-menu
shortcuts (`'Plus'`, `'Shift+End'`, `'Ctrl+ArrowUp'`, `'*'`, `'Right'` = `'ArrowRight'`), maps to the
**name** of a navigation action, or to `null` (the tree ignores that key, so it reaches the page).
Merged per chord, so you list only what changes:

```html
<web-treeview navigation-preset="wai-aria"
  key-bindings='{"Plus": "expandSiblings", "-": "collapseOrFocusParent", "Backspace": null}'></web-treeview>

<script type="module">
  import { WAI_ARIA_KEY_BINDINGS } from '@keenmate/web-treeview';
  tree.keyBindings = { ...WAI_ARIA_KEY_BINDINGS, Plus: 'expandSiblings' };
</script>
```

- **Closed set.** A value must be one of `NAVIGATION_ACTIONS` — `focusNext`, `focusPrevious`,
  `focusNextAtLevel`, `focusPreviousAtLevel`, `focusFirstChild`, `focusParent`, `collapseParent`,
  `expandOrFocusFirstChild`, `collapseOrFocusParent`, `expandSiblings`, `toggleFocusedNodeExpanded`,
  `focusFirst`, `focusLast`, `focusNextPage`, `focusPreviousPage`, `extendSelectionNext`,
  `extendSelectionPrevious`, `extendSelectionToFirst`, `extendSelectionToLast`, `extendSelectionNextPage`,
  `extendSelectionPreviousPage`. Anything else is warned about (UI logger) and ignored — a binding never
  calls code of its own; what an action does is `navigationOverrides`' job.
- **Your own preset.** The built-in maps are exported (frozen): `CLASSIC_KEY_BINDINGS`,
  `WAI_ARIA_KEY_BINDINGS`, `KEY_BINDING_PRESETS`. Spread one and change entries:
  `{ ...WAI_ARIA_KEY_BINDINGS, Plus: 'expandSiblings' }`.
- **Modifiers match exactly** (`'ArrowDown'` doesn't fire on Ctrl+ArrowDown); a single character with
  no modifier also matches with Shift (`'*'`, `'+'`).
- **Written for left-to-right**: in a `dir="rtl"` tree ArrowLeft and ArrowRight swap before the lookup.
- A binding also claims Ctrl+A, Space and Escape when you bind them. The clipboard / Delete shortcuts
  (`enable-keyboard-shortcuts`), Shift+F10 / the ContextMenu key and `beforeKeydownCallback` run before the map —
  use `beforeKeydownCallback` for anything that isn't a navigation action.

Layers: ``navigation-preset`` + `key-bindings` pick the action for a key → `navigationOverrides` decide what
the action does → `beforeKeydownCallback` runs first and can take any key over. Same in svelte-treeview (`keyBindings`).

The clipboard and delete shortcuts (Ctrl/Cmd+C/X/V, Delete or Ctrl/Cmd+Backspace, Shift+Delete, Escape; Cmd = macOS) are built-in and gated by `isKeyboardShortcutsEnabled` (default `true`) — set it `false` to opt out entirely. The `beforeKeydownCallback` interceptor (`ctx = { event, focusedNode, selectedNodes, controller, element }`, `controller` = the public `el.controller` facade) runs **first** on every keydown; returning `false` suppresses both the default navigation and the built-in shortcuts for that key. Individual navigation methods can be replaced via the `navigationOverrides` property (see [usage.md](./usage.md#keyboard-navigation-overrides)). Built-in delete honors `beforeDeleteCallback` and fires the `node-delete` event (+ `onNodeDelete`).

The Shift range runs from an anchor: the clicked node (or the focused node on the first Shift move) stays fixed while repeated Shift moves grow or shrink the range; any plain move (or click) resets it.

Plain `Tab` moves focus *out of* the tree to the next focusable element on the page; the tree itself is a single tab stop with internal arrow-key navigation, per the WAI-ARIA tree pattern.

## Focus model

The tree maintains three independent state sets — see [usage.md](./usage.md) for the full API:

- `focusedNode` — single node. Driven by clicks (per `clickBehavior`) and arrow keys. Renders the `.wtv__node-content--focused` always-on marker class plus the optional `focusedNodeClass` (if configured).
- `selectedPaths` — multi-select set. Driven by Ctrl / Shift + click, Shift + Arrow / Home / End / PageUp / PageDown, and `Ctrl+A`. Renders `.wtv__node-content--selected` plus the optional `selectedNodeClass`.
- `checkedPaths` — checkbox / data-state set. Changed only by checks (checkbox clicks, `checkNode(s)` / `uncheckNode(s)`, assigned `checkedPaths`, the data) — never by row clicks, with or without visible checkboxes.

`isSilent: true` on `selectNode` / `clearSelection` / `uncheckAll` suppresses BOTH the user callback AND the corresponding DOM event — useful when restoring state from a URL parameter so consumers don't see a phantom "user interaction" event on page load.

## ARIA

The tree follows the WAI-ARIA tree pattern with **`aria-activedescendant`**: focus stays on the tree body (one tab stop) and the active row is referenced, never focused — rows are virtual and may not exist in the DOM.

| Element | Role / state |
|---|---|
| Tree body (`.wtv__tree`, `tabindex="0"`) | `role="tree"`, `aria-label` = the `ariaLabels.tree` label (`'Tree'`), `aria-multiselectable="true"` in `selection-mode="multiple"`, `aria-activedescendant` = the focused node's row, `aria-disabled="true"` when `disabled` |
| Row (`.wtv__node`) | `role="treeitem"`, `aria-level` (1 = top level), `aria-posinset` / `aria-setsize` (among the visible siblings — counted over the whole tree, not the rendered virtual window), `aria-expanded` (parents only), `aria-selected`, `aria-checked` (`true` / `false` / `mixed` for a tri-state parent; only on rows with a checkbox) |

Rows are rendered flat (siblings in one container, indented by level), so there are no `role="group"` containers — `aria-level` / `aria-posinset` / `aria-setsize` carry the structure. `aria-activedescendant` and the row ids come from core `/a11y` `createActiveDescendant` (ARIA-only: the tree keeps all its own keys above); the attribute is removed while the focused node's row isn't rendered (scrolled out of a virtual window, inside a collapsed branch). Keyboard moves bring the row into view first (`beforeScrollCallback` applies), so the reference resolves.

Row ids are `{treeId}-{node path}` (characters outside `A-Z a-z 0-9 . -` written as `_<hex>_`): the path is unique per tree, so every rendered row has its own id even when node ids repeat (a pasted copy keeps its source id unless `pasteNodeTransformationCallback` changes it).

## Drag-and-drop accessibility

Pointer drag-and-drop (mouse, pen, touch) is not keyboard-accessible. The component does not currently ship a keyboard-driven move alternative. Consumers who need accessible reordering can wire `tree.moveNode(sourcePath, targetPath, position)` to their own keyboard shortcuts.

## Touch

Long-press (`touch-drag-delay`, 300 ms) initiates a drag from a touch device. Mouse, pen and touch share ONE drag (core `createPointerDrag`; mouse / pen start after a 5 px move): the same ghost, drop visuals and `onNodeDrop` event; once the drag engages the page doesn't scroll, the tree auto-scrolls near its edges, and Escape cancels. Moving > 10 px before the long-press timer fires cancels the drag (allows scrolling).

## Tested patterns

The Playwright e2e suite covers the keyboard navigation paths above. Skipped tests are listed at the bottom of each spec file with a one-line reason. `keyboard-nav.spec.ts` covers every key above, including PageUp/PageDown, the Shift-extend variants and `navigationOverrides`; `aria-tree.spec.ts` covers the roles, row states and `aria-activedescendant` (also in a scrolled virtual tree).
