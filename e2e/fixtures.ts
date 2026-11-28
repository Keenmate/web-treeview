/**
 * The suite's base test (rulebook testing.md): the devkit's — page-error guard, console capture,
 * fixed-clock option — plus this repo's helpers. Specs import `test` / `expect` from here.
 */
import { test as base } from '@keenmate/web-components-devkit/playwright';
import type { CDPSession, Locator, Page } from '@playwright/test';

export * from '@keenmate/web-components-devkit/playwright';

export const test = base.extend<{}>({
    // WebKit only: a browser notice, not an exception, when a resize observed by a ResizeObserver
    // lands in the same frame (the custom-styles `@import` test's stylesheet finishing its load).
    // Chromium / Firefox keep reporting it, so a real ResizeObserver feedback loop in the tree
    // still fails the suite there.
    ignoredPageErrors: async ({ browserName }, use) => {
        await use(browserName === 'webkit' ? [/^ResizeObserver loop/] : []);
    },
});

export * from './helpers';

/**
 * Engine gaps in the test harness (not in the tree). Touch drags: real touch input through CDP
 * (`touchDrag`), so those run in Chromium only — `browserName !== 'chromium'`. (Mouse drags are
 * pointer events since 2026-11-22, so the old WebKit "no HTML5 drop" skip is gone.)
 */
export const CDP_TOUCH_ONLY =
    'Touch drags are real touch input through CDP Input.dispatchTouchEvent (core createPointerDrag listens to pointer events), which only Chromium has';

/** One step of a CDP touch gesture: a viewport point (none for touchEnd). */
export interface TouchStep { type: 'touchStart' | 'touchMove' | 'touchEnd'; x?: number; y?: number }

/** Real touch input through CDP (Playwright has no touch drag): the browser turns it into pointer +
 *  touch events, as on a phone. Chromium only (`CDP_TOUCH_ONLY`). */
export async function touchDrag(page: Page, steps: TouchStep[]): Promise<void> {
    // One session per page: the touch in progress lives in the session, so a gesture can be split
    // across calls (touchStart, assert, touchMove, assert, touchEnd).
    let cdp = touchSessions.get(page);
    if (!cdp) touchSessions.set(page, (cdp = await page.context().newCDPSession(page)));
    for (const s of steps) {
        await cdp.send('Input.dispatchTouchEvent', { type: s.type, touchPoints: s.type === 'touchEnd' ? [] : [{ x: s.x!, y: s.y! }] });
        // One rendered frame per step, like a finger: the browser dispatches each move on its own.
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    }
}
const touchSessions = new WeakMap<Page, CDPSession>();

/** The viewport centre of a locator (for `touchDrag`). */
export async function centerOf(locator: Locator): Promise<{ x: number; y: number }> {
    const b = (await locator.boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
