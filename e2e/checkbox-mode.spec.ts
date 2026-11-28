import { test, expect, Page, Locator, loadFixture } from './fixtures';

/**
 * Regression for switching checkboxMode at runtime on /test/checkbox-mode.html.
 *
 * Bug (ported from svelte-treeview): in cascade mode a partially-selected parent
 * renders indeterminate ([-]). Switching to independent left it stuck at [-].
 *
 * Two-part fix: (1) the controller reconcile (_reconcileVisualStatesForMode)
 * promotes indeterminate→checked into `_checkedPaths`; (2) because every config
 * change re-inserts the data (fresh node objects), `_restoreRuntimeChecked()`
 * re-applies the surviving `_checkedPaths` onto the fresh nodes and recomputes
 * visualState after every insertArray. The renderer reads `checked` straight from
 * `snapshot.allCheckedPaths` (web-grid-style state-off-nodes), so selection is
 * rebuild-proof and the mode switch sticks.
 */

const PAGE = 'checkbox-mode';

function tree(page: Page) {
  return page.locator('.wtv__container').first();
}
// The checkbox is now a single styled <input class="wtv__checkbox"> — the input IS
// the box, so checkbox and checkboxInput resolve to the same element. Indeterminate
// is a modifier class + aria-checked="mixed" (NOT the native .indeterminate prop) so
// it survives the diff reconciler + virtual scroll.
function checkbox(page: Page, path: string): Locator {
  return tree(page).locator(`.wtv__node[data-tree-path="${path}"] .wtv__checkbox`).first();
}
function checkboxInput(page: Page, path: string): Locator {
  return checkbox(page, path);
}
function isIndeterminate(input: Locator): Promise<boolean> {
  return input.evaluate((el) => el.classList.contains('wtv__checkbox--indeterminate'));
}

test.describe('Checkbox mode switch', () => {
  test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    await expect(page.locator('.wtv__node').first()).toBeVisible();
    await expect(page.getByTestId('mode')).toHaveText('cascade');
  });

  test('indeterminate parent becomes CHECKED (not stuck at [-]) when switching cascade → independent', async ({ page }) => {
    // Cascade: check one child of Documents (1) so the parent goes indeterminate.
    await checkbox(page, '1.1').click();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
    await expect(checkboxInput(page, '1')).not.toBeChecked();

    // Switch to independent mode (via the attribute → setOptions path).
    await page.getByTestId('mode-independent').click();
    await expect(page.getByTestId('mode')).toHaveText('independent');

    // The parent must LEAVE indeterminate and land fully checked.
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(false);
    await expect(checkboxInput(page, '1')).toBeChecked();
    await expect(page.getByTestId('selection')).toContainText('1');
    // The still-checked child stays checked; the untouched sibling stays clear.
    await expect(checkboxInput(page, '1.1')).toBeChecked();
    await expect(checkboxInput(page, '1.2')).not.toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1.2'))).toBe(false);
  });

  test('switching independent → cascade re-derives the parent dash', async ({ page }) => {
    await page.getByTestId('mode-independent').click();
    await checkbox(page, '1.1').click();

    // Independent: parent stays unchecked, no dash.
    await expect(checkboxInput(page, '1')).not.toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(false);

    // Switch to cascade — parent now shows indeterminate from its one checked child.
    await page.getByTestId('mode-cascade').click();
    await expect(page.getByTestId('mode')).toHaveText('cascade');
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
  });
});

// Tree that STARTS independent, then switches to cascade at runtime (svelte-treeview
// rc16 regression: its rows never received the runtime checkboxMode change).
test('a tree that STARTS independent shows the [-] dash after a runtime switch to cascade', async ({ page }) => {
  await loadFixture(page, `${PAGE}?mode=independent`);
  await expect(page.locator('.wtv__node').first()).toBeVisible();
  await expect(page.getByTestId('mode')).toHaveText('independent');

  await checkbox(page, '1.1').click();
  await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(false);

  await page.getByTestId('mode-cascade').click();
  await expect(page.getByTestId('mode')).toHaveText('cascade');
  await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
  await expect(checkboxInput(page, '1')).not.toBeChecked();
});

// Filter 'resume' → Documents (1) shows only Resume (1.1); Cover Letter (1.2) hidden.
test.describe('Cascade checkboxes while filtered', () => {
  test.beforeEach(async ({ page }) => {
    await loadFixture(page, PAGE);
    await expect(page.locator('.wtv__node').first()).toBeVisible();
    await expect(page.getByTestId('mode')).toHaveText('cascade');
    await page.getByTestId('filter-resume').click();
    await expect(tree(page).locator('.wtv__node[data-tree-path="1.2"]')).toHaveCount(0);
  });

  test('checking a filtered match cascades against the REAL children, not the visible subset', async ({ page }) => {
    await checkbox(page, '1.1').click();
    // Documents must be indeterminate (Cover Letter is unchecked), NOT fully checked.
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
    await expect(checkboxInput(page, '1')).not.toBeChecked();
    await expect(page.getByTestId('selection')).toHaveText('1.1');

    // The check made while filtered survives clearing the filter.
    await page.getByTestId('filter-clear').click();
    await expect(checkboxInput(page, '1.2')).toBeVisible();
    await expect(checkboxInput(page, '1.1')).toBeChecked();
    await expect(checkboxInput(page, '1.2')).not.toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
  });

  test('clicking a filtered PARENT checks only its visible matches; a second click unchecks them', async ({ page }) => {
    await checkbox(page, '1').click();
    await expect(checkboxInput(page, '1.1')).toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
    await expect(page.getByTestId('selection')).toHaveText('1.1');

    // Second click: every visible descendant is checked → unchecks them (not stuck at [-]).
    await checkbox(page, '1').click();
    await expect(checkboxInput(page, '1.1')).not.toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(false);
    await expect(page.getByTestId('selection')).toHaveText('');

    // Check again, clear the filter: Cover Letter was never touched.
    await checkbox(page, '1').click();
    await page.getByTestId('filter-clear').click();
    await expect(checkboxInput(page, '1.2')).toBeVisible();
    await expect(checkboxInput(page, '1.1')).toBeChecked();
    await expect(checkboxInput(page, '1.2')).not.toBeChecked();
    await expect.poll(() => isIndeterminate(checkboxInput(page, '1'))).toBe(true);
    await expect(page.getByTestId('selection')).toHaveText('1.1');
  });
});
