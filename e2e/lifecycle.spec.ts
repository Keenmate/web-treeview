import { test, expect, expectUnchanged, type Page, nodeByPath, nodeContent, logLines, loadFixture, attachFixtureInitScript } from './fixtures';

/**
 * DOM move keeps state (decision D1, e2e-coverage-plan): a re-parent is
 * disconnect → connect, NOT a rebuild (/test/lifecycle.html).
 *
 *   1 A ── 1.1 A1, 1.2 A2
 *   2 B ── 2.1 B1
 */

const PAGE = 'lifecycle';
const LOG = 'lc-log';

async function load(page: Page) {
  await loadFixture(page, PAGE);
  await expect(nodeByPath(page, '2')).toBeVisible();
}

const rows = (page: Page) => page.locator('.wtv__node[data-tree-path]').evaluateAll((els) => els.map((e) => e.getAttribute('data-tree-path')));
const selected = (page: Page) => page.evaluate(() => [...(window as any).fixture.tree.selectedPaths].sort());
const toggleOf = (page: Page, path: string) => nodeByPath(page, path).locator('> .wtv__node-row .wtv__toggle-icon').first();

async function setUpState(page: Page) {
  await toggleOf(page, '1').click();
  await expect(nodeByPath(page, '1.1')).toBeVisible();
  await nodeContent(nodeByPath(page, '1.1')).click();
  await nodeContent(nodeByPath(page, '2')).click({ modifiers: ['Control'] });
  await nodeByPath(page, '1.2').locator('.wtv__checkbox').first().click();
  expect(await selected(page)).toEqual(['1.1', '2']);
}

test('re-parenting keeps expansion, selection, checks and focus', async ({ page }) => {
  await load(page);
  await setUpState(page);
  const rowsBefore = await rows(page);
  const focusedBefore = await page.evaluate(() => (window as any).fixture.tree.focusedNode?.path);

  await page.evaluate(() => (window as any).fixture.moveTo('slot-b'));
  await expect(page.locator('#slot-b web-treeview')).toHaveCount(1);

  expect(await rows(page)).toEqual(rowsBefore);
  expect(await selected(page)).toEqual(['1.1', '2']);
  await expect(nodeContent(nodeByPath(page, '1.1'))).toHaveClass(/wtv__node-content--selected/);
  await expect(nodeByPath(page, '1.2').locator('.wtv__checkbox').first()).toBeChecked();
  expect(await page.evaluate(() => (window as any).fixture.tree.focusedNode?.path)).toBe(focusedBefore);
});

test('after a move, clicks and keys still work and fire exactly once', async ({ page }) => {
  await load(page);
  await setUpState(page);
  await page.evaluate(() => (window as any).fixture.moveTo('slot-b'));
  await page.evaluate(() => { document.querySelector('[data-testid="lc-log"]')!.textContent = ''; });

  await nodeContent(nodeByPath(page, '2')).click();
  await expect.poll(() => logLines(page, LOG)).toContain('node-click:2');
  // no second (duplicate-listener) node-click follows
  const clicks = await expectUnchanged(async () => (await logLines(page, LOG)).filter((l) => l.startsWith('node-click:')));
  expect(clicks).toEqual(['node-click:2']);

  await page.keyboard.press('ArrowUp');
  await expect.poll(() => page.evaluate(() => (window as any).fixture.tree.focusedNode?.path)).toBe('1');
});

test('detached for a while then re-attached: state survives, no rebuild flash', async ({ page }) => {
  await load(page);
  await setUpState(page);
  const rowsBefore = await rows(page);
  await page.evaluate(() => (window as any).fixture.detachFor(100));
  await expect(page.locator('#slot-a web-treeview')).toHaveCount(1);
  expect(await rows(page)).toEqual(rowsBefore);
  expect(await selected(page)).toEqual(['1.1', '2']);
});

test('a config change made while detached is applied on reconnect', async ({ page }) => {
  await load(page);
  await page.evaluate(async () => {
    const t = (window as any).fixture.tree;
    const parent = t.parentElement;
    t.remove();
    t.setAttribute('show-checkboxes', 'false');
    // let the detached element's update cycle pass before it goes back in
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    parent.appendChild(t);
  });
  await expect(page.locator('.wtv__checkbox')).toHaveCount(0);
});

