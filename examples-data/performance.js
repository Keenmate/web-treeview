// Data sets for examples-performance.html (PF04): a synthetic org tree of any size, and the
// countries + states list (~5K nodes) fetched from a public repository.

const DEPARTMENTS = ['Engineering', 'Sales', 'Marketing', 'Finance', 'HR', 'Operations', 'Legal', 'Support', 'Product', 'Design'];
const TEAM_PREFIXES = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Core', 'Platform', 'Growth', 'Enterprise', 'Mobile', 'Cloud'];
const TEAM_SUFFIXES = ['Team', 'Squad', 'Group', 'Unit', 'Division'];

const getName = (level, index) => {
    if (level === 1) return DEPARTMENTS[index % DEPARTMENTS.length];
    if (level === 2) return `${TEAM_PREFIXES[index % TEAM_PREFIXES.length]} ${TEAM_SUFFIXES[index % TEAM_SUFFIXES.length]}`;
    return `Member ${index + 1}`;
};

/** About `targetCount` nodes in three levels: departments → teams → members, already in tree order. */
export function generateTreeData(targetCount) {
    const nodes = [];
    let id = 1;
    const l1Count = Math.min(10, Math.ceil(targetCount / 100));
    const l2PerL1 = Math.min(15, Math.ceil(targetCount / (l1Count * 10)));
    const l3PerL2 = Math.max(1, Math.floor((targetCount - l1Count - l1Count * l2PerL1) / (l1Count * l2PerL1)));

    for (let i = 0; i < l1Count; i++) {
        const l1Path = String(i + 1);
        nodes.push({ id: id++, path: l1Path, parentPath: '', level: 1, name: getName(1, i), hasChildren: true });
        for (let j = 0; j < l2PerL1; j++) {
            const l2Path = `${l1Path}.${j + 1}`;
            nodes.push({ id: id++, path: l2Path, parentPath: l1Path, level: 2, name: getName(2, j), hasChildren: l3PerL2 > 0 });
            for (let k = 0; k < l3PerL2; k++) {
                nodes.push({ id: id++, path: `${l2Path}.${k + 1}`, parentPath: l2Path, level: 3, name: `${getName(2, j)} - ${getName(3, k)}`, hasChildren: false });
                if (nodes.length >= targetCount) break;
            }
            if (nodes.length >= targetCount) break;
        }
        if (nodes.length >= targetCount) break;
    }
    return nodes;
}

const COUNTRIES_URL = 'https://raw.githubusercontent.com/dr5hn/countries-states-cities-database/master/json/countries%2Bstates.json';

/** Countries (level 1) and their states (level 2), in tree order. */
export async function loadCountryNodes() {
    const response = await fetch(COUNTRIES_URL);
    if (!response.ok) throw new Error(`Countries: HTTP ${response.status}`);
    const countries = await response.json();
    const nodes = [];
    let id = 1;
    countries.forEach((country, countryIndex) => {
        const countryPath = String(countryIndex + 1);
        const hasStates = country.states?.length > 0;
        nodes.push({ id: id++, path: countryPath, parentPath: '', level: 1, name: country.name, hasChildren: hasStates });
        country.states?.forEach((state, stateIndex) => {
            nodes.push({ id: id++, path: `${countryPath}.${stateIndex + 1}`, parentPath: countryPath, level: 2, name: state.name || state, hasChildren: false });
        });
    });
    return nodes;
}
