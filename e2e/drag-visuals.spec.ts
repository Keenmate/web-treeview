import { test, expect, expectUnchanged, type Page, nodeByPath, nodeContent, logLines, CDP_TOUCH_ONLY, touchDrag, centerOf, loadFixture } from './fixtures';

/**
 * Drag visuals, reject feedback and the tree drop zone (/test/drag-visuals.html).
 *
 *   1 Alpha ── 1.1 Alpha-1
 *   2 NoDrop  (is-drop-allowed=false)
 *   3 Locked  (is-draggable=false)
 *   4 Delta
 *
 * Attributes are passed in the query string. Pointer drags are synthesized step by
 * step (window.fixture.drag.start / over / drop / release / end = Escape) so classes can be
 * asserted mid-drag.
 */

const PAGE = 'drag-visuals';
const LOG = 'dv-log';

async function load(page: Page, query = '') {
  await loadFixture(page, PAGE + query);
  await expect(nodeByPath(page, '4')).toBeVisible();
}

const step = (page: Page, fn: 'start' | 'over' | 'drop' | 'release' | 'end', path?: string, fx?: number) =>
  page.evaluate(([fn, path, fx]) => (window as any).fixture.drag[fn as string](path, fx), [fn, path, fx] as const);
const content = (page: Page, path: string) => nodeContent(nodeByPath(page, path));