test('remove + re-append (synchronous) keeps expansion, selection, checks, focus and search', async ({ page }) => {
  await load(page);
  await setUpState(page);
  await page.evaluate(() => { (window as any).fixture.tree.searchTerm = 'A'; });
  const rowsBefore = await rows(page);
  const focusedBefore = await page.evaluate(() => (window as any).fixture.tree.focusedNode?.path);

  await page.evaluate(() => {
    const t = (window as any).fixture.tree;
    const parent = t.parentElement;
    t.remove();
    parent.appendChild(t);
  });

  expect(await rows(page)).toEqual(rowsBefore);
  expect(await selected(page)).toEqual(['1.1', '2']);
  expect(await page.evaluate(() => [...(window as any).fixture.tree.checkedPaths])).toEqual(['1.2']);
  expect(await page.evaluate(() => (window as any).fixture.tree.focusedNode?.path)).toBe(focusedBefore);
  expect(await page.evaluate(() => (window as any).fixture.tree.searchTerm)).toBe('A');
});

test('a move keeps the virtual-scroll offset and the rendered window', async ({ page }) => {
  await loadFixture(page, 'virtual-scroll?mode=virtual');
  await expect(nodeByPath(page, '1.1')).toBeAttached();
  const vsBody = page.locator('.wtv__virtual-scroll').first();
  const rowH = await nodeByPath(page, '1').evaluate((el) => el.getBoundingClientRect().height);
  await vsBody.evaluate((el, top) => { el.scrollTop = top; el.dispatchEvent(new Event('scroll')); }, rowH * 2500);
  await expect(nodeByPath(page, '26')).toBeVisible();
  const before = await vsBody.evaluate((el) => el.scrollTop);
  expect(before).toBeGreaterThan(0);

  // Re-parent into a new wrapper (remove + insert elsewhere).
  await page.evaluate(() => {
    const t = (window as any).fixture.tree as HTMLElement;
    const wrap = document.createElement('div');
    document.body.appendChild(wrap);
    wrap.appendChild(t);
  });

  expect(await vsBody.evaluate((el) => el.scrollTop)).toBe(before);
  await expect(nodeByPath(page, '26')).toBeVisible();
  await expect(nodeByPath(page, '1.1')).toHaveCount(0);
});

/** Track the document / window listeners currently attached, per `target:type`. */
async function trackGlobalListeners(page: Page) {
  await attachFixtureInitScript(page, (hooks) => {
    const live = new Map<string, Set<unknown>>();
    hooks.globalListeners = () => {
      const out: Record<string, number> = {};
      for (const [k, set] of live) if (set.size) out[k] = set.size;
      return out;
    };
    for (const [name, target] of [['doc', document], ['win', window]] as const) {
      const add = target.addEventListener;
      const remove = target.removeEventListener;
      target.addEventListener = function (this: EventTarget, type: string, listener: any, opts?: any) {
        const k = `${name}:${type}`;
        if (!live.has(k)) live.set(k, new Set());
        if (!(typeof opts === 'object' && opts?.once)) live.get(k)!.add(listener);
        return add.call(this, type, listener, opts);
      } as typeof target.addEventListener;
      target.removeEventListener = function (this: EventTarget, type: string, listener: any, opts?: any) {
        live.get(`${name}:${type}`)?.delete(listener);
        return remove.call(this, type, listener, opts);
      } as typeof target.removeEventListener;
    }
  });
}

