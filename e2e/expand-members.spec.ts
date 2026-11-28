import { test, expect, type Page, nodeByPath, nodeContent, loadFixture, expectUnchanged } from './fixtures';

/**
 * Expansion state from data + the expanded-paths API (/test/expand-members.html).
 *
 *   1 Open A   (open, NOT collapsible) ── 1.1 A1 ── 1.1.1 A1x
 *   2 Closed B ── 2.1 B1
 *   3 Open C   (open) ── 3.1 C1
 */

const PAGE = 'expand-members';

async function load(page: Page, mode: string) {
  await loadFixture(page, `${PAGE}?mode=${mode}`);
  await expect(nodeByPath(page, '3')).toBeVisible();
}

const rows = (page: Page): Promise<string[]> => page.evaluate(() => (window as any).fixture.rowPaths());
const expanded = (page: Page) => page.evaluate(() => [...(window as any).fixture.tree.expandedPaths].sort());
const toggleOf = (page: Page, path: string) =>
  nodeByPath(page, path).locator('> .wtv__node-row .wtv__toggle-icon').first();

test.describe('expandedPaths property', () => {
  test('assigning expandedPaths opens exactly those branches; reading it returns them', async ({ page }) => {
    await load(page, 'api');
    expect(await rows(page)).toEqual(['1', '2', '3']);
    await page.evaluate(() => { (window as any).fixture.tree.expandedPaths = ['1', '1.1']; });
    await expect.poll(() => rows(page)).toEqual(['1', '1.1', '1.1.1', '2', '3']);
    expect(await expanded(page)).toEqual(['1', '1.1']);
  });

  test('round-trip: a saved set restores the same view after collapseAll', async ({ page }) => {
    await load(page, 'api');
    await nodeContent(nodeByPath(page, '2')).click();
    await toggleOf(page, '3').click();
    await expect.poll(() => rows(page)).toEqual(['1', '2', '2.1', '3', '3.1']);
    const saved = await expanded(page);
    expect(saved).toEqual(['2', '3']);

    await page.evaluate(() => (window as any).fixture.tree.collapseAll());
    await expect.poll(() => rows(page)).toEqual(['1', '2', '3']);
    await page.evaluate((s) => { (window as any).fixture.tree.expandedPaths = s; }, saved);
    await expect.poll(() => rows(page)).toEqual(['1', '2', '2.1', '3', '3.1']);
  });

  test('assigning expandedPaths replaces (closes branches not in the list)', async ({ page }) => {
    await load(page, 'api');
    await page.evaluate(() => { (window as any).fixture.tree.expandedPaths = ['2', '3']; });
    await expect.poll(() => rows(page)).toEqual(['1', '2', '2.1', '3', '3.1']);
    await page.evaluate(() => { (window as any).fixture.tree.expandedPaths = ['1']; });
    await expect.poll(() => rows(page)).toEqual(['1', '1.1', '2', '3']);
  });
});

test('is-expanded-member seeds expansion from data (overrides expand-level=0)', async ({ page }) => {
  await load(page, 'member');
  await expect.poll(() => rows(page)).toEqual(['1', '1.1', '2', '3', '3.1']);
  await expect(toggleOf(page, '1')).toHaveClass(/expanded/);
  await expect(toggleOf(page, '2')).not.toHaveClass(/expanded/);
});

test('getIsExpandedCallback seeds expansion per node (callback reads node.data)', async ({ page }) => {
  await load(page, 'callback');
  await expect.poll(() => rows(page)).toEqual(['1', '1.1', '2', '3', '3.1']);
});

test.describe('is-collapsible-member', () => {
  test('a non-collapsible node ignores its toggle (stays open)', async ({ page }) => {
    await load(page, 'collapsible');
    await expect(nodeByPath(page, '1.1')).toBeVisible();
    await toggleOf(page, '1').click();
    // the click collapses nothing: the expanded set and the rows stay as they were
    const state = async () => ({ expanded: await expanded(page), rows: await rows(page) });
    expect((await expectUnchanged(state)).expanded).toContain('1');
    await expect(nodeByPath(page, '1.1')).toBeVisible();
  });

  test('a collapsible sibling still toggles', async ({ page }) => {
    await load(page, 'collapsible');
    await expect(nodeByPath(page, '3.1')).toBeVisible();
    await toggleOf(page, '3').click();
    await expect(nodeByPath(page, '3.1')).toHaveCount(0);
  });
});

