// Shared data for examples-context-menu.html.

// Folders and files with type + readonly (CM01, CM06, CM07).
export const fileTree = [
    { id: 1, path: '1',     name: 'Documents',     type: 'folder' },
    { id: 2, path: '1.1',   name: 'Reports',       type: 'folder' },
    { id: 3, path: '1.1.1', name: 'Q1 Report.pdf', type: 'file' },
    { id: 4, path: '1.1.2', name: 'Q2 Report.pdf', type: 'file', readonly: true },
    { id: 5, path: '1.2',   name: 'Notes.txt',     type: 'file' },
    { id: 6, path: '2',     name: 'Images',        type: 'folder' },
    { id: 7, path: '2.1',   name: 'Photo.jpg',     type: 'file' },
    { id: 8, path: '2.2',   name: 'Logo.png',      type: 'file' },
];

// A team with role / email / invoiceCount (CM02, a node-aware item render).
export const teamTree = [
    { id: 1, path: '1',   name: 'Engineering',      role: 'department', email: null, invoiceCount: 12 },
    { id: 2, path: '1.1', name: 'Josef Novák',      role: 'lead',       email: 'josef@company.cz', invoiceCount: 5 },
    { id: 3, path: '1.2', name: 'Marie Dvořáková',  role: 'developer',  email: 'marie@company.cz', invoiceCount: 3 },
    { id: 4, path: '1.3', name: 'Tomáš Procházka',  role: 'developer',  email: 'tomas@company.cz', invoiceCount: 0 },
    { id: 5, path: '2',   name: 'Sales',            role: 'department', email: null, invoiceCount: 24 },
    { id: 6, path: '2.1', name: 'Eva Svobodová',    role: 'lead',       email: 'eva@company.cz',   invoiceCount: 8 },
    { id: 7, path: '2.2', name: 'Petr Černý',       role: 'sales',      email: 'petr@company.cz',  invoiceCount: 16 },
    { id: 8, path: '3',   name: 'Design',           role: 'department', email: null, invoiceCount: 7 },
    { id: 9, path: '3.1', name: 'Anna Králová',     role: 'designer',   email: 'anna@company.cz',  invoiceCount: 7 },
];

export const roleColors = { lead: '#8b5cf6', developer: '#3b82f6', sales: '#f59e0b', designer: '#ec4899', department: '#6b7280' };
