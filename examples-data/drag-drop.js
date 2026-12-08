// Shared data and row helpers for examples-drag-drop.html (DD01–DD13).
import { appendLogLine } from '@keenmate/web-components-devkit/examples';

/** A kit timeline line (time · name · detail), newest at the bottom; keeps the last `max` lines. */
export const logTo = (panel, max) => (name, detail, variant) => {
    appendLogLine(panel, { name, detail, variant });
    while (panel.children.length > max) panel.firstElementChild.remove();
};

/** `text (hint)` row content, like the svelte page's nodeTemplate snippets. */
export const textRow = (text, hint) => {
    const fragment = document.createDocumentFragment();
    fragment.append(text);
    if (hint) {
        const small = document.createElement('small');
        small.className = 'muted';
        small.textContent = ` ${hint}`;
        fragment.append(small);
    }
    return fragment;
};
/** `icon name` rows. */
export const iconRow = ({ node }) => textRow(`${node.data?.icon ?? ''} ${node.data?.name ?? ''}`.trim());
/** `icon name (#sortOrder)` rows. */
export const iconOrderRow = ({ node }) => textRow(`${node.data?.icon ?? ''} ${node.data?.name ?? ''}`.trim(), `(#${node.data?.sortOrder})`);

/** Items default to draggable; only an explicit isDraggable:false opts out (still a drop TARGET). */
export const isDraggableCallback = ({ node }) => node.data?.isDraggable !== false;
/** Folders accept drops, files don't. A data flag, not node.hasChildren: the callback runs while
    the data is inserted, before a parent's children are linked. */
export const isFolderCallback = ({ node }) => node.data?.isFolder === true;

// ── DD01 ────────────────────────────────────────────────────────────────────
export const sourceSeed = [
    { id: 1, path: '1', name: 'Source Folder', icon: '📁', sortOrder: 10, isFolder: true },
    { id: 2, path: '1.1', name: 'File A', icon: '📄', sortOrder: 10 },
    { id: 3, path: '1.2', name: 'File B', icon: '📄', sortOrder: 20 },
    { id: 4, path: '1.3', name: '🔒 File C (pinned)', icon: '📄', sortOrder: 30, isDraggable: false },
    { id: 5, path: '2', name: 'Another Folder', icon: '📁', sortOrder: 20, isFolder: true },
    { id: 6, path: '2.1', name: 'Document 1', icon: '📝', sortOrder: 10 },
    { id: 7, path: '2.2', name: 'Document 2', icon: '📝', sortOrder: 20 },
];

/** 10 folders × 3 subfolders × 2–3 files; every 7th item is pinned (not draggable). */
export function generateTargetNodes() {
    const nodes = [];
    let id = 1000, counter = 0;
    const pin = () => (++counter % 7 === 0 ? { isDraggable: false } : {});
    for (let i = 1; i <= 10; i++) {
        nodes.push({ id: id++, path: `${i}`, name: `Folder ${i}`, icon: '📁', sortOrder: i * 10, isFolder: true, ...pin() });
        for (let j = 1; j <= 3; j++) {
            nodes.push({ id: id++, path: `${i}.${j}`, name: `Subfolder ${i}.${j}`, icon: '📂', sortOrder: j * 10, isFolder: true, ...pin() });
            for (let k = 1; k <= 2 + (i % 2); k++) {
                nodes.push({ id: id++, path: `${i}.${j}.${k}`, name: `File ${i}.${j}.${k}`, icon: '📄', sortOrder: k * 10, ...pin() });
            }
        }
    }
    return nodes;
}

// ── DD02 ────────────────────────────────────────────────────────────────────
export const fruitSeed = [
    { id: 1, path: '1', name: 'Apple', sortOrder: 10 },
    { id: 11, path: '1.1', name: 'Apple slice 1', sortOrder: 10 },
    { id: 12, path: '1.2', name: 'Apple slice 2', sortOrder: 20 },
    { id: 2, path: '2', name: 'Banana', sortOrder: 20 },
    { id: 3, path: '3', name: 'Cherry', sortOrder: 30 },
    { id: 4, path: '4', name: 'Date', sortOrder: 40 },
    { id: 5, path: '5', name: 'Eggplant', sortOrder: 50 },
    { id: 6, path: '6', name: 'Fig', sortOrder: 60 },
];

// ── DD03 ────────────────────────────────────────────────────────────────────
export const restrictedSeed = [
    // Trash: only accepts drops as children, and is itself pinned (not draggable).
    { id: 101, path: '1', name: 'Trash (pinned)', icon: '🗑️', sortOrder: 10, allowedDropPositions: ['child'], isDraggable: false },
    { id: 102, path: '1.1', name: 'Deleted Item 1', icon: '📄', sortOrder: 10 },
    { id: 103, path: '1.2', name: 'Deleted Item 2', icon: '📄', sortOrder: 20 },
    // Regular folder: all drop positions allowed (default)
    { id: 104, path: '2', name: 'Projects', icon: '📂', sortOrder: 20 },
    { id: 105, path: '2.1', name: 'Project A', icon: '📂', sortOrder: 10 },
    { id: 106, path: '2.2', name: 'Project B', icon: '📂', sortOrder: 20 },
    // Files: only accept drops before/after (can't drop INTO a file)
    { id: 107, path: '3', name: 'Readme.md', icon: '📄', sortOrder: 30, allowedDropPositions: ['before', 'after'] },
    { id: 108, path: '4', name: 'Config.json', icon: '📄', sortOrder: 40, allowedDropPositions: ['before', 'after'] },
    // Source items to drag
    { id: 109, path: '5', name: 'Source Items', icon: '📂', sortOrder: 50 },
    { id: 110, path: '5.1', name: 'Drag me!', icon: '🔵', sortOrder: 10 },
    { id: 111, path: '5.2', name: 'Drag me too!', icon: '🟢', sortOrder: 20 },
];

