// Shared data for examples-data.html (= svelte-treeview's /examples/data).

// DS01, DS02 — the smallest tree: a root, two children, a grandchild.
export const simpleTree = [
    { id: 1, path: '1', name: 'Root' },
    { id: 2, path: '1.1', name: 'Child 1' },
    { id: 3, path: '1.2', name: 'Child 2' },
    { id: 4, path: '1.1.1', name: 'Grandchild' },
];

// DS05, DS08 — a small org chart (a fresh copy per call: the branch operations mutate it).
export function createOrgChart() {
    return [
        { id: 1, path: '1', name: 'Company' },
        { id: 2, path: '1.1', name: 'Engineering' },
        { id: 3, path: '1.1.1', name: 'Frontend' },
        { id: 4, path: '1.1.2', name: 'Backend' },
        { id: 5, path: '1.2', name: 'Design' },
        { id: 6, path: '1.2.1', name: 'UX' },
        { id: 7, path: '1.2.2', name: 'Visual' },
        { id: 8, path: '2', name: 'Operations' },
        { id: 9, path: '2.1', name: 'HR' },
        { id: 10, path: '2.2', name: 'Finance' },
        { id: 11, path: '3', name: 'Sales' },
        { id: 12, path: '3.1', name: 'Enterprise' },
        { id: 13, path: '3.2', name: 'SMB' },
    ];
}

// DS06 — the org chart with people, icons and a sibling order.
export function createOrgData() {
    return [
        { id: 1, path: '1', name: 'Company', icon: '🏢', sortOrder: 10 },
        { id: 2, path: '1.1', name: 'Engineering', icon: '⚙️', sortOrder: 10 },
        { id: 3, path: '1.1.1', name: 'Frontend', icon: '🎨', sortOrder: 10 },
        { id: 4, path: '1.1.1.1', name: 'Alice', icon: '👤', sortOrder: 10 },
        { id: 5, path: '1.1.1.2', name: 'Bob', icon: '👤', sortOrder: 20 },
        { id: 6, path: '1.1.2', name: 'Backend', icon: '🔧', sortOrder: 20 },
        { id: 7, path: '1.1.2.1', name: 'Charlie', icon: '👤', sortOrder: 10 },
        { id: 8, path: '1.1.2.2', name: 'Dave', icon: '👤', sortOrder: 20 },
        { id: 9, path: '1.2', name: 'Design', icon: '🎯', sortOrder: 20 },
        { id: 10, path: '1.2.1', name: 'UX', icon: '✏️', sortOrder: 10 },
        { id: 11, path: '1.2.1.1', name: 'Diana', icon: '👤', sortOrder: 10 },
        { id: 12, path: '1.2.1.2', name: 'Frank', icon: '👤', sortOrder: 20 },
        { id: 13, path: '1.2.2', name: 'Visual', icon: '🖼️', sortOrder: 20 },
        { id: 14, path: '1.2.2.1', name: 'Grace', icon: '👤', sortOrder: 10 },
        { id: 15, path: '2', name: 'Operations', icon: '📋', sortOrder: 20 },
        { id: 16, path: '2.1', name: 'HR', icon: '🤝', sortOrder: 10 },
        { id: 17, path: '2.1.1', name: 'Recruiting', icon: '📣', sortOrder: 10 },
        { id: 18, path: '2.1.1.1', name: 'Hank', icon: '👤', sortOrder: 10 },
        { id: 19, path: '2.1.2', name: 'Culture', icon: '🎭', sortOrder: 20 },
        { id: 20, path: '2.2', name: 'Finance', icon: '💰', sortOrder: 20 },
        { id: 21, path: '2.2.1', name: 'Accounting', icon: '📊', sortOrder: 10 },
        { id: 22, path: '2.2.2', name: 'Payroll', icon: '💳', sortOrder: 20 },
        { id: 23, path: '3', name: 'Sales', icon: '📈', sortOrder: 30 },
        { id: 24, path: '3.1', name: 'Enterprise', icon: '🏛️', sortOrder: 10 },
        { id: 25, path: '3.1.1', name: 'EMEA', icon: '🌍', sortOrder: 10 },
        { id: 26, path: '3.1.2', name: 'APAC', icon: '🌏', sortOrder: 20 },
        { id: 27, path: '3.1.3', name: 'Americas', icon: '🌎', sortOrder: 30 },
        { id: 28, path: '3.2', name: 'SMB', icon: '🏪', sortOrder: 20 },
        { id: 29, path: '3.2.1', name: 'Inbound', icon: '📥', sortOrder: 10 },
        { id: 30, path: '3.2.2', name: 'Outbound', icon: '📤', sortOrder: 20 },
    ];
}
