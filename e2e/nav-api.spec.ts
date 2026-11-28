import { test, expect, type Page, nodeByPath, nodeContent, loadFixture } from './fixtures';

/**
 * Programmatic navigation (focus* / extendSelection*) + scroll highlight (/test/nav-api.html).
 *
 *   1 A ── 1.1 A1, 1.2 A2      (expand-level=1 → level 2 visible…
 *   2 B ── 2.1 B1               … B is expanded too)
 *   3 C
 */

const PAGE = 'nav-api';

async function load(page: Page, query = '') {
  await loadFixture(page, PAGE + query);
  await expect(nodeByPath(page, '3')).toBeVisible();
}

const state = (page: Page): Promise<{ focused: string | null; selected: string[]; rows: string[] }> =>
  page.evaluate(() => (window as any).fixture.state());
const nav = (page: Page, fn: string, ...args: unknown[]) =>
  page.evaluate(([fn, args]) => (window as any).fixture.tree[fn as string](...(args as unknown[])), [fn, args] as const);

test('focusAndSelectNode focuses and selects the node', async ({ page }) => {
  await load(page);
  await nav(page, 'focusAndSelectNode', '2.1');
  expect(await state(page)).toMatchObject({ focused: '2.1', selected: ['2.1'] });
  await expect(nodeContent(nodeByPath(page, '2.1'))).toHaveClass(/wtv__node-content--focused/);
});

test('focusNext / focusPrevious walk the visible rows (starting from the first / last)', async ({ page }) => {
  await load(page);
  await nav(page, 'focusNext');
  expect((await state(page)).focused).toBe('1');
  await nav(page, 'focusNext');
  expect((await state(page)).focused).toBe('1.1');
  await nav(page, 'focusPrevious');
  expect((await state(page)).focused).toBe('1');
  await nav(page, 'focusPrevious'); // already first → stays
  expect((await state(page)).focused).toBe('1');
});

test('focusPrevious with nothing focused starts at the last visible row', async ({ page }) => {
  await load(page);
  await nav(page, 'focusPrevious');
  expect((await state(page)).focused).toBe('3');
});

test('focusFirst / focusLast jump to the ends', async ({ page }) => {
  await load(page);
  await nav(page, 'focusAndSelectNode', '2');
  await nav(page, 'focusLast');
  expect((await state(page)).focused).toBe('3');
  await nav(page, 'focusFirst');
  expect((await state(page)).focused).toBe('1');
});

test('toggleFocusedNodeExpanded collapses / expands the focused branch; focusFirstChild expands and enters', async ({ page }) => {
  await load(page);
  await nav(page, 'focusAndSelectNode', '1');
  await nav(page, 'toggleFocusedNodeExpanded');
  await expect(nodeByPath(page, '1.1')).toHaveCount(0);
  await nav(page, 'focusFirstChild');
  await expect(nodeByPath(page, '1.1')).toBeVisible();
  expect((await state(page)).focused).toBe('1.1');
});

test('focusParent goes to the parent; focusNextAtLevel / focusPreviousAtLevel stay on the level', async ({ page }) => {
  await load(page);
  await nav(page, 'focusAndSelectNode', '1.2');
  await nav(page, 'focusParent');
  expect((await state(page)).focused).toBe('1');
  await nav(page, 'focusNextAtLevel');
  expect((await state(page)).focused).toBe('2');
  await nav(page, 'focusPreviousAtLevel');
  expect((await state(page)).focused).toBe('1');
});

test.describe('scroll highlight', () => {
  test('scrollToPath adds the default highlight class, removed after the timeout', async ({ page }) => {
    await load(page, '?scroll-highlight-timeout=300');
    await nav(page, 'scrollToPath', '2.1', { shouldHighlight: true });
    const c = nodeContent(nodeByPath(page, '2.1'));
    await expect(c).toHaveClass(/wtv__node-content--scroll-highlight/);
    await expect(c).not.toHaveClass(/wtv__node-content--scroll-highlight/, { timeout: 2000 });
  });

  test('scroll-highlight-class replaces the class', async ({ page }) => {
    await load(page, '?scroll-highlight-class=zap&scroll-highlight-timeout=5000');
    await nav(page, 'scrollToPath', '1.2', { shouldHighlight: true });
    const c = nodeContent(nodeByPath(page, '1.2'));
    await expect(c).toHaveClass(/\bzap\b/);
    await expect(c).not.toHaveClass(/wtv__node-content--scroll-highlight/);
  });

  test('a second scrollToPath moves the highlight', async ({ page }) => {
    await load(page);
    await nav(page, 'scrollToPath', '1.1', { shouldHighlight: true });
    await nav(page, 'scrollToPath', '3', { shouldHighlight: true });
    await expect(nodeContent(nodeByPath(page, '3'))).toHaveClass(/wtv__node-content--scroll-highlight/);
    await expect(nodeContent(nodeByPath(page, '1.1'))).not.toHaveClass(/wtv__node-content--scroll-highlight/);
  });
});

test.describe('--wtv-scroll-behavior (→ --base-scroll-behavior)', () => {
  // The fixture tree has no scroll container of its own, so core's scrollIntoContainer (≥ rc18)
  // scrolls the PAGE with window.scrollTo — only when the row is off-screen. Push the tree below
  // the fold and record the behavior without actually scrolling, so every call has to move.
  const spy = (page: Page) => page.evaluate(() => {
    const calls: (string | undefined)[] = ((window as any).scrollCalls = []);
    document.body.style.paddingTop = '3000px';
    window.scrollTo = function (o?: ScrollToOptions | number) {
      calls.push(typeof o === 'object' ? o.behavior : undefined);
    } as typeof window.scrollTo;
  });
  const calls = (page: Page) => page.evaluate(() => (window as any).scrollCalls as (string | undefined)[]);

  test('scrollToPath defaults to smooth; the token and --base-scroll-behavior override; an explicit behavior wins', async ({ page }) => {
    await load(page);
    await spy(page);
    await nav(page, 'scrollToPath', '2.1');
    await page.evaluate(() => document.documentElement.style.setProperty('--base-scroll-behavior', 'auto'));
    await nav(page, 'scrollToPath', '2.1');
    await page.evaluate(() => (window as any).fixture.tree.style.setProperty('--wtv-scroll-behavior', 'instant'));
    await nav(page, 'scrollToPath', '2.1');
    await nav(page, 'scrollToPath', '2.1', { behavior: 'smooth' });
    expect(await calls(page)).toEqual(['smooth', 'auto', 'instant', 'smooth']);
  });

  test('reduced motion: the contract fallback is auto', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await load(page);
    await spy(page);
    await nav(page, 'scrollToPath', '2.1');
    expect(await calls(page)).toEqual(['auto']);
  });
});

test('--wtv-indent-size (→ --base-tree-indent × --wtv-rem): a 16px visual step per level', async ({ page }) => {
  await load(page);
  const left = (path: string) =>
    nodeContent(nodeByPath(page, path)).evaluate((el) => el.getBoundingClientRect().left);
  expect(Math.round((await left('1.1')) - (await left('1')))).toBe(16);
  await page.evaluate(() => document.documentElement.style.setProperty('--base-tree-indent', '2.4'));
  expect(Math.round((await left('1.1')) - (await left('1')))).toBe(24);
});