test('no duplicated listeners after N moves; detached = document listeners released', async ({ page }) => {
  await trackGlobalListeners(page);
  await load(page);
  await setUpState(page);
  const listeners = () => page.evaluate(() => (window as any).fixture.globalListeners());
  const baseline = await listeners();

  // Detached: nothing the tree put on document / window outlives it (the pointer drag only
  // listens on window WHILE a drag runs — there is no standing dragend listener any more).
  const detached = await page.evaluate(() => {
    const t = (window as any).fixture.tree;
    const parent = t.parentElement;
    t.remove();
    const snap = (window as any).fixture.globalListeners();
    parent.appendChild(t);
    return snap;
  });
  for (const [key, count] of Object.entries(detached)) expect(count, key).toBeLessThanOrEqual(baseline[key] ?? 0);

  for (let i = 0; i < 6; i++) {
    await page.evaluate((slot) => (window as any).fixture.moveTo(slot), i % 2 ? 'slot-a' : 'slot-b');
  }
  expect(await listeners()).toEqual(baseline);

  // Behaviour after the moves: one click → one event, one key → one step.
  await page.evaluate(() => { document.querySelector('[data-testid="lc-log"]')!.textContent = ''; });
  await nodeContent(nodeByPath(page, '1')).click();
  await expect.poll(() => logLines(page, LOG)).toContain('node-click:1');
  // no second (duplicate-listener) node-click follows
  expect(await expectUnchanged(async () => (await logLines(page, LOG)).filter((l) => l.startsWith('node-click:')))).toEqual(['node-click:1']);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => page.evaluate(() => (window as any).fixture.tree.focusedNode?.path)).toBe('2');
});

test('an open context menu closes on a move and leaves no document listeners behind', async ({ page }) => {
  await trackGlobalListeners(page);
  await load(page);
  await page.evaluate(() => { (window as any).fixture.tree.getContextMenuItemsCallback = () => ['copy', 'delete']; });
  const baseline = await page.evaluate(() => (window as any).fixture.globalListeners());

  await page.evaluate(() => (window as any).fixture.tree.openContextMenu('1', 50, 50));
  await expect(page.locator('.km-menu')).toBeVisible();
  // The menu's dismiss listeners attach on the next frame.
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

  await page.evaluate(() => (window as any).fixture.moveTo('slot-b'));
  await expect(page.locator('.km-menu')).toBeHidden();
  expect(await page.evaluate(() => (window as any).fixture.globalListeners())).toEqual(baseline);
});

test('core ready: `ready` attribute + :state(ready) after the first build, host visible', async ({ page }) => {
  await load(page);
  const tree = page.locator('#tree');
  await expect(tree).toHaveAttribute('ready', '');
  expect(await page.evaluate(() => (window as any).fixture.tree.matches(':state(ready)'))).toBe(true);
  expect(await page.evaluate(() => (window as any).fixture.tree.isReady)).toBe(true);
  expect(await tree.evaluate((el) => getComputedStyle(el).visibility)).toBe('visible');
});

test('a deferred tree stays hidden (no ready) until release()', async ({ page }) => {
  await load(page);
  await page.evaluate(() => {
    const el = document.createElement('web-treeview') as any;
    el.setAttribute('defer', '');
    el.nodes = [{ id: 1, path: '1', name: 'X' }];
    document.body.appendChild(el);
    (window as any).fixture.deferred = el;
  });
  const readDeferred = () => page.evaluate(() => {
    const el = (window as any).fixture.deferred;
    return { ready: el.hasAttribute('ready'), visibility: getComputedStyle(el).visibility, rows: el.shadowRoot.querySelectorAll('.wtv__node').length };
  });
  // it stays unbuilt and hidden for as long as release() isn't called
  const before = await expectUnchanged(readDeferred);
  expect(before).toEqual({ ready: false, visibility: 'hidden', rows: 0 });
  await page.evaluate(async () => {
    const el = (window as any).fixture.deferred;
    el.release();
    await el.whenReady();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
  });
  const after = await readDeferred();
  expect(after.ready).toBe(true);
  expect(after.visibility).toBe('visible');
  expect(after.rows).toBe(1);
});

test('destroy() tears the tree engine down: methods become no-ops, isDestroyed', async ({ page }) => {
  await load(page);
  const out = await page.evaluate(() => {
    const el = (window as any).fixture.tree;
    el.destroy();
    el.expandAll();
    return { isDestroyed: el.isDestroyed, node: el.getNodeByPath('1') };
  });
  expect(out).toEqual({ isDestroyed: true, node: null });
});

