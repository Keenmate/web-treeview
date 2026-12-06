import { test, expect, type Page, nodeByPath, nodeContent, loadFixture, attachEventRecorder, getRecordedEvents, expectUnchanged } from './fixtures';

/**
 * Event semantics (svelte-treeview parity, docs/parity.md §9). Fixture: test/events.html.
 *  - assigning selectedPaths / checkedPaths / expandedPaths is silent (element, controller, pre-build replay)
 *  - methods / interaction keep firing; expand / collapse methods fire `expanded-change` synchronously
 *  - `nodes-change` = data / structure changes only, one per change
 *  - keyboard: Enter = expand / collapse; Space = checkbox / selection toggle
 *
 * Data: 1 Alpha (1.1, 1.2), 2 Beta (2.1), 3 Gamma.
 */

const PAGE = 'events';
const STATE_EVENTS = ['selection-change', 'checked-change', 'expanded-change', 'focus-change', 'nodes-change'];

async function make(page: Page, opts: Record<string, unknown> = {}) {
  await loadFixture(page, PAGE);
  await page.evaluate((o) => (window as any).fixture.make(o), opts);
}
const track = (page: Page, code: string) =>
  page.evaluate((c) => (window as any).fixture.track(c), code) as Promise<{ sync: string[]; all: string[] }>;
const log = async (page: Page) => (await getRecordedEvents(page)).map((event) => event.name);
const get = (page: Page, name: string) => page.evaluate((n) => [...(window as any).fixture.tree[n]].sort(), name);

test.describe('assigning the state sets is silent', () => {
  test('element: selectedPaths / checkedPaths / expandedPaths assignment fires nothing', async ({ page }) => {
    await make(page, { attrs: { 'selection-mode': 'multiple' } });
    const r = await track(page, `t.expandedPaths = ['1', '2']; t.selectedPaths = ['1.1', '2.1']; t.checkedPaths = ['3'];`);
    expect(r.all).toEqual([]);
    expect(await get(page, 'expandedPaths')).toEqual(['1', '2']);
    expect(await get(page, 'selectedPaths')).toEqual(['1.1', '2.1']);
    expect(await get(page, 'checkedPaths')).toEqual(['3']);
  });

  test('selectedPaths assignment without checkboxes leaves checkedPaths alone (silently)', async ({ page }) => {
    await make(page);
    const r = await track(page, `t.selectedPaths = ['2'];`);
    expect(r.all).toEqual([]);
    expect(await get(page, 'selectedPaths')).toEqual(['2']);
    expect(await get(page, 'checkedPaths')).toEqual([]);
  });

  test('pre-build assignment is replayed after the build without events', async ({ page }) => {
    await make(page, {
      attrs: { 'show-checkboxes': '' },
      state: { expandedPaths: ['1'], selectedPaths: ['1.1'], checkedPaths: ['3'] },
    });
    const events = await log(page);
    expect(events.filter((e) => STATE_EVENTS.includes(e))).toEqual([]);
    expect(await get(page, 'expandedPaths')).toEqual(['1']);
    expect(await get(page, 'selectedPaths')).toEqual(['1.1']);
    expect(await get(page, 'checkedPaths')).toEqual(['3']);
  });

  test('methods keep firing; { isSilent: true } does not', async ({ page }) => {
    await make(page, { attrs: { 'selection-mode': 'multiple', 'show-checkboxes': '' } });
    let r = await track(page, `t.selectNodes(['1']); t.checkNodes(['3']);`);
    expect(r.all).toEqual(expect.arrayContaining(['selection-change', 'checked-change', 'focus-change']));
    r = await track(page, `t.selectNodes(['2'], { isSilent: true }); t.checkNodes(['2'], { isSilent: true }); t.expandNodes('2', { isSilent: true });`);
    expect(r.all).toEqual([]);
  });
});

