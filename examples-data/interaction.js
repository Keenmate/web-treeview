// Shared data for examples-interaction.html — the same file tree as svelte-treeview's /examples/interaction.
export const fileTree = [
    { id: 1, path: '1', name: 'src' },
    { id: 2, path: '1.1', name: 'components' },
    { id: 3, path: '1.1.1', name: 'Button.tsx' },
    { id: 4, path: '1.1.2', name: 'Input.tsx' },
    { id: 5, path: '1.1.3', name: 'Modal.tsx' },
    { id: 6, path: '1.2', name: 'pages' },
    { id: 7, path: '1.2.1', name: 'Home.tsx' },
    { id: 8, path: '1.2.2', name: 'About.tsx' },
    { id: 9, path: '1.2.3', name: 'Settings.tsx' },
    { id: 10, path: '1.3', name: 'utils' },
    { id: 11, path: '1.3.1', name: 'helpers.ts' },
    { id: 12, path: '1.3.2', name: 'constants.ts' },
    { id: 13, path: '2', name: 'public' },
    { id: 14, path: '2.1', name: 'index.html' },
    { id: 15, path: '2.2', name: 'favicon.ico' },
    { id: 16, path: '3', name: 'package.json' },
    { id: 17, path: '4', name: 'tsconfig.json' },
    { id: 18, path: '5', name: 'README.md' },
];

// IN05 — the clipboard's source and target trees.
export const sourceTree = [
    { id: 101, path: '1', name: 'Documents' },
    { id: 102, path: '1.1', name: 'Reports' },
    { id: 103, path: '1.1.1', name: 'Q1 Report.pdf' },
    { id: 104, path: '1.1.2', name: 'Q2 Report.pdf' },
    { id: 105, path: '1.2', name: 'Presentations' },
    { id: 106, path: '1.2.1', name: 'Kickoff.pptx' },
    { id: 107, path: '1.2.2', name: 'Review.pptx' },
    { id: 108, path: '2', name: 'Images' },
    { id: 109, path: '2.1', name: 'logo.png' },
    { id: 110, path: '2.2', name: 'banner.jpg' },
];

export const targetTree = [
    { id: 201, path: '1', name: 'Inbox' },
    { id: 202, path: '1.1', name: 'Unread' },
    { id: 203, path: '2', name: 'Archive' },
    { id: 204, path: '2.1', name: '2025' },
    { id: 205, path: '3', name: 'Trash' },
];

/** A fresh copy of the file tree, for a tree whose state calls change its nodes. */
export const getFileTreeCopy = () => structuredClone(fileTree);
