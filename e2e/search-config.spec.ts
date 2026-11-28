import { test, expect, expectUnchanged, type Page, nodeByPath, loadFixture } from './fixtures';

/**
 * Search configuration (/test/search-config.html).
 *
 *   1 Europe ── 1.1 London (tags: capital rain), 1.2 Paris (capital croissant)
 *   2 Asia ── 2.1 Tokyo (capital sushi), 2.2 Osaka (city takoyaki)
 *
 * The internal index builds asynchronously, so queries are polled.
 */

const PAGE = 'search-config';
const ALL = ['Europe', 'London', 'Paris', 'Asia', 'Tokyo', 'Osaka'];

async function load(page: Page, mode: string) {
  await loadFixture(page, `${PAGE}?mode=${mode}`);
  await expect(nodeByPath(page, '2.2')).toBeVisible();
}

const rowNames = (page: Page): Promise<string[]> => page.evaluate(() => (window as any).fixture.rowNames());
const found = (page: Page, q: string): Promise<string[]> => page.evaluate((q) => (window as any).fixture.found(q), q);

test.describe('search-term attribute', () => {
  test('setting it filters the tree (ancestors kept); removing it restores', async ({ page }) => {
    await load(page, 'member');
    await expect.poll(() => found(page, 'sushi')).toEqual(['Tokyo']);
    await page.evaluate(() => (window as any).fixture.tree.setAttribute('search-term', 'sushi'));
    await expect.poll(() => rowNames(page)).toEqual(['Asia', 'Tokyo']);
    await page.evaluate(() => (window as any).fixture.tree.removeAttribute('search-term'));
    await expect.poll(() => rowNames(page)).toEqual(ALL);
  });

  test('the searchTerm property works the same', async ({ page }) => {
    await load(page, 'member');
    await expect.poll(() => found(page, 'croissant')).toEqual(['Paris']);
    await page.evaluate(() => { (window as any).fixture.tree.searchTerm = 'croissant'; });
    await expect.poll(() => rowNames(page)).toEqual(['Europe', 'Paris']);
  });

  test('a search that matches nothing shows messages.noResults (not messages.noData); clearing restores', async ({ page }) => {
    await load(page, 'member');
    await expect.poll(() => found(page, 'sushi')).toEqual(['Tokyo']);
    const empty = page.locator('web-treeview .wtv__empty-state');
    await page.evaluate(() => { (window as any).fixture.tree.searchTerm = 'zzz-no-match'; });
    await expect(empty).toHaveText('No results found');
    await page.evaluate(() => { (window as any).fixture.tree.labels = { 'messages.noResults': 'Nic nenalezeno' }; });
    await expect(empty).toHaveText('Nic nenalezeno');
    await page.evaluate(() => { (window as any).fixture.tree.searchTerm = ''; });
    await expect.poll(() => rowNames(page)).toEqual(ALL);
    await expect(empty).toHaveCount(0);
  });
});

test('search-value-member: matches the configured field, not the label', async ({ page }) => {
  await load(page, 'member');
  await expect.poll(() => found(page, 'capital')).toEqual(['London', 'Paris', 'Tokyo']);
  expect(await found(page, 'Osaka')).toEqual([]);
});

test('getSearchValueCallback: matches the computed value', async ({ page }) => {
  await load(page, 'callback');
  await expect.poll(() => found(page, 'TYO')).toEqual(['Tokyo']);
  expect(await found(page, 'takoyaki')).toEqual([]);
});

test.describe('filterNodes()', () => {
  test('filters to the matches + their ancestors; empty string clears', async ({ page }) => {
    await load(page, 'member');
    await expect.poll(() => found(page, 'capital')).toHaveLength(3);
    await page.evaluate(() => (window as any).fixture.tree.filterNodes('capital'));
    await expect.poll(() => rowNames(page)).toEqual(['Europe', 'London', 'Paris', 'Asia', 'Tokyo']);
    await page.evaluate(() => (window as any).fixture.tree.filterNodes(''));
    await expect.poll(() => rowNames(page)).toEqual(ALL);
  });
});

test.describe('enable-internal-search-index="false"', () => {
  test('searchNodes returns nothing and filterNodes leaves the tree alone', async ({ page }) => {
    await load(page, 'off');
    // no index ever builds: searchNodes stays empty past the time the other trees take to index
    expect(await expectUnchanged(() => found(page, 'capital'))).toEqual([]);
    await page.evaluate(() => (window as any).fixture.tree.filterNodes('capital'));
    // and filterNodes never narrows the rows
    expect(await expectUnchanged(() => rowNames(page))).toEqual(ALL);
  });
});
