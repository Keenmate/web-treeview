import { test, expect, type Page, nodeByPath, loadFixture } from './fixtures';

/**
 * Container render callbacks + cosmetic container options
 * (/test/render-callbacks.html — one tree per feature, by id).
 */

const PAGE = 'render-callbacks';
const tree = (page: Page, id: string) => page.locator(`web-treeview#${id}`);

test.beforeEach(async ({ page }) => {
  await loadFixture(page, PAGE);
  await expect(nodeByPath(tree(page, 'chrome'), '1.1')).toBeVisible();
});

test.describe('empty tree', () => {
  test('default empty state reads "No data"', async ({ page }) => {
    await expect(tree(page, 'empty-default').locator('.wtv__empty-state')).toHaveText('No data');
  });

  test('messages.noData (JSON attribute) replaces the default text', async ({ page }) => {
    await expect(tree(page, 'empty-text').locator('.wtv__empty-state')).toHaveText('Nothing here');
  });

  test('labels are live: assigning el.labels re-texts the empty state; an unset key falls back to English', async ({ page }) => {
    const t = tree(page, 'empty-text');
    await t.evaluate((el: any) => { el.labels = { 'messages.noData': 'Prázdné' }; });
    await expect(t.locator('.wtv__empty-state')).toHaveText('Prázdné');
    await t.evaluate((el: any) => { el.labels = { 'menuItems.copy': 'Kopírovat' }; });
    await expect(t.locator('.wtv__empty-state')).toHaveText('No data');
  });

  test("a '' label renders nothing (deliberately empty); a missing key is the English default", async ({ page }) => {
    const t = tree(page, 'empty-text');
    await t.evaluate((el: any) => { el.labels = { 'messages.noData': '' }; });
    await expect(t.locator('.wtv__empty-state')).toHaveText('');
    await t.evaluate((el: any) => { el.labels = {}; });
    await expect(t.locator('.wtv__empty-state')).toHaveText('No data');
  });

  test('messages.dropHere texts the default empty drop zone (live)', async ({ page }) => {
    const t = tree(page, 'empty-zone-labels');
    await expect(t.locator('.wtv__empty-zone-content')).toHaveText('Drop it');
    await t.evaluate((el: any) => el.removeAttribute('labels'));
    await expect(t.locator('.wtv__empty-zone-content')).toHaveText('Drop here');
  });

  test('renderEmptyStateCallback renders into the empty-state container', async ({ page }) => {
    await expect(tree(page, 'empty-cb').locator('.wtv__empty-state .custom-empty')).toHaveText('Custom empty');
  });

  test('show-empty-drop-placeholder keeps the drop zone up instead of the empty state', async ({ page }) => {
    const t = tree(page, 'empty-zone');
    await expect(t.locator('.wtv__empty-zone')).toBeVisible();
    await expect(t.locator('.wtv__empty-state')).toHaveCount(0);
  });

  test('renderEmptyZoneCallback (assigned after markup upgrade) fills the zone', async ({ page }) => {
    const t = tree(page, 'empty-zone');
    await expect(t.locator('.wtv__empty-zone .custom-zone')).toHaveText('Paste or drop here', { timeout: 2000 });
  });
});