test.describe('expanded-change from methods is synchronous', () => {
  test('expandNodes / collapseNodes / expandAll fire it right away, after node-expand / node-collapse', async ({ page }) => {
    await make(page);
    // Synchronous when nothing animates. With the row animation on (the default), a collapse
    // lands after its rows animated out — e2e/row-animation.spec.ts covers that order.
    await page.addStyleTag({ content: 'web-treeview { --wtv-row-animation-duration: 0s; }' });
    let r = await track(page, `t.expandNodes('1');`);
    expect(r.sync).toEqual(['node-expand', 'expanded-change']);
    expect(r.all).toEqual(['node-expand', 'expanded-change']); // no echo on the microtask
    r = await track(page, `t.collapseNodes('1');`);
    expect(r.sync).toEqual(['node-collapse', 'expanded-change']);
    r = await track(page, `t.expandAll();`);
    expect(r.sync).toEqual(['expanded-change']);
    r = await track(page, `t.collapseAll();`);
    expect(r.sync).toEqual(['expanded-change']);
  });

  test('the controller fires it too', async ({ page }) => {
    await make(page);
    const r = await track(page, `t.controller.expandNodes('2');`);
    expect(r.sync).toEqual(['node-expand', 'expanded-change']);
  });
});

test.describe('nodes-change = structure only', () => {
  test('expand / select / check / focus fire no nodes-change', async ({ page }) => {
    await make(page, { attrs: { 'selection-mode': 'multiple', 'show-checkboxes': '' } });
    const r = await track(page, `t.expandNodes('1'); t.selectNodes(['1.1']); t.checkNodes(['3']); t.focusNode('2'); t.expandAll();`);
    expect(r.all).not.toContain('nodes-change');
    await nodeContent(nodeByPath(page, '1.2')).click();
    // no nodes-change follows the click (it would land on the microtask after it)
    expect(await expectUnchanged(async () => (await log(page)).includes('nodes-change'))).toBe(false);
  });

  test('each mutation fires exactly one nodes-change', async ({ page }) => {
    await make(page);
    const ops = [
      `t.addNode('3', { id: 31, path: '3.1', name: 'G child' });`,
      `t.updateNode('3', { name: 'Gamma 2' });`,
      `t.moveNode('3', '1', 'before');`,
      `t.removeNode('2');`,
      `t.processChanges([{ type: 'add', parentPath: '1', data: { id: 13, path: '1.3', name: 'x' } }, { type: 'update', path: '1.1', data: { name: 'y' } }]);`,
      `t.addBranch('1', [{ id: 14, path: '1.4', name: 'b' }]);`,
      `t.sortAll();`,
    ];
    for (const op of ops) {
      const r = await track(page, op);
      expect(r.all.filter((e) => e === 'nodes-change'), op).toEqual(['nodes-change']);
      expect(r.sync, op).not.toContain('nodes-change'); // on the microtask after the change
    }
  });

  test('loading nodes fires no nodes-change', async ({ page }) => {
    await make(page);
    const r = await track(page, `t.nodes = window.fixture.baseNodes().slice(0, 3);`);
    expect(r.all).not.toContain('nodes-change');
  });
});

test.describe('click event order', () => {
  test('node-click, then selection-change, then focus-change — all synchronous, no checked-change (= svelte-treeview)', async ({ page }) => {
    // The state is already applied when node-click runs; the change events follow it, like
    // native click → change. focus-change used to arrive on the microtask, after the click.
    await make(page);
    const row = `t.shadowRoot.querySelector('.wtv__node[data-tree-path="1"] > .wtv__node-row .wtv__node-content').click();`;
    await attachEventRecorder(page.locator('#tree'), ['node-click']);
    const r = await track(page, row);
    // Default click-behavior expand-and-focus: the expand follows the click's events.
    // A row click never checks (with or without checkboxes) — no checked-change.
    expect(r.sync).toEqual(['node-click', 'selection-change', 'focus-change', 'node-expand', 'expanded-change']);
    expect(r.all).toEqual(r.sync); // nothing left for the microtask
  });
});

