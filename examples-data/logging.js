// Shared data for examples-logging.html (LG01, LG04).

/** A small project tree: the LG01 trees and every tree "Add a tree" connects. */
export const projectFiles = [
    { id: 1, path: '1', name: 'Project' },
    { id: 2, path: '1.1', name: 'Source Code' },
    { id: 3, path: '1.1.1', name: 'Components' },
    { id: 4, path: '1.1.1.1', name: 'Button.tsx' },
    { id: 5, path: '1.1.1.2', name: 'Input.tsx' },
    { id: 6, path: '1.1.2', name: 'Pages' },
    { id: 7, path: '1.1.2.1', name: 'Home.tsx' },
    { id: 8, path: '1.1.2.2', name: 'Settings.tsx' },
    { id: 9, path: '1.2', name: 'Configuration' },
    { id: 10, path: '1.2.1', name: 'webpack.config.js' },
    { id: 11, path: '1.2.2', name: 'tsconfig.json' },
    { id: 12, path: '1.3', name: 'Documentation' },
    { id: 13, path: '1.3.1', name: 'API.md' },
    { id: 14, path: '1.3.2', name: 'Guide.md' },
    { id: 15, path: '2', name: 'Dependencies' },
    { id: 16, path: '2.1', name: 'Runtime' },
    { id: 17, path: '2.2', name: 'Development' },
];

/** `count` nodes: up to 20 branches with their items (LG04's perf timings). */
export function generateTree(count) {
    const nodes = [];
    let id = 1;
    const branchCount = Math.min(count, 20);
    for (let branch = 1; branch <= branchCount; branch++) {
        nodes.push({ id: id++, path: `${branch}`, name: `Branch ${branch}` });
        const itemCount = Math.floor(count / branchCount);
        for (let item = 1; item <= itemCount && id <= count; item++) {
            nodes.push({ id: id++, path: `${branch}.${item}`, name: `Item ${branch}.${item}` });
        }
    }
    return nodes;
}