test.describe('render results (core renderSlot)', () => {
  test('renderNodeCallback: string = HTML, Node = mounted, null = the built-in label, false = hidden', async ({ page }) => {
    const t = tree(page, 'results');
    await expect(nodeByPath(t, '1').locator('.wtv__node-content .custom-node')).toHaveText('Custom folder');
    await expect(nodeByPath(t, '1.2').locator('.wtv__node-content .custom-input')).toHaveCount(1);
    await expect(nodeByPath(t, '2').locator('.wtv__node-content .wtv__node-label')).toHaveText('Other');
    const hidden = nodeByPath(t, '1.1').locator('.wtv__node-content');
    await expect(hidden).toBeHidden();
    await expect(hidden).toBeEmpty();
  });

  test('renderNodeCallback is memoized: a repaint that changes nothing keeps the mounted node (focus survives)', async ({ page }) => {
    const t = tree(page, 'results');
    const input = nodeByPath(t, '1.2').locator('.custom-input');
    await input.evaluate((el: any) => { el.dataset.mark = 'kept'; el.focus(); });
    // Cut repaints the row (dimmed) without changing its version or render state.
    await t.evaluate((el: any) => el.cutNodes(['1.2']));
    await expect(nodeByPath(t, '1.2').locator('.wtv__node-content')).toHaveClass(/wtv__node-content--cut/);
    await expect(input).toHaveAttribute('data-mark', 'kept');
    expect(await input.evaluate((el) => el.getRootNode() instanceof ShadowRoot && (el.getRootNode() as ShadowRoot).activeElement === el)).toBe(true);
  });

  test('an unrelated input change keeps the custom-rendered rows: same row element, focus kept', async ({ page }) => {
    const t = tree(page, 'results');
    const row = nodeByPath(t, '1.2');
    const input = row.locator('.custom-input');
    await row.evaluate((el: any) => { el.dataset.mark = 'row-kept'; });
    await input.evaluate((el: any) => { el.dataset.mark = 'kept'; el.focus(); });
    // Neither key is on the render ctx: the callback is not re-run.
    await t.evaluate(async (el: any) => {
      el.contextMenuXOffset = 12;
      el.scrollHighlightTimeout = 900;
      await el.whenSettled();
    });
    await expect(row).toHaveAttribute('data-mark', 'row-kept');
    await expect(input).toHaveAttribute('data-mark', 'kept');
    expect(await input.evaluate((el) => (el.getRootNode() as ShadowRoot).activeElement === el)).toBe(true);
  });

  test('a ctx value change (isReadonly, labels) re-runs renderNodeCallback in place: same row element', async ({ page }) => {
    const t = tree(page, 'results');
    const row = nodeByPath(t, '1.2');
    await row.evaluate((el: any) => { el.dataset.mark = 'row-kept'; });
    // This callback mounts a fresh <input> on every run, so a re-run replaces the input (focus moves with it).
    await row.locator('.custom-input').evaluate((el: any) => { el.dataset.mark = 'old'; });
    await t.evaluate(async (el: any) => { el.isReadonly = true; await el.whenSettled(); });
    await expect(t).toHaveAttribute('readonly', '');
    await expect(row).toHaveAttribute('data-mark', 'row-kept');
    await expect(row.locator('.custom-input')).toHaveCount(1);
    await expect(row.locator('.custom-input')).not.toHaveAttribute('data-mark', 'old');
    await row.locator('.custom-input').evaluate((el: any) => { el.dataset.mark = 'old'; });
    await t.evaluate(async (el: any) => { el.labels = { 'messages.noData': 'Nothing' }; await el.whenSettled(); });
    await expect(row).toHaveAttribute('data-mark', 'row-kept');
    await expect(row.locator('.custom-input')).not.toHaveAttribute('data-mark', 'old');
  });

  test('a replaced renderNodeCallback still re-renders the rows', async ({ page }) => {
    const t = tree(page, 'results');
    await t.evaluate(async (el: any) => {
      el.renderNodeCallback = ({ node }: any) => `<i class="new-node">${node.path}</i>`;
      await el.whenSettled();
    });
    await expect(nodeByPath(t, '1').locator('.wtv__node-content .new-node')).toHaveText('1');
    await expect(nodeByPath(t, '1.2').locator('.custom-input')).toHaveCount(0);
  });

  test('header / footer are redrawn when their callback or a ctx value changes, not on an unrelated input change', async ({ page }) => {
    const t = tree(page, 'chrome');
    const header = t.locator('.wtv__header .custom-header');
    // A Node result (not a string) so a redraw would mount a NEW element; count the hook calls too.
    const calls = await t.evaluate(async (el: any) => {
      (window as any).headerCalls = 0;
      el.renderHeaderCallback = () => {
        (window as any).headerCalls++;
        const h = document.createElement('h4');
        h.className = 'custom-header';
        h.textContent = 'Counted';
        return h;
      };
      el.renderFooterCallback = () => { (window as any).footerCalls = ((window as any).footerCalls || 0) + 1; return 'F'; };
      await el.whenSettled();
      return [(window as any).headerCalls, (window as any).footerCalls];
    });
    expect(calls).toEqual([1, 1]);
    await header.evaluate((el: any) => { el.dataset.mark = 'kept'; });
    await t.evaluate(async (el: any) => { el.contextMenuXOffset = 7; el.scrollHighlightTimeout = 900; await el.whenSettled(); });
    await expect(header).toHaveAttribute('data-mark', 'kept');
    expect(await page.evaluate(() => [(window as any).headerCalls, (window as any).footerCalls])).toEqual([1, 1]);
    // isReadonly IS on the region ctx: both hooks re-run (once each) into the same region element.
    const region = t.locator('.wtv__header');
    await region.evaluate((el: any) => { el.dataset.mark = 'region'; });
    await t.evaluate(async (el: any) => { el.isReadonly = true; await el.whenSettled(); });
    expect(await page.evaluate(() => [(window as any).headerCalls, (window as any).footerCalls])).toEqual([2, 2]);
    await expect(region).toHaveAttribute('data-mark', 'region');
    await expect(header).not.toHaveAttribute('data-mark', 'kept');
    await t.evaluate(async (el: any) => { el.renderHeaderCallback = () => '<h4 class="custom-header">New</h4>'; await el.whenSettled(); });
    await expect(header).toHaveText('New');
    await expect(header).not.toHaveAttribute('data-mark', 'kept');
  });

  test('renderHeaderCallback false hides the header; renderFooterCallback null leaves the (default) empty footer', async ({ page }) => {
    const t = tree(page, 'results');
    await expect(t.locator('.wtv__header')).toBeHidden();
    expect(await t.locator('.wtv__header').evaluate((el) => (el as HTMLElement).hidden)).toBe(true);
    expect(await t.locator('.wtv__footer').evaluate((el) => (el as HTMLElement).hidden)).toBe(false);
    await expect(t.locator('.wtv__footer')).toBeEmpty();
  });

  test('renderEmptyStateCallback null draws the built-in text; false hides the empty state', async ({ page }) => {
    await expect(tree(page, 'empty-null').locator('.wtv__empty-state')).toHaveText('No data');
    await expect(tree(page, 'empty-false').locator('.wtv__empty-state')).toBeHidden();
    await expect(tree(page, 'empty-false').locator('.wtv__empty-state')).toBeEmpty();
  });
});