// ── DD04 ────────────────────────────────────────────────────────────────────
export const taskSeed = [
    { id: 1, path: '1', name: 'Active Tasks' },
    { id: 2, path: '1.1', name: 'Release Plan [locked]' },
    { id: 3, path: '1.1.1', name: 'Critical Bug Fix [locked]' },
    { id: 4, path: '1.2', name: 'Normal Task' },
    { id: 5, path: '1.3', name: 'Low Priority' },
    { id: 6, path: '2', name: 'Archive' },
    { id: 7, path: '2.1', name: 'Old Task 1' },
    { id: 8, path: '2.2', name: 'Old Task 2' },
];

// ── DD05 ────────────────────────────────────────────────────────────────────
export const releaseSteps = [
    { id: 1, path: '1', name: 'Write changelog', sortOrder: 10 },
    { id: 2, path: '2', name: 'Bump version', sortOrder: 20 },
    { id: 3, path: '3', name: 'Run tests', sortOrder: 30 },
    { id: 4, path: '4', name: 'Tag release', sortOrder: 40 },
    { id: 5, path: '5', name: 'Publish', sortOrder: 50 },
];

// ── DD06 ────────────────────────────────────────────────────────────────────
export const guardSourceSeed = [
    { id: 601, path: '1', name: 'Documents', icon: '📁', sortOrder: 10 },
    { id: 602, path: '1.1', name: 'report.doc', icon: '📄', sortOrder: 10 },
    { id: 603, path: '1.2', name: 'memo.txt', icon: '📄', sortOrder: 20 },
    { id: 611, path: '1.3', name: 'secret.key (locked)', icon: '🔒', sortOrder: 30, locked: true },
    { id: 604, path: '2', name: 'Photos', icon: '📁', sortOrder: 20 },
    { id: 605, path: '2.1', name: 'sunset.jpg', icon: '🖼️', sortOrder: 10 },
    { id: 606, path: '2.2', name: 'beach.jpg', icon: '🖼️', sortOrder: 20 },
    { id: 607, path: '3', name: 'invoice.pdf', icon: '📄', sortOrder: 30, companion: '4' },
    { id: 608, path: '4', name: 'invoice.sig (linked)', icon: '🔗', sortOrder: 40 },
    { id: 609, path: '5', name: 'license.key (locked)', icon: '🔒', sortOrder: 50, locked: true },
    { id: 610, path: '6', name: 'system.lock (protected)', icon: '⛔', sortOrder: 60, isProtected: true },
];
export const guardDestinationSeed = [{ id: 650, path: '1', name: 'Destination', icon: '📁', sortOrder: 10 }];

// ── DD07 ────────────────────────────────────────────────────────────────────
export const leaveBehindSeed = [
    { id: 801, path: '1', name: 'Documents', icon: '📁', sortOrder: 10 },
    { id: 802, path: '1.1', name: 'report.doc', icon: '📄', sortOrder: 10 },
    { id: 803, path: '1.2', name: 'secret.key (locked)', icon: '🔒', sortOrder: 20, locked: true },
    { id: 804, path: '1.3', name: 'notes.txt', icon: '📄', sortOrder: 30 },
    { id: 805, path: '2', name: 'Archive', icon: '📂', sortOrder: 20 },
];

// ── DD08 ────────────────────────────────────────────────────────────────────
export const basketSeed = [
    { id: 703, path: '1', name: 'Apple', icon: '🍎', sortOrder: 10, kind: 'fruit' },
    { id: 704, path: '2', name: 'Carrot', icon: '🥕', sortOrder: 20, kind: 'vegetable' },
    { id: 705, path: '3', name: 'Banana', icon: '🍌', sortOrder: 30, kind: 'fruit' },
    { id: 706, path: '4', name: 'Broccoli', icon: '🥦', sortOrder: 40, kind: 'vegetable' },
    { id: 707, path: '5', name: 'Cherry', icon: '🍒', sortOrder: 50, kind: 'fruit' },
];
export const pantrySeed = [
    { id: 701, path: '1', name: 'Fruits', icon: '🍎', sortOrder: 10, kind: 'category' },
    { id: 702, path: '2', name: 'Vegetables', icon: '🥕', sortOrder: 20, kind: 'category' },
];

// ── DD09 ────────────────────────────────────────────────────────────────────
export const mailboxSeed = [
    { id: 501, path: '1', name: 'Inbox', icon: '📥', sortOrder: 10 },
    { id: 502, path: '1.1', name: 'New Message', icon: '✉️', sortOrder: 10 },
    { id: 503, path: '1.2', name: 'Newsletter', icon: '📰', sortOrder: 20 },
    { id: 504, path: '2', name: 'Archive', icon: '📦', sortOrder: 20 },
    { id: 505, path: '2.1', name: 'Old Stuff', icon: '📜', sortOrder: 10 },
    { id: 506, path: '3', name: '🔒 Drafts (pinned)', icon: '📝', sortOrder: 30, isDraggable: false },
];

// ── DD13 ────────────────────────────────────────────────────────────────────
export const inboxSeed = [
    { id: 1, path: '1', name: 'Inbox', icon: '📥', isFolder: true },
    { id: 2, path: '2', name: 'Archive', icon: '🗄️', isFolder: true },
    { id: 3, path: '2.1', name: 'old-notes.txt', icon: '📄' },
];
