import { test, expect, expectUnchanged, type Page, nodeByPath, nodeContent, loadFixture } from './fixtures';

/**
 * Logging is silent by default; the core /logging controls turn it on; debug
 * panel + tree-id smoke (/test/logging.html).
 *
 *   1 A ── 1.1 A1
 *   2 B
 */

const PAGE = 'logging';

/** Console messages the component produced (Vite's own chatter filtered out). */
function collectConsole(page: Page): string[] {
  const out: string[] = [];
  page.on('console', (m) => {
    const t = m.text();
    if (t.startsWith('[vite]')) return;
    if (m.type() === 'log' || m.type() === 'debug' || m.type() === 'info') out.push(t);
  });
  return out;
}

async function load(page: Page, query = '') {
  await loadFixture(page, PAGE + query);
  await expect(nodeByPath(page, '2')).toBeVisible();
}

/** Typical session: click, toggle, drag a row onto another. */
async function exercise(page: Page) {
  await nodeContent(nodeByPath(page, '1.1')).click();
  await nodeByPath(page, '1').locator('> .wtv__node-row .wtv__toggle-icon').first().click();
  await nodeByPath(page, '1').locator('> .wtv__node-row .wtv__toggle-icon').first().click();
  const box = (await nodeContent(nodeByPath(page, '2')).boundingBox())!;
  await nodeContent(nodeByPath(page, '1.1')).dragTo(nodeContent(nodeByPath(page, '2')), {
    targetPosition: { x: box.width * 0.8, y: box.height / 2 }
  });
}

test('silent by default: building, clicking, expanding and dragging log nothing', async ({ page }) => {
  const logs = collectConsole(page);
  await load(page);
  await exercise(page);
  // nothing logged, not even late (after the drop settles)
  expect(await expectUnchanged(() => [...logs])).toEqual([]);
});

test('TREEVIEW:UI is silent until logging.enableLogging() turns the categories on', async ({ page }) => {
  const logs = collectConsole(page);
  await load(page);
  await nodeByPath(page, '1').locator('> .wtv__node-row .wtv__toggle-icon').first().click();
  expect(await expectUnchanged(() => logs.some((l) => l.includes('TREEVIEW:UI')))).toBe(false);
  await page.evaluate(() => (window as any).components['web-treeview'].logging.enableLogging());
  logs.length = 0;
  // toggling a branch logs on TREEVIEW:UI (silent before enableLogging)
  await nodeByPath(page, '1').locator('> .wtv__node-row .wtv__toggle-icon').first().click();
  await expect.poll(() => logs.some((l) => l.includes('TREEVIEW:UI'))).toBe(true);
  await page.evaluate(() => (window as any).components['web-treeview'].logging.disableLogging());
});

test('el.enableLogging() turns on the engine lines of that one tree, labelled with its #id', async ({ page }) => {
  const logs = collectConsole(page);
  await load(page);
  await page.evaluate(() => (window as any).fixture.tree.enableLogging());
  // toggling a branch logs on the engine's TREEVIEW:UI; the drag on TREEVIEW:DRAG
  await exercise(page);
  await expect.poll(() => logs.some((l) => l.includes('TREEVIEW:UI') && l.includes('#tree') && l.includes('Node collapsed'))).toBe(true);
  await expect.poll(() => logs.some((l) => l.includes('TREEVIEW:DRAG') && l.includes('#tree'))).toBe(true);
  await page.evaluate(() => (window as any).fixture.tree.disableLogging());
  logs.length = 0;
  await nodeContent(nodeByPath(page, '2')).click();   // "Node clicked" — silent now
  expect(await expectUnchanged(() => [...logs])).toEqual([]);
});

test.describe('debug smoke', () => {
  // The in-tree debug aids were removed (BREAKING, v2): no debug panel, no
  // pinned debug context menu. Diagnostics go through the logger instead.
  test('removed debug inputs are inert (no panel, no property)', async ({ page }) => {
    await load(page, '?should-display-debug-information=true');
    await expect(nodeByPath(page, '1.1')).toBeVisible();
    await expect(page.locator('.wtv__debug-info')).toHaveCount(0);
    const props = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      const ctor = customElements.get('web-treeview') as any;
      return {
        observed: ctor.observedAttributes.includes('should-display-debug-information'),
        info: 'shouldDisplayDebugInformation' in t,
        menu: 'shouldDisplayContextMenuInDebugMode' in t
      };
    });
    expect(props).toEqual({ observed: false, info: false, menu: false });
  });

  test('tree-id: rows carry it in their element id; nodes report it', async ({ page }) => {
    await load(page);
    await expect(nodeByPath(page, '1.1')).toHaveAttribute('id', 'docs-tree-1.1'); // {treeId}-{path}
    expect(await page.evaluate(() => (window as any).fixture.tree.getNodeByPath('1.1')?.treeId)).toBe('docs-tree');
  });
});
