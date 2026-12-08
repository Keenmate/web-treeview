// Shared data for examples-icons.html (IC01–IC05): one Twin Peaks tree with an icon of each kind per node.
export const twinPeaks = [
    { id: 1, path: '1', name: 'Twin Peaks', icon: 'fa-solid fa-sitemap', emoji: '🗂️', lucide: 'lucide-map-pin', color: '#7c3aed' },
    { id: 2, path: '1.1', name: "Sheriff's Department", icon: 'fa-solid fa-building', emoji: '🏢', lucide: 'lucide-shield', color: '#2563eb' },
    { id: 3, path: '1.1.1', name: 'Sheriff Harry S. Truman', icon: 'fa-solid fa-user-tie', emoji: '👔', lucide: 'lucide-user-star', color: '#059669' },
    { id: 4, path: '1.1.1.1', name: 'Deputy Tommy "Hawk" Hill', icon: 'fa-solid fa-user', emoji: '👤', lucide: 'lucide-user' },
    { id: 5, path: '1.1.1.2', name: 'Deputy Andy Brennan', icon: 'fa-solid fa-user', emoji: '👤', lucide: 'lucide-user' },
    { id: 6, path: '1.2', name: 'Double R Diner', icon: 'fa-solid fa-store', emoji: '🏬', lucide: 'lucide-coffee', color: '#d97706' },
    { id: 7, path: '1.2.1', name: 'Norma Jennings', icon: 'fa-solid fa-user', emoji: '👤', lucide: 'lucide-user' },
];

// Lucide icon inner markup (from the pure-admin icon library), wrapped by lucideSvg() in an
// <svg stroke="currentColor"> so it takes the node's icon colour.
const LUCIDE = {
    'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    'user-star': '<path d="M16.051 12.616a1 1 0 0 1 1.909.024l.737 1.452a1 1 0 0 0 .737.535l1.634.256a1 1 0 0 1 .588 1.806l-1.172 1.168a1 1 0 0 0-.282.866l.259 1.613a1 1 0 0 1-1.541 1.134l-1.465-.75a1 1 0 0 0-.912 0l-1.465.75a1 1 0 0 1-1.539-1.133l.258-1.613a1 1 0 0 0-.282-.866l-1.156-1.153a1 1 0 0 1 .572-1.822l1.633-.256a1 1 0 0 0 .737-.535z"/><path d="M8 15H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/>',
    'coffee': '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
    'user': '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
};

export const lucideSvg = (key) =>
    `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${LUCIDE[key] ?? ''}</svg>`;