test('state properties: assigned before the first build are applied after it; controller mirrors them read-only', async ({ page }) => {
  await load(page);
  const out = await page.evaluate(async () => {
    const el = document.createElement('web-treeview') as any;
    el.setAttribute('show-checkboxes', '');
    el.setAttribute('selection-mode', 'multiple');
    el.nodes = [{ id: 1, path: '1', name: 'A' }, { id: 11, path: '1.1', name: 'A1' }, { id: 2, path: '2', name: 'B' }];
    el.expandedPaths = ['1'];
    el.selectedPaths = new Set(['1.1', '2']);
    el.checkedPaths = ['2'];
    document.body.appendChild(el);
    await el.whenReady();
    const c = el.controller;
    let threw = false;
    try { c.selectedPaths = new Set(); } catch { threw = true; }
    return {
      expanded: el.expandedPaths, selected: [...el.selectedPaths].sort(), checked: [...el.checkedPaths],
      cExpanded: c.expandedPaths, cSelected: [...c.selectedPaths].sort(), cChecked: [...c.checkedPaths],
      focused: el.focusedNode?.path ?? null, cFocused: c.focusedNode?.path ?? null, threw, stillSelected: [...el.selectedPaths].length,
    };
  });
  expect(out.expanded).toEqual(['1']);
  expect(out.selected).toEqual(['1.1', '2']);
  expect(out.checked).toEqual(['2']);
  expect(out.cExpanded).toEqual(['1']);
  expect(out.cSelected).toEqual(['1.1', '2']);
  expect(out.cChecked).toEqual(['2']);
  expect(out.cFocused).toBe(out.focused);
  expect(out.stillSelected).toBe(2);
});

test('el.nodes: the assigned input before the build, the live state after it (mutations included)', async ({ page }) => {
  await load(page);
  const out = await page.evaluate(async () => {
    const el = document.createElement('web-treeview') as any;
    const input = [{ id: 1, path: '1', name: 'A' }, { id: 2, path: '2', name: 'B' }];
    el.nodes = input;
    const beforeBuild = el.nodes === input;
    document.body.appendChild(el);
    await el.whenReady();
    el.addNode('1', { id: 11, name: 'A1' }, '1');
    el.removeNode('2');
    const live = el.nodes.map((n: any) => n.path);
    const sameAsController = JSON.stringify(el.nodes) === JSON.stringify(el.controller.nodes);
    el.nodes = [{ id: 9, path: '9', name: 'Z' }];
    const staged = el.nodes.map((n: any) => n.path);
    await el.whenSettled();
    const replaced = el.nodes.map((n: any) => n.path);
    el.remove();
    return { beforeBuild, live, sameAsController, inputUntouched: input.length, staged, replaced };
  });
  expect(out.beforeBuild).toBe(true);
  expect(out.live).toEqual(['1', '1.1']);
  expect(out.sameAsController).toBe(true);
  expect(out.inputUntouched).toBe(2);
  expect(out.staged).toEqual(['9']);
  expect(out.replaced).toEqual(['9']);
});

test('checkbox-mode defaults to cascade (no attribute / property): checking a branch checks its subtree', async ({ page }) => {
  await load(page);
  const out = await page.evaluate(async () => {
    const el = document.createElement('web-treeview') as any;
    el.setAttribute('show-checkboxes', '');
    el.nodes = [{ id: 1, path: '1', name: 'A' }, { id: 11, path: '1.1', name: 'A1' }, { id: 12, path: '1.2', name: 'A2' }, { id: 2, path: '2', name: 'B' }];
    document.body.appendChild(el);
    await el.whenReady();
    el.checkNode('1');
    const result = { mode: el.checkboxMode, attr: el.getAttribute('checkbox-mode'), all: [...el.allCheckedPaths].sort(), checked: [...el.checkedPaths] };
    el.remove();
    return result;
  });
  expect(out).toEqual({ mode: 'cascade', attr: null, all: ['1', '1.1', '1.2'], checked: ['1'] });
});

