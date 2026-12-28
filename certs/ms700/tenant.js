// The practice company of the MS-700 course: Contoso, a chain of 40 shops. Everything here is made up.
// Lessons quote these names and counts, so changing them can make a lesson wrong. Each console task starts from a fresh copy.
// id() turns a name into a fixed identifier, so the same command gives the same output every time.
export const id = s => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of s) { a = Math.imul(a ^ c.charCodeAt(0), 0x01000193) >>> 0; b = Math.imul(b + c.charCodeAt(0) ^ a, 0x5bd1e995) >>> 0; } const h = n => (n >>> 0).toString(16).padStart(8, '0'), c = h(Math.imul(a, 31) ^ b), d = h(Math.imul(b, 17) ^ a); return `${h(a)}-${h(b).slice(0, 4)}-4${h(b).slice(5)}-a${c.slice(0, 3)}-${c.slice(3)}${d.slice(0, 7)}`; };

const D = '@contoso.com';
// name, department, job title, licenses
const PEOPLE = [
  ['Noor Aziz', 'IT', 'Teams administrator', 'E5'],
  ['Dan Whitlock', 'IT', 'Help desk technician', 'E3'],
  ['Ana Lima', 'Retail', 'Store manager', 'E3'],
  ['Omar Farah', 'Retail', 'Store manager', 'E3'],
  ['Ben Okafor', 'Retail', 'Sales associate', 'F3'],
  ['Carla Reyes', 'Retail', 'Sales associate', 'F3'],
  ['Mona Haddad', 'Finance', 'Chief financial officer', 'E5'],
  ['Farid Nasser', 'Finance', 'Accountant', 'E3'],
  ['Ines Costa', 'Marketing', 'Marketing lead', 'E3'],
  ['Hugo Martin', 'Marketing', 'Designer', 'E3'],
  ['Liam Chen', 'Support', 'Support lead', 'E5'],
  ['Kira Patel', 'Support', 'Support agent', 'E5'],
];
const upn = n => n.toLowerCase().replace(' ', '.') + D;
const G = (name, kind, owners, members, x = {}) => ({ id: id(name), name, kind, owners: owners.map(upn), members: members.map(m => (m.includes('@') ? m : upn(m))), ...x });

export function makeTenant() {
  return {
    users: [
      ...PEOPLE.map(([name, dept, title, lic]) => ({ id: id(upn(name)), upn: upn(name), name, dept, title, lic, type: 'Member', direct: {} })),
      { id: id('pat@fabrikam.com'), upn: 'pat_fabrikam.com#EXT#@contoso.onmicrosoft.com', mail: 'pat@fabrikam.com', name: 'Pat Jensen', dept: '', title: '', lic: '', type: 'Guest', direct: {} },
      { id: id('lena@litware.com'), upn: 'lena_litware.com#EXT#@contoso.onmicrosoft.com', mail: 'lena@litware.com', name: 'Lena Vogel', dept: '', title: '', lic: '', type: 'Guest', direct: {} },
    ],
    // kind: team (a Microsoft 365 group with a team), m365 (a group without a team), security
    groups: [
      G('Shop Floor', 'team', ['Ana Lima', 'Omar Farah'], ['Ben Okafor', 'Carla Reyes'], { visibility: 'Private', description: 'Daily work in the shops', channels: [['General', 'Standard'], ['Rota', 'Standard'], ['Store managers', 'Private']] }),
      G('Marketing', 'team', ['Ines Costa'], ['Hugo Martin'], { visibility: 'Public', description: 'Campaigns and brand', channels: [['General', 'Standard'], ['Campaigns', 'Standard']] }),
      G('Finance', 'team', ['Mona Haddad'], ['Farid Nasser'], { visibility: 'Private', description: 'Budgets and reports', channels: [['General', 'Standard'], ['Audit', 'Private']] }),
      G('Support Desk', 'team', ['Liam Chen', 'Kira Patel'], ['Dan Whitlock'], { visibility: 'Private', description: 'Customer questions', channels: [['General', 'Standard'], ['Escalations', 'Standard']] }),
      G('Project Falcon', 'team', ['Ines Costa', 'Hugo Martin'], ['Farid Nasser', 'pat_fabrikam.com#EXT#@contoso.onmicrosoft.com', 'lena_litware.com#EXT#@contoso.onmicrosoft.com'], { visibility: 'Private', description: 'Launch of the web shop', channels: [['General', 'Standard'], ['Design', 'Standard'], ['Suppliers', 'Shared']] }),
      G('Summer Sale 2025', 'team', ['Hugo Martin'], ['Ines Costa', 'Ana Lima'], { visibility: 'Public', description: 'Finished in September 2025', channels: [['General', 'Standard']] }),
      G('Works Council', 'm365', ['Kira Patel'], ['Farid Nasser', 'Ben Okafor'], { visibility: 'Private', description: 'Elected staff representatives' }),
      G('All Retail', 'security', [], ['Ana Lima', 'Omar Farah', 'Ben Okafor', 'Carla Reyes']),
      G('Retail Managers', 'security', [], ['Ana Lima', 'Omar Farah']),
      G('Feature Testers', 'security', [], ['Dan Whitlock', 'Hugo Martin']),
      G('Group Creators', 'security', [], ['Noor Aziz', 'Dan Whitlock', 'Ines Costa']),
      // Holds only another group, so a policy assigned to it reaches nobody.
      G('Store Network', 'security', [], [], { nested: ['All Retail'] }),
    ],
    deleted: [{ ...G('Web Shop Ideas', 'team', ['Ines Costa'], ['Hugo Martin'], { visibility: 'Private', description: 'Early ideas', channels: [['General', 'Standard']] }), deletedOn: '2026-12-02' }],
    // Custom policies: only what differs from Global.
    policies: {
      TeamsMeetingPolicy: { 'Shop Floor Meetings': { AllowPrivateMeetingScheduling: false, AllowCloudRecording: false }, 'Manager Meetings': { AutoAdmittedUsers: 'EveryoneInSameAndFederatedCompany' }, 'Executive Meetings': { AutoAdmittedUsers: 'InvitedUsers', AllowCloudRecording: false } },
      TeamsMessagingPolicy: { 'Keep Messages': { AllowUserDeleteMessage: false, AllowUserEditMessage: false } },
      TeamsUpdateManagementPolicy: {},
    },
    global: {},          // changes to a Global policy, by type
    config: {},          // changes to an organization-wide configuration, by type
    groupPolicy: [       // policies assigned to groups. rank 1 wins
      { type: 'TeamsMeetingPolicy', group: 'All Retail', policy: 'Shop Floor Meetings', rank: 1 },
      { type: 'TeamsMeetingPolicy', group: 'Retail Managers', policy: 'Manager Meetings', rank: 2 },
    ],
    batches: [],
    store: {},           // room for cmdlets of single lessons, by area
  };
}