test.describe('loading', () => {
  test('loading shows the loading overlay (and no empty state)', async ({ page }) => {
    const t = tree(page, 'loading');
    await expect(t.locator('.wtv__loading-overlay')).toBeVisible();
    await expect(t.locator('.wtv__empty-state')).toHaveCount(0);
  });

  test('the loading overlay is a status with ariaLabels.loading as its accessible name (live)', async ({ page }) => {
    const t = tree(page, 'loading');
    const overlay = t.locator('.wtv__loading-overlay');
    await expect(overlay).toHaveAttribute('role', 'status');
    await expect(overlay).toHaveAttribute('aria-label', 'Loading…');
    await t.evaluate((el: any) => { el.labels = { 'ariaLabels.loading': 'Načítám…' }; });
    await expect(overlay).toHaveAttribute('aria-label', 'Načítám…');
  });

  test('turning loading off hides the overlay and shows the empty state', async ({ page }) => {
    const t = tree(page, 'loading');
    await t.evaluate((el) => el.removeAttribute('loading'));
    await expect(t.locator('.wtv__loading-overlay')).toBeHidden();
    await expect(t.locator('.wtv__empty-state')).toHaveText('No data');
  });

  test('renderLoadingCallback renders the loading content with the core LoaderRenderContext', async ({ page }) => {
    await expect(tree(page, 'loading-cb').locator('.custom-loading')).toHaveText('Loading…', { timeout: 2000 });
    expect(await page.evaluate(() => (window as any).fixture.loaderCtx)).toEqual({
      component: 'web-treeview', context: 'overlay', label: 'Loading…', isHost: true, role: 'status',
    });
    await expect(tree(page, 'loading-cb').locator('.wtv__loader')).toHaveCount(0);
  });

  test('default loader: core renderLoader draws .wtv__loader (aria-hidden) from the --wtv-loader-* tokens', async ({ page }) => {
    const loader = tree(page, 'loading').locator('.wtv__loading-overlay .wtv__loader');
    await expect(loader).toHaveCount(1);
    await expect(loader).toHaveAttribute('aria-hidden', 'true');
    const anim = await loader.evaluate((el) => getComputedStyle(el).animationName);
    expect(anim).toBe('wtv-loader-spin');
  });

  test('overlay loader = --wtv-loader-overlay-size (2 × --wtv-loader-size)', async ({ page }) => {
    const t = tree(page, 'loading');
    await t.evaluate((el) => (el as HTMLElement).style.setProperty('--wtv-loader-size', '10px'));
    // computed size, not boundingBox (the loader is rotating)
    const size = await t.locator('.wtv__loading-overlay .wtv__loader').evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.width, cs.height];
    });
    expect(size).toEqual(['20px', '20px']);
  });

  test('page hook window.components.renderLoadingCallback replaces the default; the instance hook beats it', async ({ page }) => {
    await page.evaluate(() => {
      (window as any).components.renderLoadingCallback = ({ component, containerElement }: any) => {
        containerElement.insertAdjacentHTML('beforeend', `<i class="page-loader">${component}</i>`);
      };
    });
    const t = tree(page, 'loading');
    // Redraw: loading off → on.
    await t.evaluate(async (el: any) => { el.removeAttribute('loading'); await el.whenSettled(); el.setAttribute('loading', 'true'); });
    await expect(t.locator('.wtv__loading-overlay .page-loader')).toHaveText('web-treeview');
    await expect(t.locator('.wtv__loader')).toHaveCount(0);
    const cb = tree(page, 'loading-cb');
    await cb.evaluate(async (el: any) => { el.removeAttribute('loading'); await el.whenSettled(); el.setAttribute('loading', 'true'); });
    await expect(cb.locator('.custom-loading')).toHaveCount(1);
    await expect(cb.locator('.page-loader')).toHaveCount(0);
    await page.evaluate(() => { (window as any).components.renderLoadingCallback = null; });
  });

  test('loading off removes the loader: its nodes, role / aria-label, and runs the hook cleanup', async ({ page }) => {
    const t = tree(page, 'loading-cb');
    await expect(t.locator('.custom-loading')).toHaveCount(1);
    await t.evaluate((el) => el.removeAttribute('loading'));
    const overlay = t.locator('.wtv__loading-overlay');
    await expect(overlay.locator('.custom-loading')).toHaveCount(0);
    await expect(overlay).not.toHaveAttribute('role', /./);
    await expect(overlay).not.toHaveAttribute('aria-label', /./);
    expect(await page.evaluate(() => (window as any).fixture.loaderCleanups)).toBe(1);
  });

  test('replacing renderLoadingCallback while loading redraws (old cleanup runs)', async ({ page }) => {
    const t = tree(page, 'loading-cb');
    await expect(t.locator('.custom-loading')).toHaveCount(1);
    await t.evaluate((el: any) => { el.renderLoadingCallback = ({ containerElement }: any) => { containerElement.insertAdjacentHTML('beforeend', '<b class="next-loading"></b>'); }; });
    await expect(t.locator('.next-loading')).toHaveCount(1);
    await expect(t.locator('.custom-loading')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).fixture.loaderCleanups)).toBe(1);
    await t.evaluate((el: any) => { el.renderLoadingCallback = null; });
    await expect(t.locator('.wtv__loading-overlay .wtv__loader')).toHaveCount(1);
  });
});

