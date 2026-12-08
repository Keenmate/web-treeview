// Shared data for examples-custom-layout.html. CL06 / CL07 read their own JSON datasets
// (windows-explorer.json, notepadpp.json).

/** CL01 — a small project, with file sizes. */
export const fileTree = [
    { id: 1, path: '1', name: 'src', size: '' },
    { id: 2, path: '1.1', name: 'index.ts', size: '2.4 KB' },
    { id: 3, path: '1.2', name: 'app.tsx', size: '5.1 KB' },
    { id: 4, path: '1.3', name: 'styles.css', size: '1.8 KB' },
    { id: 5, path: '1.4', name: 'utils.ts', size: '3.2 KB' },
    { id: 6, path: '2', name: 'tests', size: '' },
    { id: 7, path: '2.1', name: 'app.test.ts', size: '4.5 KB' },
    { id: 8, path: '2.2', name: 'utils.test.ts', size: '2.1 KB' },
    { id: 9, path: '3', name: 'package.json', size: '0.8 KB' },
    { id: 10, path: '4', name: 'README.md', size: '1.2 KB' },
];

/** CL02 — the same kind of project, with a git status per file. */
export const gitTree = [
    { id: 1, path: '1', name: 'src', status: null },
    { id: 2, path: '1.1', name: 'index.ts', status: 'modified' },
    { id: 3, path: '1.2', name: 'app.tsx', status: null },
    { id: 4, path: '1.3', name: 'new-feature.ts', status: 'new' },
    { id: 5, path: '1.4', name: 'deprecated.ts', status: 'deleted' },
    { id: 6, path: '2', name: 'config', status: null },
    { id: 7, path: '2.1', name: 'settings.json', status: 'modified' },
    { id: 8, path: '2.2', name: 'env.local', status: 'new' },
    { id: 9, path: '3', name: 'package.json', status: 'modified' },
];

/** CL03–CL05 — three folders with a few files each. */
export const menuTree = [
    { id: 1, path: '1', name: 'Documents' },
    { id: 2, path: '1.1', name: 'Report.pdf' },
    { id: 3, path: '1.2', name: 'Presentation.pptx' },
    { id: 4, path: '1.3', name: 'Notes.txt' },
    { id: 5, path: '2', name: 'Images' },
    { id: 6, path: '2.1', name: 'photo.jpg' },
    { id: 7, path: '2.2', name: 'logo.png' },
    { id: 8, path: '3', name: 'Downloads' },
    { id: 9, path: '3.1', name: 'installer.exe' },
    { id: 10, path: '3.2', name: 'archive.zip' },
];

const FILE_ICONS = {
    ts: '📜', tsx: '⚛️', js: '🟨', css: '🎨',
    json: '⚙️', md: '📖', html: '🌐',
    pdf: '📄', pptx: '📊', txt: '📝',
    jpg: '🖼️', png: '🖼️', exe: '📦', zip: '🗜️',
};

/** An emoji for a file name by its extension; a folder (no extension) gets 📁. */
export function getFileIcon(name) {
    const parts = name.split('.');
    const extension = parts.length > 1 ? parts.pop() : null;
    return extension ? (FILE_ICONS[extension] || '📄') : '📁';
}

/** CL08 / CL09 — folders with an icon, a size and an order. */
export const sampleData = [
    { id: 1, path: '1', name: 'Documents', icon: '📁', size: '2.4 GB', order: 10 },
    { id: 2, path: '1.1', name: 'Work', icon: '💼', size: '1.1 GB', order: 10 },
    { id: 3, path: '1.1.1', name: 'Reports', icon: '📊', size: '340 MB', order: 10 },
    { id: 4, path: '1.1.2', name: 'Presentations', icon: '📽️', size: '780 MB', order: 20 },
    { id: 5, path: '1.2', name: 'Personal', icon: '🏠', size: '1.3 GB', order: 20 },
    { id: 6, path: '1.2.1', name: 'Photos', icon: '📷', size: '950 MB', order: 10 },
    { id: 7, path: '1.2.2', name: 'Music', icon: '🎵', size: '380 MB', order: 20 },
    { id: 8, path: '2', name: 'Downloads', icon: '⬇️', size: '5.1 GB', order: 20 },
    { id: 9, path: '2.1', name: 'Software', icon: '💿', size: '3.2 GB', order: 10 },
    { id: 10, path: '2.2', name: 'Media', icon: '🎬', size: '1.9 GB', order: 20 },
    { id: 11, path: '3', name: 'Projects', icon: '🚀', size: '890 MB', order: 30 },
    { id: 12, path: '3.1', name: 'Web App', icon: '🌐', size: '540 MB', order: 10 },
    { id: 13, path: '3.1.1', name: 'Frontend', icon: '🎨', size: '210 MB', order: 10 },
    { id: 14, path: '3.1.2', name: 'Backend', icon: '⚙️', size: '330 MB', order: 20 },
    { id: 15, path: '3.2', name: 'Mobile App', icon: '📱', size: '350 MB', order: 20 },
];