test.describe('state inputs: expanded-paths / selected-paths / checked-paths', () => {
  const NODES = [{ id: 1, path: '1', name: 'A' }, { id: 11, path: '1.1', name: 'A1' }, { id: 12, path: '1.2', name: 'A2' }, { id: 2, path: '2', name: 'B' }];

  test('each attribute sets its state (JSON array) — before the build and live', async ({ page }) => {
    const consoleLines: string[] = [];
    page.on('console', (m) => consoleLines.push(m.text()));
    await load(page);
    const out = await page.evaluate(async (nodes) => {
      const el = document.createElement('web-treeview') as any;
      el.setAttribute('show-checkboxes', '');
      el.setAttribute('selection-mode', 'multiple');
      el.setAttribute('expanded-paths', '["1"]');
      el.setAttribute('selected-paths', '["1.1","2"]');
      el.setAttribute('checked-paths', '["1.2"]');
      el.nodes = nodes;
      document.body.appendChild(el);
      await el.whenReady();
      const built = { expanded: el.expandedPaths, selected: [...el.selectedPaths].sort(), checked: el.checkedPaths };
      el.setAttribute('expanded-paths', '[]');
      el.setAttribute('selected-paths', '2');
      el.setAttribute('checked-paths', '["1.1","1.2"]');
      await el.whenSettled();
      const live = { expanded: el.expandedPaths, selected: el.selectedPaths, checked: [...el.checkedPaths].sort() };
      el.removeAttribute('selected-paths');
      await el.whenSettled();
      const removed = el.selectedPaths;
      el.remove();
      return { built, live, removed };
    }, NODES);
    expect(out.built).toEqual({ expanded: ['1'], selected: ['1.1', '2'], checked: ['1.2'] });
    // cascade (the default) rolls the fully-checked 1.1 + 1.2 up to 1
    expect(out.live).toEqual({ expanded: [], selected: ['2'], checked: ['1'] });
    expect(out.removed).toEqual([]);
    // Core's input-table sanity check (dead default, getLiveValue on on:'none', shadowed member) stays quiet.
    expect(consoleLines.filter((l) => l.includes('input table'))).toEqual([]);
  });

  test('an invalid JSON value warns (input-rejected) and keeps the previous set', async ({ page }) => {
    const consoleLines: string[] = [];
    page.on('console', (m) => { if (m.type() === 'warning') consoleLines.push(m.text()); });
    await load(page);
    const out = await page.evaluate(async () => {
      const el = (window as any).fixture.tree;
      el.setAttribute('expanded-paths', '["1"]');
      await el.whenSettled();
      const rejected: any[] = [];
      el.addEventListener('input-rejected', (e: CustomEvent) => rejected.push(e.detail));
      el.setAttribute('expanded-paths', '["2",');
      el.setAttribute('checked-paths', '[1,2]');
      await el.whenSettled();
      return { expanded: el.expandedPaths, checked: el.checkedPaths, rejected: rejected.map((d) => [d.configKey, d.source]) };
    });
    expect(out.expanded).toEqual(['1']);
    expect(out.checked).toEqual([]);
    expect(out.rejected).toEqual([['expandedPaths', 'attribute'], ['checkedPaths', 'attribute']]);
    expect(consoleLines.some((l) => l.includes('expanded-paths'))).toBe(true);
  });

  test('property read-back returns the live state after a user click', async ({ page }) => {
    await load(page);
    await page.evaluate(() => {
      const el = (window as any).fixture.tree;
      el.expandedPaths = new Set(['1']);
      el.selectedPaths = ['2'];
      el.checkedPaths = ['2.1'];
    });
    await expect(nodeByPath(page, '1.1')).toBeVisible();
    await nodeContent(nodeByPath(page, '1.1')).click();
    await nodeByPath(page, '1.2').locator('.wtv__checkbox').first().click();
    await toggleOf(page, '2').click();
    await expect(nodeByPath(page, '2.1')).toBeVisible();
    const out = await page.evaluate(() => {
      const el = (window as any).fixture.tree;
      return { expanded: [...el.expandedPaths].sort(), selected: el.selectedPaths, checked: [...el.checkedPaths].sort() };
    });
    expect(out.expanded).toEqual(['1', '2']);
    expect(out.selected).toEqual(['1.1']);
    // cascade (the default) rolls the only child 2.1 up to 2
    expect(out.checked).toEqual(['1.2', '2']);
  });
});