test.describe('drag classes', () => {
  test('the dragged row gets .wtv__node-content--dragged until the drag ends', async ({ page }) => {
    await load(page);
    await step(page, 'start', '4');
    await expect(content(page, '4')).toHaveClass(/wtv__node-content--dragged/);
    await step(page, 'end');
    await expect(content(page, '4')).not.toHaveClass(/wtv__node-content--dragged/);
  });

  test('dragged-node-class replaces the built-in dragged modifier', async ({ page }) => {
    await load(page, '?dragged-node-class=ghosty');
    await step(page, 'start', '4');
    await expect(content(page, '4')).toHaveClass(/\bghosty\b/);
    await expect(content(page, '4')).not.toHaveClass(/wtv__node-content--dragged/);
    await step(page, 'end');
  });

  test('drop-zone-mode="glow": the hovered target glows for the resolved position', async ({ page }) => {
    await load(page, '?drop-zone-mode=glow');
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    await expect(content(page, '1')).toHaveClass(/wtv__node-content--glow-child/);
    await step(page, 'end');
    await expect(content(page, '1')).not.toHaveClass(/wtv__node-content--glow-/);
  });

  test('drop-zone-mode="floating": zones for each allowed position appear over the hovered row', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating&drop-zone-layout=before&drop-zone-start=40&drop-zone-max-width=90');
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    const zones = page.locator('.wtv__drop-zones');
    await expect(zones).toHaveCount(1);
    await expect(zones).toHaveClass(/wtv__drop-zones--before/);
    await expect(zones).toHaveAttribute('data-tree-path', '1');
    expect(await zones.locator('.wtv__drop-zone').evaluateAll((z) => z.map((e) => e.getAttribute('data-drop-position')))).toEqual(['before', 'after', 'child']);
    const vars = await zones.evaluate((el) => ({ start: el.style.getPropertyValue('--drop-zone-start'), max: el.style.getPropertyValue('--drop-zone-max-width') }));
    expect(vars).toEqual({ start: '40%', max: '90px' });
    await step(page, 'end');
    await expect(zones).toHaveCount(0);
  });

  test('floating pads are a core layer (.km-layer in <body>): not clipped by an overflow: hidden ancestor, and a pad drop lands', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating&drop-zone-layout=around');
    // Clip the tree: the "before" pad of the first row sits above the tree's box.
    await page.evaluate(() => { const h = document.getElementById('host')!; h.style.overflow = 'hidden'; h.style.paddingTop = '0'; });
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    const zones = page.locator('.wtv__drop-zones');
    await expect(zones).toHaveCount(1);
    const where = await page.evaluate(() => {
      const pad = (window as any).fixture.drag.pad('before') as HTMLElement;
      const layer = (pad.getRootNode() as ShadowRoot).host as HTMLElement;
      const tree = document.getElementById('tree')!;
      const r = pad.getBoundingClientRect();
      const hit = layer.shadowRoot!.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return {
        isLayer: layer.classList.contains('km-layer'),
        isInBody: layer.parentElement === document.body,
        isInTree: tree.shadowRoot!.contains(pad),
        isAboveTree: r.top + r.height / 2 < tree.getBoundingClientRect().top,   // the old in-tree pad was clipped here
        isHit: hit === pad,
        bg: getComputedStyle(pad).backgroundColor,
        dir: getComputedStyle(pad).direction,
      };
    });
    expect(where).toMatchObject({ isLayer: true, isInBody: true, isInTree: false, isAboveTree: true, isHit: true, dir: 'ltr' });
    expect(where.bg).not.toBe('rgba(0, 0, 0, 0)');
    await page.evaluate(() => (window as any).fixture.drag.dropOnPad('before'));
    await expect.poll(() => logLines(page, LOG)).toContain('node-drop:4:before:1');
    await step(page, 'end');
    await expect(page.locator('.km-layer')).toHaveCount(0);
  });

  test('the pads layer carries the tree\'s font and writing direction (core createLayer): an RTL tree\'s pads mirror', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating&drop-zone-layout=around');
    await page.evaluate(() => {
      const t = document.getElementById('tree')!;
      t.dir = 'rtl';
      t.style.setProperty('--wtv-font-family', 'Georgia, serif');
    });
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    await expect(page.locator('.wtv__drop-zones')).toHaveCount(1);
    const look = await page.evaluate(() => {
      const d = (window as any).fixture.drag;
      const center = (el: HTMLElement) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
      const after = d.pad('after') as HTMLElement;
      return {
        dir: getComputedStyle(after).direction,
        font: getComputedStyle(after).fontFamily,
        treeFont: getComputedStyle(document.getElementById('tree')!).fontFamily,
        // "around": after → child run along the inline axis, so in RTL the child pad sits LEFT of the after pad
        isChildLeftOfAfter: center(d.pad('child')) < center(after),
      };
    });
    expect(look.dir).toBe('rtl');
    expect(look.font).toBe(look.treeFont);
    expect(look.font).toContain('Georgia');
    expect(look.isChildLeftOfAfter).toBe(true);
    await step(page, 'end');
  });

  test('the pads layer takes the host tokens (cssVars) and the custom CSS (customStyles)', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating');
    await page.evaluate(() => {
      const t = document.getElementById('tree')!;
      t.style.setProperty('--wtv-drop-zone-before-bg', 'rgb(1, 2, 3)');
      (t as any).customStyles = '.wtv__drop-zone--after { outline: 3px solid rgb(4, 5, 6); }';
    });
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    const styles = await page.evaluate(() => {
      const d = (window as any).fixture.drag;
      return { before: getComputedStyle(d.pad('before')).backgroundColor, after: getComputedStyle(d.pad('after')).outlineColor };
    });
    expect(styles).toEqual({ before: 'rgb(1, 2, 3)', after: 'rgb(4, 5, 6)' });
    await step(page, 'end');
  });

  test('drop-zone-max-width is a CSS length (toCssLength): "8rem" passes through as-is', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating&drop-zone-max-width=8rem');
    expect(await page.evaluate(() => (document.querySelector('web-treeview') as any).dropZoneMaxWidth)).toBe('8rem');
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    const zones = page.locator('.wtv__drop-zones');
    await expect(zones).toHaveCount(1);
    expect(await zones.evaluate((el) => el.style.getPropertyValue('--drop-zone-max-width'))).toBe('8rem');
    await step(page, 'end');
  });

  test('dropZoneMaxWidth = 90 (a number on the property path) means pixels, no input-rejected (core rc19)', async ({ page }) => {
    await load(page, '?drop-zone-mode=floating');
    const result = await page.evaluate(async () => {
      const el = document.querySelector('web-treeview') as any;
      const rejected: unknown[] = [];
      el.addEventListener('input-rejected', (e: CustomEvent) => rejected.push(e.detail));
      el.dropZoneMaxWidth = 90;
      await el.whenSettled();
      return { value: el.dropZoneMaxWidth, rejected: rejected.length };
    });
    expect(result).toEqual({ value: '90px', rejected: 0 });
    await step(page, 'start', '4');
    await step(page, 'over', '1', 0.8);
    const zones = page.locator('.wtv__drop-zones');
    await expect(zones).toHaveCount(1);
    expect(await zones.evaluate((el) => el.style.getPropertyValue('--drop-zone-max-width'))).toBe('90px');
    await step(page, 'end');
  });
});

test.describe('drop reject (desktop, real drag)', () => {
  // Per test, not per describe: the enable-tree-drop-zone drop lands on WebKit too.
  /** Real Playwright drag onto the right half (child) of the target row. */
  async function realDrag(page: Page, from: string, to: string) {
    const box = (await content(page, to).boundingBox())!;
    await content(page, from).dragTo(content(page, to), { targetPosition: { x: box.width * 0.8, y: box.height / 2 } });
  }

  test('dropping on a no-drop node is refused: no move, no node-drop', async ({ page, browserName }) => {
    await load(page);
    await realDrag(page, '4', '2');
    // The refused drop never turns into a node-drop.
    expect(await expectUnchanged(async () => (await logLines(page, LOG)).some((l) => l.startsWith('node-drop:')))).toBe(false);
    await expect(nodeByPath(page, '4')).toBeVisible();
  });

  test('… and announces it: node-drop-reject + the 🚫 flash on the target', async ({ page, browserName }) => {
    await load(page);
    await realDrag(page, '4', '2');
    await expect.poll(() => logLines(page, LOG), { timeout: 2000 }).toContain('node-drop-reject:2');
    await expect(content(page, '2').locator('.wtv__drag-denied-badge')).toHaveCount(1);
  });

  test('enable-tree-drop-zone: a drop on a refusing node lands on the tree (target=null)', async ({ page }) => {
    await load(page, '?enable-tree-drop-zone=true');
    await realDrag(page, '4', '2');
    await expect.poll(() => logLines(page, LOG), { timeout: 2000 }).toContainEqual(expect.stringMatching(/^node-drop:4:.*:null$/));
    expect(await logLines(page, LOG)).not.toContainEqual(expect.stringMatching(/^node-drop-reject/));
  });
});

