// AZ-900 as a set of practice questions. The 6-day cram itself is pages/az900.html, so this is not in CERTS (certs/index.js):
// it has no lessons, and each group names the day that teaches it. Outline: skills measured as of July 20, 2026.
const o = (id, title, day) => ({ id, d: +id[0], title, day });
export default {
  key: 'az900', code: 'AZ-900', name: 'Microsoft Azure Fundamentals', short: 'AZ-900', page: 'pages/az900.html',
  exam: {
    // Microsoft: 45 minutes for a Fundamentals exam, and usually 40 to 60 questions. 700 passes.
    vendor: 'Microsoft', minutes: 45, passing: 700, scale: [1, 1000],
    modes: { full: { name: 'Full exam', of: 40, mcq: 35, pbq: 5, mins: 45 }, short: { name: 'Quick 15', of: 15, mcq: 13, pbq: 2, mins: 17 } },
  },
  // The middle of each official range: 25 to 30, 35 to 40, and 30 to 35 percent.
  domains: [
    { n: 1, name: 'Cloud concepts', weight: 27.5, range: '25–30%', color: 'd1' },
    { n: 2, name: 'Azure architecture and services', weight: 37.5, range: '35–40%', color: 'd2' },
    { n: 3, name: 'Azure management and governance', weight: 32.5, range: '30–35%', color: 'd3' },
  ],
  objectives: [
    o('1-1', 'Cloud computing', 'd1-1'), o('1-2', 'Benefits of the cloud', 'd1-3'), o('1-3', 'Service types: IaaS, PaaS, SaaS', 'd1-4'),
    o('2-1', 'Regions, subscriptions and resource groups', 'day-2'), o('2-2', 'Compute and networking', 'd2-3'), o('2-3', 'Storage', 'd3-5'), o('2-4', 'Identity, access and security', 'day-4'),
    o('3-1', 'Cost management', 'd4-6'), o('3-2', 'Governance and compliance', 'd4-4'), o('3-3', 'Managing and deploying resources', 'd2-4'), o('3-4', 'Monitoring', 'd4-7'),
  ],
  lessons: {},
  bank: () => import('./bank.js').then(m => m.BANK),
  pbqs: () => import('./bank.js').then(m => m.GRIDS),
};