test.describe('header / footer / styles', () => {
  test('renderHeaderCallback and renderFooterCallback fill the header and footer', async ({ page }) => {
    const t = tree(page, 'chrome');
    await expect(t.locator('.wtv__header .custom-header')).toHaveText('Header');
    await expect(t.locator('.wtv__footer .custom-footer')).toHaveText('Footer');
  });

  test('getCustomStylesCallback CSS lands in the shadow root and applies', async ({ page }) => {
    const t = tree(page, 'chrome');
    expect(await t.evaluate((el) => !!el.shadowRoot?.querySelector('style.wtv-custom-styles'))).toBe(true);
    // not leaked to the document
    expect(await page.evaluate(() => document.head.querySelector('style.wtv-custom-styles'))).toBeNull();
    const ls = await nodeByPath(t, '1.1').locator('.wtv__node-label').evaluate((el) => getComputedStyle(el).letterSpacing);
    expect(ls).toBe('3px');
  });
  test('body-class lands on the tree body; leaf-icon-class on leaf toggles only', async ({ page }) => {
    const t = tree(page, 'chrome');
    await expect(t.locator('.wtv__tree')).toHaveClass(/\bmy-body\b/);
    await expect(nodeByPath(t, '1.1').locator('.wtv__toggle-icon').first()).toHaveClass(/\bmy-leaf\b/);
    await expect(nodeByPath(t, '1').locator('> .wtv__node-row .wtv__toggle-icon').first()).not.toHaveClass(/\bmy-leaf\b/);
  });
});

