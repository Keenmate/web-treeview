import { readFileSync } from 'node:fs';
import { test, expect, type Page, nodeByPath, nodeContent, loadFixture } from './fixtures';

/**
 * Core input-model reactivity on <web-treeview> (/test/attr-reactivity.html).
 *
 *   1 A ── 1.1 A1, 1.2 A2
 *   2 B
 *
 * Markup: expand-level=2, show-checkboxes=true, selected-node-class=picked,
 * checkbox-mode=cascade.
 */

const PAGE = 'attr-reactivity';

async function load(page: Page) {
  await loadFixture(page, PAGE);
  await expect(nodeByPath(page, '2')).toBeVisible();
}

const boxes = (page: Page) => page.locator('.wtv__checkbox');

test.describe('removing an attribute resets the input to its default', () => {
  test('show-checkboxes removed → checkboxes disappear', async ({ page }) => {
    await load(page);
    await expect(boxes(page)).toHaveCount(4);
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('show-checkboxes'));
    await expect(boxes(page)).toHaveCount(0);
  });

  test('selected-node-class removed → the default selected marker returns', async ({ page }) => {
    await load(page);
    await nodeContent(nodeByPath(page, '2')).click();
    await expect(nodeContent(nodeByPath(page, '2'))).toHaveClass(/\bpicked\b/);
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('selected-node-class'));
    await expect(nodeContent(nodeByPath(page, '2'))).not.toHaveClass(/\bpicked\b/);
    await expect(nodeContent(nodeByPath(page, '2'))).toHaveClass(/wtv__node-content--selected/);
  });

  test('expand-level removed → back to the default (roots only)', async ({ page }) => {
    await load(page);
    await expect(nodeByPath(page, '1.1')).toBeVisible();
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('expand-level'));
    await expect(nodeByPath(page, '1.1')).toHaveCount(0);
  });
  test('loading removed → the loading overlay hides', async ({ page }) => {
    await load(page);
    const overlay = page.locator('.wtv__loading-overlay');
    await page.evaluate(() => (window as any).fixture.tree.setAttribute('loading', 'true'));
    await expect(overlay).toBeVisible();
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('loading'));
    await expect(overlay).toBeHidden();
  });

  test('virtual-scroll removed → back to the plain (non-virtual) body', async ({ page }) => {
    await load(page);
    const body = page.locator('.wtv__tree').first();
    await page.evaluate(() => (window as any).fixture.tree.setAttribute('enable-virtual-scroll', 'true'));
    await expect(body).toHaveClass(/wtv__virtual-scroll/);
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('enable-virtual-scroll'));
    await expect(body).not.toHaveClass(/wtv__virtual-scroll/);
  });

  test('virtual-scroll-overscan / context-menu-x-offset removed → their defaults (5 / 8)', async ({ page }) => {
    await load(page);
    const read = () => page.evaluate(() => {
      const t = (window as any).fixture.tree;
      return [t.virtualScrollOverscan, t.contextMenuXOffset];
    });
    await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.setAttribute('virtual-scroll-overscan', '12');
      t.setAttribute('context-menu-x-offset', '30');
    });
    await expect.poll(read).toEqual([12, 30]);
    await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.removeAttribute('virtual-scroll-overscan');
      t.removeAttribute('context-menu-x-offset');
    });
    await expect.poll(read).toEqual([5, 8]);
  });

  test('context-menu-x-offset removed → the menu opens at the default offset again', async ({ page }) => {
    await load(page);
    await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.getContextMenuItemsCallback = () => [{ id: 'x', text: 'X' }];
      t.setAttribute('context-menu-x-offset', '60');
    });
    const menuLeft = async () => {
      await page.evaluate(() => (window as any).fixture.tree.openContextMenu('2', 100, 100));
      const left = await page.locator('.km-menu').first().evaluate((m) => m.getBoundingClientRect().left);
      await page.evaluate(() => (window as any).fixture.tree.closeContextMenu());
      return left;
    };
    expect(Math.round(await menuLeft())).toBe(160);
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('context-menu-x-offset'));
    await expect.poll(async () => Math.round(await menuLeft())).toBe(108);
  });
});

test('setProperties applies a batch at once (settled on return)', async ({ page }) => {
  await load(page);
  const props = await page.evaluate(() => {
    const t = (window as any).fixture.tree;
    t.setProperties({ 'checkbox-mode': 'independent', 'selected-node-class': 'chosen' });
    return { mode: t.checkboxMode, cls: t.selectedNodeClass };
  });
  expect(props).toEqual({ mode: 'independent', cls: 'chosen' });
  // independent now: checking the parent leaves the children alone
  await nodeByPath(page, '1').locator('.wtv__checkbox').first().click();
  await expect(nodeByPath(page, '1.1').locator('.wtv__checkbox').first()).not.toBeChecked();
});

test('setProperties({ nodes }) goes through the inputs: a later write keeps the new nodes (the old public update() lost them)', async ({ page }) => {
  await load(page);
  expect(await page.evaluate(() => typeof (window as any).fixture.tree.setProperties)).toBe('function');
  await page.evaluate(() => {
    const t = (window as any).fixture.tree;
    t.setProperties({ nodes: [{ id: 9, path: '9', name: 'Nine' }] });
  });
  await expect(nodeByPath(page, '9')).toBeVisible();
  await page.evaluate(() => { (window as any).fixture.tree.searchTerm = ''; });
  await page.evaluate(() => (window as any).fixture.tree.whenSettled());
  await expect(nodeByPath(page, '9')).toBeVisible();
  await expect(nodeByPath(page, '1')).toHaveCount(0);
});

