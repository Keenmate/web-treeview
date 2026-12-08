// Shared data and helpers for examples-responsive.html (RS01–RS03).
// The full ISCO-08 occupation classification (619 groups): 10 major → 43 sub-major →
// 130 minor → 436 unit. Same dataset as svelte-treeview's page and web-multiselect's TR09.
import isco08 from './isco08.json';

export const iscoNodes = isco08;

// Siblings at every level share a fixed digit-count, so a plain path compare sorts correctly.
export const sortByPath = ({ nodes }) => [...nodes].sort((a, b) => a.path.localeCompare(b.path));

export const createSpan = (className, text) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = text;
    return span;
};

// The rows renderNodeCallback draws live in the tree's shadow root, so page CSS can't reach
// them — their rules go in through getCustomStylesCallback. The kit's --kmwc-* tokens inherit
// into the shadow root, so the chips follow the page theme.
export const ISCO_ROW_CSS = `
    .isco-row { display: inline-flex; align-items: baseline; gap: 0.5rem; min-width: 0; }
    .isco-code {
        flex: none;
        font-family: var(--kmwc-mono-font-family);
        font-size: 0.72rem;
        color: var(--kmwc-text-color-on-accent);
        background: var(--kmwc-accent-color);
        border-radius: 4px;
        padding: 0.05rem 0.4rem;
    }
    .isco-label { min-width: 0; }
    /* A small per-row device badge (RS01) — driven by ctx.deviceClass. */
    .dev-badge {
        --tone: var(--kmwc-success-color);
        flex: none;
        font-size: 0.62rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        border-radius: 4px;
        padding: 0.02rem 0.3rem;
        color: var(--tone);
        background: color-mix(in srgb, var(--tone) 16%, transparent);
    }
    .dev-badge.mobile { --tone: var(--kmwc-danger-color); }
    .dev-badge.tablet { --tone: var(--kmwc-warning-color); }
    /* RS01: the container-resize handler flips this class, which adapts the rows to a tight box. */
    :host(.compact) { --wtv-indent-size: 0.45rem; font-size: 0.85rem; }
    :host(.compact) .isco-code { display: none; }
`;
