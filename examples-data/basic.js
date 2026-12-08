// Shared data for examples-basic.html — the same data as svelte-treeview's /examples/basic.

// One dataset drives most sections of the page.
export const sampleData = [
    { id: 1, path: '1', name: 'Documents', icon: '📁' },
    { id: 2, path: '1.1', name: 'Work', icon: '💼' },
    { id: 3, path: '1.1.1', name: 'Reports', icon: '📊' },
    { id: 4, path: '1.1.2', name: 'Presentations', icon: '📽️' },
    { id: 5, path: '1.2', name: 'Personal', icon: '🏠' },
    { id: 6, path: '1.2.1', name: 'Photos', icon: '📷' },
    { id: 7, path: '1.2.2', name: 'Music', icon: '🎵' },
    { id: 8, path: '1.2.3', name: 'Videos', icon: '🎬' },
    { id: 9, path: '2', name: 'Downloads', icon: '⬇️' },
    { id: 10, path: '2.1', name: 'Software', icon: '💿' },
    { id: 11, path: '2.2', name: 'Media', icon: '🎞️' },
    { id: 12, path: '3', name: 'Projects', icon: '🚀' },
    { id: 13, path: '3.1', name: 'Web App', icon: '🌐' },
    { id: 14, path: '3.1.1', name: 'Frontend', icon: '🎨' },
    { id: 15, path: '3.1.2', name: 'Backend', icon: '⚙️' },
    { id: 16, path: '3.2', name: 'Mobile App', icon: '📱' },
];

// BU02 — four levels deep, so every expand-level step shows.
export const orgChart = [
    { id: 1, path: '1', name: 'CEO - Alice' },
    { id: 2, path: '1.1', name: 'CTO - Bob' },
    { id: 3, path: '1.1.1', name: 'Dev Lead - Charlie' },
    { id: 4, path: '1.1.1.1', name: 'Frontend Dev - Dave' },
    { id: 5, path: '1.1.1.2', name: 'Backend Dev - Eve' },
    { id: 6, path: '1.1.1.3', name: 'DevOps - Frank' },
    { id: 7, path: '1.1.2', name: 'QA Lead - Grace' },
    { id: 8, path: '1.1.2.1', name: 'QA Engineer - Hank' },
    { id: 9, path: '1.2', name: 'CFO - Ivy' },
    { id: 10, path: '1.2.1', name: 'Accountant - Jack' },
    { id: 11, path: '1.2.2', name: 'Financial Analyst - Kim' },
    { id: 12, path: '1.3', name: 'COO - Leo' },
    { id: 13, path: '1.3.1', name: 'HR Manager - Mia' },
    { id: 14, path: '1.3.2', name: 'Office Manager - Noah' },
];

// BU04 — your own property names.
export const categories = [
    { categoryId: 1, categoryPath: '1', label: 'Electronics' },
    { categoryId: 2, categoryPath: '1.1', label: 'Phones' },
    { categoryId: 3, categoryPath: '1.1.1', label: 'Smartphones' },
    { categoryId: 4, categoryPath: '1.1.2', label: 'Feature Phones' },
    { categoryId: 5, categoryPath: '1.2', label: 'Laptops' },
    { categoryId: 6, categoryPath: '1.2.1', label: 'Gaming Laptops' },
    { categoryId: 7, categoryPath: '1.2.2', label: 'Ultrabooks' },
    { categoryId: 8, categoryPath: '1.3', label: 'Tablets' },
    { categoryId: 9, categoryPath: '2', label: 'Clothing' },
    { categoryId: 10, categoryPath: '2.1', label: 'Men' },
    { categoryId: 11, categoryPath: '2.1.1', label: 'Shirts' },
    { categoryId: 12, categoryPath: '2.1.2', label: 'Pants' },
    { categoryId: 13, categoryPath: '2.2', label: 'Women' },
    { categoryId: 14, categoryPath: '2.2.1', label: 'Dresses' },
    { categoryId: 15, categoryPath: '2.2.2', label: 'Skirts' },
    { categoryId: 16, categoryPath: '3', label: 'Books' },
    { categoryId: 17, categoryPath: '3.1', label: 'Fiction' },
    { categoryId: 18, categoryPath: '3.2', label: 'Non-Fiction' },
];

// BU12 — a large generated dataset: up to 20 branches, up to 50 items each, details below them.
export function generateLargeTree(count) {
    const data = [];
    let id = 1;
    const topLevelCount = Math.min(count, 20);
    const perBranch = Math.floor(count / topLevelCount);

    for (let i = 1; i <= topLevelCount; i++) {
        data.push({ id: id++, path: `${i}`, name: `Branch ${i}` });
        const childCount = Math.min(perBranch, 50);
        for (let j = 1; j <= childCount; j++) {
            data.push({ id: id++, path: `${i}.${j}`, name: `Item ${i}.${j}` });
            const subCount = Math.floor((count - topLevelCount * childCount) / (topLevelCount * childCount));
            for (let k = 1; k <= Math.min(subCount, 10); k++) {
                data.push({ id: id++, path: `${i}.${j}.${k}`, name: `Detail ${i}.${j}.${k}` });
                if (id > count) break;
            }
            if (id > count) break;
        }
        if (id > count) break;
    }
    return data;
}
