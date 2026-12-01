import { test, expect, type Page, type Locator, loadFixture, getRecordedTimeline, setProperty } from './fixtures';

/**
 * enable-external-drop (/test/external-drop.html; svelte-treeview has the same spec): native drops
 * from OUTSIDE the tree. Chromium builds a real DataTransfer (text, a link, a File) and the test
 * dispatches dragover / drop at a point of a row — what a drag from the desktop or another page does.
 * The page records `#tree`'s `external-drop` events and `#empty`'s `onExternalDrop` calls.
 */

const PAGE = 'external-drop';

const tree = (page: Page) => page.locator('#tree');
const row = (page: Page, path: string) =>
  tree(page).locator(`.wtv__node[data-tree-path="${path}"] > .wtv__node-row .wtv__node-content`).first();
/** Every drop the page recorded, in order: the event's detail or the twin call's argument. */
const drops = async (page: Page) =>
  (await getRecordedTimeline(page)).map((entry: any) => (entry.kind === 'event' ? entry.detail : entry.args[0]));
const setFilesOnly = (page: Page, isFilesOnly: boolean) =>
  page.evaluate((v) => { (window as any).fixture.isFilesOnly = v; }, isFilesOnly);

type Payload = { text?: string; uri?: string; file?: { name: string; body: string } };

/** Dispatch a native drag at (x-fraction, y-fraction) of `target` (through shadow roots); returns
 *  whether the tree accepted it (dragover's defaultPrevented). `drop` also dispatches the drop. */
async function nativeDrag(target: Locator, fx: number, fy: number, payload: Payload, drop: boolean) {
  const box = (await target.boundingBox())!;
  const x = box.x + box.width * fx;
  const y = box.y + box.height * fy;
  return target.page().evaluate(
    ({ x, y, payload, drop }) => {
      const dt = new DataTransfer();
      if (payload.text) dt.setData('text/plain', payload.text);
      if (payload.uri) dt.setData('text/uri-list', payload.uri);
      if (payload.file) dt.items.add(new File([payload.file.body], payload.file.name, { type: 'text/plain' }));
      let el = document.elementFromPoint(x, y)!;
      while (el.shadowRoot) {
        const inner = el.shadowRoot.elementFromPoint(x, y);
        if (!inner || inner === el) break;
        el = inner;
      }
      const init = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, dataTransfer: dt };
      el.dispatchEvent(new DragEvent('dragenter', init));
      const over = new DragEvent('dragover', init);
      el.dispatchEvent(over);
      if (drop && over.defaultPrevented) el.dispatchEvent(new DragEvent('drop', init));
      return over.defaultPrevented;
    },
    { x, y, payload, drop }
  );
}

test.beforeEach(async ({ page }) => {
  await loadFixture(page, PAGE);
});

test('a text + link drop on a folder lands as its child: external-drop gets target, position and the data', async ({ page }) => {
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { text: 'hello', uri: 'https://keenmate.com' }, true)).toBe(true);
  expect(await drops(page)).toEqual([
    {
      target: '1',
      targetName: 'Folder',
      position: 'child',
      types: ['text/plain', 'text/uri-list'],
      files: [],
      data: { 'text/plain': 'hello', 'text/uri-list': 'https://keenmate.com' },
    },
  ]);
  // the library inserts nothing
  await expect(tree(page).locator('.wtv__node')).toHaveCount(4);
});

test('a dropped file arrives as a File; dragover shows the drop glow, leaving clears it', async ({ page }) => {
  expect(await nativeDrag(row(page, '1.1'), 0.8, 0.5, { file: { name: 'notes.txt', body: 'abc' } }, false)).toBe(true);
  await expect(row(page, '1.1')).toHaveClass(/wtv__node-content--glow-child/);
  await tree(page).evaluate((el: any) =>
    el.shadowRoot.querySelector('.wtv__container').dispatchEvent(new DragEvent('dragleave', { bubbles: true, relatedTarget: document.body }))
  );
  await expect(row(page, '1.1')).not.toHaveClass(/wtv__node-content--glow/);

  await nativeDrag(row(page, '1.1'), 0.8, 0.5, { file: { name: 'notes.txt', body: 'abc' } }, true);
  const [d] = await drops(page);
  expect(d).toMatchObject({ target: '1.1', position: 'child', types: ['Files'], files: ['notes.txt:3'] });
  await expect(row(page, '1.1')).not.toHaveClass(/wtv__node-content--glow/);
});

test("a node's allowed positions apply: a file row takes only before / after", async ({ page }) => {
  await nativeDrag(row(page, '2'), 0.8, 0.8, { text: 'x' }, true); // right side, low = child on a folder, after here
  await nativeDrag(row(page, '2'), 0.2, 0.1, { text: 'y' }, true); // top edge = before
  const d = await drops(page);
  expect(d.map((x: any) => `${x.target}:${x.position}`)).toEqual(['2:after', '2:before']);
});

test('a node that refuses drops is not a target; an empty tree / empty area lands at the root (the onExternalDrop twin)', async ({ page }) => {
  expect(await nativeDrag(row(page, '3'), 0.5, 0.5, { text: 'no' }, true)).toBe(false);
  expect(await nativeDrag(page.locator('#empty'), 0.5, 0.5, { text: 'root' }, true)).toBe(true);
  expect(await drops(page)).toEqual([
    expect.objectContaining({ target: null, targetName: null, position: 'child', data: { 'text/plain': 'root' } }),
  ]);
});

test('getIsExternalDropAllowedCallback gates by type; disabled and drag-drop-mode="none" refuse', async ({ page }) => {
  await setFilesOnly(page, true);
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { text: 'text only' }, true)).toBe(false);
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { file: { name: 'a.txt', body: 'a' } }, true)).toBe(true);
  await setFilesOnly(page, false);

  await setProperty(tree(page), 'isDisabled', true);
  await expect(tree(page).locator('.wtv__container')).toHaveClass(/wtv__container--disabled/);
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { text: 'x' }, true)).toBe(false);
  await setProperty(tree(page), 'isDisabled', false);

  await setProperty(tree(page), 'dragDropMode', 'none');
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { text: 'x' }, true)).toBe(false);

  expect((await drops(page)).map((x: any) => x.files)).toEqual([['a.txt:1']]);
});

test('floating drop zones: the pads show over the hovered row and a drop on a pad takes its position', async ({ page }) => {
  await setProperty(tree(page), 'dropZoneMode', 'floating');
  expect(await nativeDrag(row(page, '1'), 0.8, 0.5, { text: 'pad' }, false)).toBe(true);
  const pad = page.locator('.wtv__drop-zone--after').first();
  await expect(pad).toBeVisible();
  expect(await nativeDrag(pad, 0.5, 0.5, { text: 'pad' }, true)).toBe(true);
  expect((await drops(page)).map((x: any) => `${x.target}:${x.position}`)).toEqual(['1:after']);
  await expect(pad).toHaveCount(0);
});