test.describe('a refusing node (NOTES #22)', () => {
  test('hovering it shows no drop indicators (and clears the previous hover)', async ({ page }) => {
    await load(page, '?drop-zone-mode=glow');
    await step(page, 'start', '4');
    expect(await step(page, 'over', '1', 0.8)).toEqual({ isHovered: true });
    await expect(content(page, '1')).toHaveClass(/wtv__node-content--glow-child/);
    expect(await step(page, 'over', '2', 0.8)).toEqual({ isHovered: false });
    await expect(content(page, '2')).not.toHaveClass(/wtv__node-content--glow-/);
    await expect(content(page, '1')).not.toHaveClass(/wtv__node-content--glow-/); // the previous hover cleared
    expect(await logLines(page, LOG)).toEqual([]); // nothing announced mid-drag
    await step(page, 'end');
  });

  test('releasing over it: node-drop-reject + 🚫, no drop', async ({ page }) => {
    await load(page);
    await step(page, 'start', '4');
    await step(page, 'over', '2');
    await step(page, 'release');
    expect(await logLines(page, LOG)).toEqual(['node-drop-reject:2']);
    await expect(content(page, '2').locator('.wtv__drag-denied-badge')).toHaveCount(1);
  });

  test('moving on to an accepting node and dropping there: a normal drop, no reject', async ({ page }) => {
    await load(page);
    await step(page, 'start', '4');
    await step(page, 'over', '2');
    await step(page, 'over', '1');
    await step(page, 'drop', '1');
    await expect.poll(() => logLines(page, LOG)).toEqual(['node-drop:1.4:child:1']);
  });

  test('Escape over it: nothing announced, nothing dropped', async ({ page }) => {
    await load(page);
    await step(page, 'start', '4');
    await step(page, 'over', '2');
    await step(page, 'end');
    expect(await logLines(page, LOG)).toEqual([]);
    await expect(content(page, '2').locator('.wtv__drag-denied-badge')).toHaveCount(0);
  });

  test('enable-tree-drop-zone: releasing over it lands on the tree (target=null), no reject', async ({ page }) => {
    await load(page, '?enable-tree-drop-zone=true');
    await step(page, 'start', '4');
    expect(await step(page, 'over', '2')).toEqual({ isHovered: false });
    await step(page, 'release');
    await expect.poll(() => logLines(page, LOG)).toEqual(['node-drop:4:child:null']);
  });
});

test.describe('touch: drag reject + touch-drag-delay', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', CDP_TOUCH_ONLY);
  test.use({ hasTouch: true });

  /** Put a finger on (touchstart) / lift it off (touchend) a row's pill — real touch through CDP. */
  async function touch(page: Page, type: 'touchstart' | 'touchend', path: string) {
    if (type === 'touchend') return touchDrag(page, [{ type: 'touchEnd' }]);
    await touchDrag(page, [{ type: 'touchStart', ...(await centerOf(content(page, path))) }]);
  }

  test('long-pressing a locked node fires node-drag-reject and holds the 🚫 badge until release', async ({ page }) => {
    await load(page);
    await touch(page, 'touchstart', '3');
    await expect.poll(() => logLines(page, LOG)).toContain('node-drag-reject:3');
    await expect(content(page, '3').locator('.wtv__drag-denied-badge')).toHaveCount(1);
    await touch(page, 'touchend', '3');
    await expect(content(page, '3').locator('.wtv__drag-denied-badge')).toHaveCount(0);
  });

  test('indicate-undraggable="false": node-drag-reject still fires, no badge', async ({ page }) => {
    await load(page, '?indicate-undraggable=false');
    await touch(page, 'touchstart', '3');
    await expect.poll(() => logLines(page, LOG)).toContain('node-drag-reject:3');
    await expect(content(page, '3').locator('.wtv__drag-denied-badge')).toHaveCount(0);
    await expect(content(page, '3')).not.toHaveClass(/wtv__node-content--drag-denied/);
    await touch(page, 'touchend', '3');
  });

  test('touch-drag-delay sets the long-press hold before the ghost appears', async ({ page }) => {
    await load(page, '?touch-drag-delay=900');
    await touch(page, 'touchstart', '4');
    // No ghost during the first 500 ms of the 900 ms hold …
    expect(await expectUnchanged(() => page.locator('.wtv__touch-ghost').count(), { duration: 500 })).toBe(0);
    await expect(page.locator('.wtv__touch-ghost')).toHaveCount(1, { timeout: 2000 });
    await touch(page, 'touchend', '4');
  });
});