test.describe('custom styles (core createCustomStyles)', () => {
  const wordSpacing = (page: Page, id: string) =>
    nodeByPath(tree(page, id), '1.1').locator('.wtv__node-label').evaluate((el) => getComputedStyle(el).wordSpacing);

  test('custom-styles (attribute / property) applies; getCustomStylesCallback wins over it', async ({ page }) => {
    const t = tree(page, 'icons');
    await t.evaluate((el) => el.setAttribute('custom-styles', '.wtv__node-label { word-spacing: 5px; }'));
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('5px');
    await t.evaluate((el: any) => { el.getCustomStylesCallback = () => '.wtv__node-label { word-spacing: 9px; }'; });
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('9px');
    await t.evaluate((el: any) => { el.getCustomStylesCallback = null; el.customStyles = null; });
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('0px');
  });

  test('page-wide customStyles styles every tree; an instance overrides it', async ({ page }) => {
    await page.evaluate(() => { (window as any).components['web-treeview'].customStyles = '.wtv__node-label { word-spacing: 7px; }'; });
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('7px');
    await expect.poll(() => wordSpacing(page, 'icons-aligned')).toBe('7px');
    await tree(page, 'icons').evaluate((el: any) => { el.customStyles = '.wtv__node-label { word-spacing: 2px; }'; });
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('2px');
    // the page <style> sits before the instance one
    expect(await tree(page, 'icons').evaluate((el) =>
      [...el.shadowRoot!.querySelectorAll('style')].map((s) => s.className).filter((c) => c.startsWith('wtv-custom-styles'))))
      .toEqual(['wtv-custom-styles--page', 'wtv-custom-styles']);
    expect(await wordSpacing(page, 'icons-aligned')).toBe('7px');
    await page.evaluate(() => { (window as any).components['web-treeview'].customStyles = null; });
    await expect.poll(() => wordSpacing(page, 'icons-aligned')).toBe('0px');
  });

  test('page-wide getCustomStylesCallback runs per instance with the tree context', async ({ page }) => {
    await page.evaluate(() => {
      (window as any).components['web-treeview'].getCustomStylesCallback = (ctx: any) =>
        ctx.element.id === 'icons' ? '.wtv__node-label { word-spacing: 4px; }' : '.wtv__node-label { word-spacing: 6px; }';
    });
    await expect.poll(() => wordSpacing(page, 'icons')).toBe('4px');
    await expect.poll(() => wordSpacing(page, 'icons-aligned')).toBe('6px');
  });

  test('an @import is linked in the shadow root and once in the document head; destroy() releases it', async ({ page }) => {
    const css = "@import url('/test/custom-import.css');";
    await tree(page, 'icons').evaluate((el: any, c) => { el.customStyles = c; }, css);
    await tree(page, 'icons-aligned').evaluate((el: any, c) => { el.customStyles = c; }, css);
    await expect.poll(() => nodeByPath(tree(page, 'icons'), '1.1').locator('.wtv__node-label')
      .evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('underline');
    const headLinks = () => page.evaluate(() => document.head.querySelectorAll('link[data-km-custom-styles]').length);
    expect(await headLinks()).toBe(1);
    await tree(page, 'icons').evaluate((el: any) => el.destroy());
    expect(await headLinks()).toBe(1);
    await tree(page, 'icons-aligned').evaluate((el: any) => el.destroy());
    expect(await headLinks()).toBe(0);
  });

});

test.describe('align-node-icons (default on)', () => {
  test('align-node-icons="false": a node with no icon has no icon element', async ({ page }) => {
    const t = tree(page, 'icons');
    await expect(nodeByPath(t, '1.1').locator('.wtv__node-icon')).toHaveCount(1);
    await expect(nodeByPath(t, '1.2').locator('.wtv__node-icon')).toHaveCount(0);
  });

  test('default: every row reserves the icon column (labels line up)', async ({ page }) => {
    const t = tree(page, 'icons-aligned');
    await expect(nodeByPath(t, '1.2').locator('.wtv__node-icon')).toHaveCount(1);
    const x = async (p: string) => (await nodeByPath(t, p).locator('.wtv__node-label').boundingBox())!.x;
    expect(Math.abs((await x('1.1')) - (await x('1.2')))).toBeLessThan(1);
  });
});

test.describe('render callbacks re-run on a ctx value change (ctx.labels / isReadonly / isDisabled)', () => {
  const calls = (page: Page) => page.evaluate(() => ({ ...(window as any).fixture.ctxCalls }));

  test('labels / readonly / disabled: output updates in place, same row element; unrelated keys re-run nothing', async ({ page }) => {
    const t = tree(page, 'ctx');
    const row = nodeByPath(t, '1.1');
    const out = row.locator('.wtv__node-content .ctx-out');
    await expect(out).toHaveText('1.1|Copy|rw|on');
    await expect(t.locator('.ctx-header')).toHaveText('Copy|rw');
    await expect(t.locator('.ctx-footer')).toHaveText('on');
    await row.evaluate((el: any) => { el.dataset.mark = 'row-kept'; });
    const before = await calls(page);

    // Unrelated keys: no callback runs.
    await t.evaluate(async (el: any) => { el.contextMenuXOffset = 9; el.scrollHighlightTimeout = 700; await el.whenSettled(); });
    expect(await calls(page)).toEqual(before);

    await t.evaluate(async (el: any) => { el.labels = { 'menuItems.copy': 'Kopirovat' }; await el.whenSettled(); });
    await expect(out).toHaveText('1.1|Kopirovat|rw|on');
    await expect(t.locator('.ctx-header')).toHaveText('Kopirovat|rw');

    await t.evaluate((el: any) => el.setAttribute('readonly', ''));
    await expect(out).toHaveText('1.1|Kopirovat|ro|on');
    await expect(t.locator('.ctx-header')).toHaveText('Kopirovat|ro');

    await t.evaluate((el: any) => el.setAttribute('disabled', ''));
    await expect(out).toHaveText('1.1|Kopirovat|ro|off');
    await expect(t.locator('.ctx-footer')).toHaveText('off');

    await expect(row).toHaveAttribute('data-mark', 'row-kept');
    // Every rendered row re-ran in place.
    await expect(nodeByPath(t, '2').locator('.ctx-out')).toHaveText('2|Kopirovat|ro|off');
  });

  test('the page-wide locale labels reach ctx.labels: a change re-runs the callbacks', async ({ page }) => {
    const t = tree(page, 'ctx');
    const out = nodeByPath(t, '1').locator('.ctx-out');
    await expect(out).toHaveText('1|Copy|rw|on');
    await page.evaluate(() => {
      (window as any).components.locale = { labels: { 'web-treeview.menuItems.copy': 'Copier' } };
    });
    await expect(out).toHaveText('1|Copier|rw|on');
    await expect(t.locator('.ctx-header')).toHaveText('Copier|rw');
  });
});