test.describe('expanded-change', () => {
  async function listen(page: Page) {
    await page.evaluate(() => {
      const w = window as any;
      w.fixture.exp = [];
      w.fixture.tree.addEventListener('expanded-change', (e: CustomEvent) => w.fixture.exp.push([...e.detail.paths].sort().join(',')));
    });
  }
  const events = (page: Page) => page.evaluate(() => (window as any).fixture.exp as string[]);

  test('a toggle fires one expanded-change with the whole new set', async ({ page }) => {
    await load(page, 'api');
    await listen(page);
    await toggleOf(page, '2').click();
    await expect.poll(() => events(page)).toEqual(['2']);
    await toggleOf(page, '2').click();
    await expect.poll(() => events(page)).toEqual(['2', '']);
  });

  test('expandAll fires it; { isSilent: true } and assigning expandedPaths do not; the twin gets the detail', async ({ page }) => {
    await load(page, 'api');
    await listen(page);
    await page.evaluate(() => {
      const w = window as any;
      w.fixture.twin = [];
      w.fixture.tree.onExpandedChange = (d: any) => w.fixture.twin.push(d.paths.length);
    });
    await page.evaluate(() => (window as any).fixture.tree.expandAll());
    await expect.poll(() => events(page)).toEqual(['1,1.1,1.1.1,2,2.1,3,3.1']);
    await page.evaluate(() => (window as any).fixture.tree.collapseAll(null, { isSilent: true }));
    expect(await expectUnchanged(() => events(page))).toEqual(['1,1.1,1.1.1,2,2.1,3,3.1']); // the silent collapse adds none
    await page.evaluate(() => { (window as any).fixture.tree.expandedPaths = ['3']; }); // silent
    await page.evaluate(() => (window as any).fixture.tree.expandNodes('1'));
    await expect.poll(() => events(page)).toEqual(['1,1.1,1.1.1,2,2.1,3,3.1', '1,3']);
    expect(await page.evaluate(() => (window as any).fixture.twin)).toEqual([7, 2]);
  });

  test('toggleNodeExpanded(path, { isSilent }) changes the state without events; isExclusive collapses the rest', async ({ page }) => {
    await load(page, 'api');
    await listen(page);
    await page.evaluate(() => (window as any).fixture.tree.toggleNodeExpanded('2', { isSilent: true }));
    await expect.poll(() => page.evaluate(() => (window as any).fixture.tree.expandedPaths)).toEqual(['2']);
    expect(await expectUnchanged(() => events(page))).toEqual([]); // silent: no expanded-change
    await page.evaluate(() => (window as any).fixture.tree.toggleNodeExpanded('3', { isExclusive: true }));
    await expect.poll(() => events(page)).toEqual(['3']);
  });

  test('isSilent = no events only: expandNodes / collapseNodes / expandAll / collapseAll still re-render', async ({ page }) => {
    await load(page, 'api');
    await listen(page);
    await page.evaluate(() => {
      const w = window as any;
      w.fixture.nodeEvents = 0;
      w.fixture.tree.addEventListener('node-expand', () => w.fixture.nodeEvents++);
      w.fixture.tree.addEventListener('node-collapse', () => w.fixture.nodeEvents++);
    });
    await page.evaluate(() => (window as any).fixture.tree.expandNodes('2', { isSilent: true }));
    await expect.poll(() => rows(page)).toEqual(['1', '2', '2.1', '3']);
    await page.evaluate(() => (window as any).fixture.tree.collapseNodes('2', { isSilent: true }));
    await expect.poll(() => rows(page)).toEqual(['1', '2', '3']);
    await page.evaluate(() => (window as any).fixture.tree.expandAll(null, { isSilent: true }));
    await expect.poll(() => rows(page)).toEqual(['1', '1.1', '1.1.1', '2', '2.1', '3', '3.1']);
    await page.evaluate(() => (window as any).fixture.tree.collapseAll(null, { isSilent: true }));
    await expect.poll(() => rows(page)).toEqual(['1', '2', '3']);
    expect(await expectUnchanged(() => events(page))).toEqual([]); // silent: no expanded-change
    expect(await page.evaluate(() => (window as any).fixture.nodeEvents)).toBe(0);
  });
});