test('core hooks stay protected in the published manifest (C-CA-14: the public batch write is setProperties())', () => {
  const manifest = JSON.parse(readFileSync(new URL('../custom-elements.json', import.meta.url), 'utf8'));
  const element = manifest.modules
    .flatMap((m: { declarations?: { name: string; members?: { name: string; privacy?: string }[] }[] }) => m.declarations ?? [])
    .find((d: { name: string }) => d.name === 'WebTreeViewElement');
  // The manifest keeps only the public API (core blissAnalyzerConfig publicApiPlugin): protected hooks are absent.
  const member = (name: string) => element.members.find((m: { name: string }) => m.name === name);
  expect(['update', 'reinit', 'connect', 'disconnect', 'destroyCallback', 'createController']
    .filter((n) => member(n) && member(n).privacy !== 'protected')).toEqual([]);
  expect(member('setProperties')?.privacy ?? 'public').toBe('public');
  expect(member('setProperties')).toBeDefined();
});

test.describe('enum inputs', () => {
  test('unset enum getters read the engine default (not null)', async ({ page }) => {
    await load(page);
    const values = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      return ['clickBehavior', 'tooltipPlacement', 'iconSet', 'toggleIconMode', 'dragDropMode', 'dropZoneMode', 'dropZoneLayout',
        'rangeSelectionMode', 'selectionMode', 'cascadeCheckPolicy'].map((k) => t[k]);
    });
    expect(values).toEqual(['expand-and-focus', 'top-start', 'chevron', 'rotate', 'none', 'glow', 'around', 'visual', 'single', 'rolled-up']);
    // set in the markup
    expect(await page.evaluate(() => (window as any).fixture.tree.checkboxMode)).toBe('cascade');
    // a default is not reflected
    expect(await page.evaluate(() => (window as any).fixture.tree.hasAttribute('icon-set'))).toBe(false);
  });

  test('drag-drop-mode takes only none | self | cross | both: "sideways" warns, fires input-rejected and keeps the value', async ({ page }) => {
    await load(page);
    const result = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      const seen: string[] = [];
      t.addEventListener('input-rejected', (e: CustomEvent) => seen.push(e.detail.configKey));
      t.setAttribute('drag-drop-mode', 'both');
      t.setAttribute('drag-drop-mode', 'sideways');
      return { seen, value: t.dragDropMode };
    });
    expect(result).toEqual({ seen: ['dragDropMode'], value: 'both' });
  });
});

test.describe('treeview converters (toTooltipDelay, toDropZoneStart)', () => {
  test('tooltip-delay: a non-negative integer attribute or a { show, hide } property; anything else is refused', async ({ page }) => {
    await load(page);
    const result = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      const seen: string[] = [];
      t.addEventListener('input-rejected', (e: CustomEvent) => seen.push(e.detail.configKey));
      t.setAttribute('tooltip-delay', '250');
      const fromAttr = t.tooltipDelay;
      t.setAttribute('tooltip-delay', '-5');
      const afterBadAttr = t.tooltipDelay;
      t.tooltipDelay = { show: 0, hide: 300 };
      const fromProp = t.tooltipDelay;
      t.tooltipDelay = { show: 'soon' };
      t.tooltipDelay = { wait: 10 };
      return { seen, fromAttr, afterBadAttr, fromProp, kept: t.tooltipDelay };
    });
    expect(result).toEqual({
      seen: ['tooltipDelay', 'tooltipDelay', 'tooltipDelay'],
      fromAttr: 250, afterBadAttr: 250, fromProp: { show: 0, hide: 300 }, kept: { show: 0, hide: 300 },
    });
  });

  test('drop-zone-start: a bare number is a percentage (number), any other string stays as-is', async ({ page }) => {
    await load(page);
    const values = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.setAttribute('drop-zone-start', '40');
      const a = t.dropZoneStart;
      t.setAttribute('drop-zone-start', '50px');
      const b = t.dropZoneStart;
      t.dropZoneStart = 25;
      return [a, b, t.dropZoneStart];
    });
    expect(values).toEqual([40, '50px', 25]);
  });
});

test.describe('el.prop = x; el.method() sees x (no await in between)', () => {
  test('data assignment then getNodeByPath', async ({ page }) => {
    await load(page);
    const name = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.nodes = (window as any).fixture.moreData;
      return t.getNodeByPath('3.1')?.data?.name ?? null;
    });
    expect(name).toBe('C1');
  });

  test('checkboxMode assignment then checkNode', async ({ page }) => {
    await load(page);
    const checked = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.checkboxMode = 'independent';
      t.checkNode('1');
      // canonical state: in cascade mode 1.1 would be checked too
      return { parent: t.isNodeChecked('1'), child: t.isNodeChecked('1.1') };
    });
    expect(checked).toEqual({ parent: true, child: false });
  });

  test('via el.controller (which flushes) the same sequence works', async ({ page }) => {
    await load(page);
    const name = await page.evaluate(() => {
      const t = (window as any).fixture.tree;
      t.nodes = (window as any).fixture.moreData;
      return t.controller.getNodeByPath('3.1')?.data?.name ?? null;
    });
    expect(name).toBe('C1');
  });
});

test('an unrelated attribute change does not re-insert the data (NOTES #18)', async ({ page }) => {
  await load(page);
  const same = await page.evaluate(async () => {
    const t = (window as any).fixture.tree;
    const before = t.insertResult;
    t.setAttribute('selected-node-class', 'chosen');
    await t.whenSettled();
    return t.insertResult === before;
  });
  expect(same).toBe(true);
});
