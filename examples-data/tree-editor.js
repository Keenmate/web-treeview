// Shared data and helpers for examples-tree-editor.html (TE01, TE02, TE04).

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

// The node row lives in the tree's shadow root — its extra styling goes in with customStyles.
export const NODE_STYLES = `
    .te-node__type { margin-left: 0.35rem; font-size: 0.7rem; color: var(--kmwc-text-color-3); }
    .te-node__secret { margin-left: 0.35rem; padding: 0 0.3rem; border-radius: var(--kmwc-radius-sm);
        font-family: var(--kmwc-mono-font-family); font-size: 0.65rem; color: var(--kmwc-warning-color);
        background: color-mix(in srgb, var(--kmwc-warning-color) 14%, transparent); }
    .te-id { color: var(--kmwc-text-color-3); font-family: var(--kmwc-mono-font-family); }
    .te-empty { padding: 2rem; text-align: center; color: var(--kmwc-accent-color); }
    .te-empty__icon { margin: 0; font-size: 2rem; }
`;

// TE01 — a file system; some files carry a `secret` the copy redacts (a fresh array per call).
export function createEditorData() {
    return [
        { id: 1, path: '1', name: 'Root Folder', type: 'folder', icon: '📁', sortOrder: 10 },
        { id: 2, path: '1.1', name: 'Documents', type: 'folder', icon: '📂', sortOrder: 10 },
        { id: 8, path: '1.1.1', name: 'Report.pdf', type: 'file', icon: '📄', sortOrder: 10, secret: 'sk-report-001' },
        { id: 9, path: '1.1.2', name: 'Notes.txt', type: 'file', icon: '📄', sortOrder: 20 },
        { id: 10, path: '1.1.3', name: 'Budget.xlsx', type: 'file', icon: '📄', sortOrder: 30, secret: 'sk-budget-002' },
        { id: 3, path: '1.2', name: 'Images', type: 'folder', icon: '📂', sortOrder: 20 },
        { id: 11, path: '1.2.1', name: 'Vacation.jpg', type: 'image', icon: '🖼️', sortOrder: 10 },
        { id: 12, path: '1.2.2', name: 'Logo.png', type: 'image', icon: '🖼️', sortOrder: 20 },
        { id: 13, path: '1.2.3', name: 'Screenshot.png', type: 'image', icon: '🖼️', sortOrder: 30 },
        { id: 4, path: '1.3', name: 'Music', type: 'folder', icon: '📂', sortOrder: 30 },
        { id: 14, path: '1.3.1', name: 'Chill Mix.mp3', type: 'audio', icon: '🎵', sortOrder: 10 },
        { id: 15, path: '1.3.2', name: 'Focus.mp3', type: 'audio', icon: '🎵', sortOrder: 20 },
        { id: 5, path: '2', name: 'Projects', type: 'folder', icon: '📁', sortOrder: 20 },
        { id: 6, path: '2.1', name: 'Web App', type: 'folder', icon: '📂', sortOrder: 10 },
        { id: 16, path: '2.1.1', name: 'index.html', type: 'file', icon: '📄', sortOrder: 10, secret: 'sk-index-003' },
        { id: 17, path: '2.1.2', name: 'styles.css', type: 'file', icon: '📄', sortOrder: 20 },
        { id: 18, path: '2.1.3', name: 'app.js', type: 'file', icon: '📄', sortOrder: 30 },
        { id: 7, path: '2.2', name: 'Mobile App', type: 'folder', icon: '📂', sortOrder: 20 },
        { id: 19, path: '2.2.1', name: 'Main.swift', type: 'file', icon: '📄', sortOrder: 10 },
        { id: 20, path: '2.2.2', name: 'icon.png', type: 'image', icon: '🖼️', sortOrder: 20 },
    ];
}

// TE04 — the shared source tree every scenario drags from.
export const scenarioSourceData = [
    { id: 1, path: '1', name: 'Documents', icon: '📁', sortOrder: 10 },
    { id: 2, path: '1.1', name: 'Report.pdf', icon: '📄', sortOrder: 10 },
    { id: 3, path: '1.2', name: 'Presentation.pptx', icon: '📊', sortOrder: 20 },
    { id: 4, path: '1.3', name: 'Notes', icon: '📁', sortOrder: 30 },
    { id: 5, path: '1.3.1', name: 'Meeting Notes.txt', icon: '📝', sortOrder: 10 },
    { id: 6, path: '1.3.2', name: 'Ideas.txt', icon: '📝', sortOrder: 20 },
    { id: 7, path: '2', name: 'Images', icon: '📁', sortOrder: 20 },
    { id: 8, path: '2.1', name: 'Photo.jpg', icon: '🖼️', sortOrder: 10 },
    { id: 9, path: '2.2', name: 'Screenshot.png', icon: '🖼️', sortOrder: 20 },
    { id: 10, path: '3', name: 'Music', icon: '📁', sortOrder: 30 },
    { id: 11, path: '3.1', name: 'Song.mp3', icon: '🎵', sortOrder: 10 },
];

// TE04 — the seed of scenarios A–C (a fresh array per call: the scenarios mutate it).
export function createProjectsData() {
    return [
        { id: 100, path: '1', name: 'Projects', icon: '📁', sortOrder: 10 },
        { id: 101, path: '1.1', name: 'Project Alpha', icon: '📁', sortOrder: 10 },
        { id: 102, path: '1.1.1', name: 'Specs.doc', icon: '📄', sortOrder: 10 },
        { id: 103, path: '1.1.2', name: 'Design.fig', icon: '🎨', sortOrder: 20 },
        { id: 104, path: '1.2', name: 'Project Beta', icon: '📁', sortOrder: 20 },
        { id: 105, path: '1.2.1', name: 'README.md', icon: '📄', sortOrder: 10 },
        { id: 106, path: '2', name: 'Archive', icon: '📁', sortOrder: 20 },
        { id: 107, path: '2.1', name: 'Old Files', icon: '📁', sortOrder: 10 },
        { id: 108, path: '2.1.1', name: 'Legacy.zip', icon: '📦', sortOrder: 10 },
    ];
}
