import { test, expect, Page, loadFixture } from './fixtures';

/**
 * E2E coverage for the array + exclusive variants of expandNodes / collapseNodes /
 * expandAll / collapseAll on the web-component build. Targets /test/expand-collapse.html.
 *
 * Tree layout (paths):
 *   1                       2                   3
 *   ├── 1.1                 ├── 2.1             ├── 3.1
 *   │   ├── 1.1.1           │   └── 2.1.1       │   └── 3.1.1
 *   │   └── 1.1.2           └── 2.2             └── 3.2
 *   ├── 1.2
 *   │   ├── 1.2.1
 *   │   └── 1.2.2
 *   └── 1.3
 *       └── 1.3.1
 *
 * Initial expandLevel=0, so only the three roots (1, 2, 3) are visible.
 *
 * Visibility is asserted by reading data-tree-path attributes from the DOM
 * (Playwright pierces the open shadow root transparently).
 */

const PAGE = 'expand-collapse';
const ALL_PATHS = [
  '1',
  '1.1',
  '1.1.1',
  '1.1.2',
  '1.2',
  '1.2.1',
  '1.2.2',
  '1.3',
  '1.3.1',
  '2',
  '2.1',
  '2.1.1',
  '2.2',
  '3',
  '3.1',
  '3.1.1',
  '3.2'
];

async function goto(page: Page) {
  await loadFixture(page, PAGE);
  await expect(page.locator('.wtv__node').first()).toBeVisible();
}

async function visiblePaths(page: Page): Promise<string[]> {
  const paths = await page
    .locator('[data-tree-path]')
    .evaluateAll((els) =>
      els
        .map((e) => e.getAttribute('data-tree-path'))
        .filter((p): p is string => p !== null && p !== '')
    );
  return paths.sort();
}

function sorted(paths: string[]): string[] {
  return [...paths].sort();
}

async function resetCollapsed(page: Page) {
  await page.getByTestId('collapse-all').click();
  await expect.poll(() => visiblePaths(page)).toEqual(sorted(['1', '2', '3']));
}

async function resetExpanded(page: Page) {
  await page.getByTestId('expand-all').click();
  await expect.poll(() => visiblePaths(page)).toEqual(sorted(ALL_PATHS));
}

test('initial state: only roots visible (expandLevel=0)', async ({ page }) => {
  await goto(page);
  await expect.poll(() => visiblePaths(page)).toEqual(sorted(['1', '2', '3']));
});

// ── expandNodes ─────────────────────────────────────────────────────────────

test.describe('expandNodes', () => {
  test('single string: opens spine, leaves other roots collapsed', async ({ page }) => {
    await goto(page);
    await resetCollapsed(page);

    await page.getByTestId('expand-nodes-single').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted(['1', '1.1', '1.1.1', '1.1.2', '1.2', '1.3', '2', '3'])
    );
  });

  test('array: opens spines for every path independently', async ({ page }) => {
    await goto(page);
    await resetCollapsed(page);

    await page.getByTestId('expand-nodes-array').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted(['1', '1.1', '1.1.1', '1.1.2', '1.2', '1.3', '2', '2.1', '2.1.1', '2.2', '3'])
    );
  });

  test('exclusive: collapses off-spine branches that were previously open', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('expand-nodes-exclusive').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted(['1', '1.1', '1.1.1', '1.1.2', '1.2', '1.3', '2', '3'])
    );
  });

  test('array + exclusive: union of spines; everything else collapses', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('expand-nodes-array-exclusive').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted([
        '1',
        '1.1',
        '1.1.1',
        '1.1.2',
        '1.2',
        '1.3',
        '2',
        '3',
        '3.1',
        '3.1.1',
        '3.2'
      ])
    );
  });
});

// ── collapseNodes ───────────────────────────────────────────────────────────

test.describe('collapseNodes', () => {
  test('single string: closes just the target node, leaves rest intact', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('collapse-nodes-single').click();

    const expected = ALL_PATHS.filter((p) => p !== '1.1.1' && p !== '1.1.2');
    await expect.poll(() => visiblePaths(page)).toEqual(sorted(expected));
  });

  test('array: closes every target node independently', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('collapse-nodes-array').click();

    const expected = ALL_PATHS.filter(
      (p) => p !== '1.1.1' && p !== '1.1.2' && p !== '2.1.1'
    );
    await expect.poll(() => visiblePaths(page)).toEqual(sorted(expected));
  });
});

// ── expandAll ───────────────────────────────────────────────────────────────

test.describe('expandAll', () => {
  test('no args: expands the entire tree', async ({ page }) => {
    await goto(page);
    await resetCollapsed(page);

    await page.getByTestId('expand-all').click();

    await expect.poll(() => visiblePaths(page)).toEqual(sorted(ALL_PATHS));
  });

  test('single subtree: expands only that subtree', async ({ page }) => {
    await goto(page);
    await resetCollapsed(page);

    await page.getByTestId('expand-all-subtree').click();

    await expect.poll(() => visiblePaths(page)).toEqual(sorted(['1', '2', '2.1', '2.1.1', '2.2', '3']));
  });

  test('array: expands multiple subtrees, leaves siblings collapsed', async ({ page }) => {
    await goto(page);
    await resetCollapsed(page);

    await page.getByTestId('expand-all-array').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted([
        '1',
        '1.1',
        '1.1.1',
        '1.1.2',
        '1.2',
        '1.2.1',
        '1.2.2',
        '1.3',
        '1.3.1',
        '2',
        '3',
        '3.1',
        '3.1.1',
        '3.2'
      ])
    );
  });

  test('exclusive: expands target subtree and collapses everything outside it', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('expand-all-exclusive').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted(['1', '1.1', '1.1.1', '1.1.2', '1.2', '1.3', '2', '3'])
    );
  });
});

// ── collapseAll ─────────────────────────────────────────────────────────────

test.describe('collapseAll', () => {
  test('no args: collapses the entire tree', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('collapse-all').click();

    await expect.poll(() => visiblePaths(page)).toEqual(sorted(['1', '2', '3']));
  });

  test('single subtree: closes that subtree, leaves others open', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('collapse-all-subtree').click();

    await expect.poll(() => visiblePaths(page)).toEqual(
      sorted(['1', '2', '2.1', '2.1.1', '2.2', '3', '3.1', '3.1.1', '3.2'])
    );
  });

  test('array: collapses multiple subtrees', async ({ page }) => {
    await goto(page);
    await resetExpanded(page);

    await page.getByTestId('collapse-all-array').click();

    await expect.poll(() => visiblePaths(page)).toEqual(sorted(['1', '2', '3', '3.1', '3.1.1', '3.2']));
  });
});