test.describe('checkboxes hidden: selected and checked stay independent (2026-12-06, = svelte-treeview)', () => {
  test('row clicks change selectedPaths only — checkedPaths stays empty, no checked-change', async ({ page }) => {
    await make(page, { attrs: { 'selection-mode': 'multiple', 'click-behavior': 'select' } });
    await nodeContent(nodeByPath(page, '2')).click();
    await nodeContent(nodeByPath(page, '3')).click({ modifiers: ['Control'] });
    await expect.poll(() => get(page, 'selectedPaths')).toEqual(['2', '3']);
    expect(await get(page, 'checkedPaths')).toEqual([]);
    expect(await get(page, 'allCheckedPaths')).toEqual([]);
    const events = await log(page);
    expect(events).toContain('selection-change');
    expect(events).not.toContain('checked-change');
  });

  test('checkNode on a branch cascades + rolls up as with visible checkboxes; a later row click leaves it', async ({ page }) => {
    await make(page, { attrs: { 'click-behavior': 'select' } });
    const r = await track(page, `t.checkNode('1');`);
    expect(r.all).toContain('checked-change');
    expect(await get(page, 'checkedPaths')).toEqual(['1']); // rolled-up (default cascadeCheckPolicy)
    expect(await get(page, 'allCheckedPaths')).toEqual(['1', '1.1', '1.2']);
    const click = await track(page, `t.shadowRoot.querySelector('.wtv__node[data-tree-path="3"] > .wtv__node-row .wtv__node-content').click();`);
    expect(click.all).toContain('selection-change');
    expect(click.all).not.toContain('checked-change');
    expect(await get(page, 'selectedPaths')).toEqual(['3']);
    expect(await get(page, 'checkedPaths')).toEqual(['1']);
  });
});

test.describe('keyboard (WAI-ARIA)', () => {
  const press = async (page: Page, path: string, key: string) => {
    await nodeContent(nodeByPath(page, path)).click();
    await page.evaluate(() => { (window as any).fixture.log = []; });
    await page.keyboard.press(key);
  };

  test('Enter expands / collapses the focused node', async ({ page }) => {
    await make(page, { attrs: { 'click-behavior': 'select' } });
    await press(page, '1', 'Enter');
    await expect.poll(() => get(page, 'expandedPaths')).toEqual(['1']);
    await page.keyboard.press('Enter');
    // The collapse lands after the rows animated out (motion).
    await expect.poll(() => get(page, 'expandedPaths')).toEqual([]);
  });

  test('Space toggles the checkbox when checkboxes are shown (no expand)', async ({ page }) => {
    await make(page, { attrs: { 'click-behavior': 'select', 'show-checkboxes': '' } });
    await press(page, '1', 'Space');
    await expect.poll(() => get(page, 'checkedPaths')).toContain('1');
    expect(await get(page, 'expandedPaths')).toEqual([]);
    expect(await log(page)).toContain('checked-change');
    await page.keyboard.press('Space');
    await expect.poll(() => get(page, 'checkedPaths')).toEqual([]);
  });

  test('Space toggles the focused node in the selection in multiple mode', async ({ page }) => {
    await make(page, { attrs: { 'click-behavior': 'select', 'selection-mode': 'multiple' } });
    await nodeContent(nodeByPath(page, '2')).click();
    await page.keyboard.press('ArrowDown'); // -> 3 (replaces the selection)
    await press(page, '3', 'Space'); // click selected 3; Space toggles it out
    await expect.poll(() => get(page, 'selectedPaths')).toEqual([]);
    expect(await get(page, 'expandedPaths')).toEqual([]);
    await page.keyboard.press('ArrowUp'); // -> 2 (selects 2)
    await page.keyboard.press('Space'); // toggles 2 out
    await expect.poll(() => get(page, 'selectedPaths')).toEqual([]);
    await page.keyboard.press('Space'); // and back in
    await expect.poll(() => get(page, 'selectedPaths')).toEqual(['2']);
  });

  test('Space selects the focused node in single mode (no expand)', async ({ page }) => {
    await make(page, { attrs: { 'click-behavior': 'select' } });
    await nodeContent(nodeByPath(page, '1')).click();
    await page.evaluate(() => (window as any).fixture.tree.clearSelection(['1'])); // keeps the focus
    await page.keyboard.press('Space');
    await expect.poll(() => get(page, 'selectedPaths')).toEqual(['1']);
    expect(await get(page, 'expandedPaths')).toEqual([]);
    await page.keyboard.press('Space'); // single mode: stays selected
    expect(await expectUnchanged(() => get(page, 'selectedPaths'))).toEqual(['1']);
  });
});
