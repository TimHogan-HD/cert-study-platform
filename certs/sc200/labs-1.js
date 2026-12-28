// Portal labs of SC-200, domain 1. The format is described in js/labs.js.
import { run } from '../../js/kql/engine.js';
import { DB } from './data.js';
const TACTICS = ['Initial Access', 'Credential Access', 'Lateral Movement', 'Exfiltration'], SEV = ['High', 'Medium', 'Low', 'Informational'];
const isMine = x => /password guessing/i.test(x), spray = s => s.rules.find(r => r.kind === 'Scheduled' && r.id !== 1 && isMine(r.name));
// Made-up sign-ins: one address fails on 10 accounts, one on 9, one on a single account 12 times, and one succeeds on 12.
const T = DB.tables.SigninLogs, signIns = (ip, n, code, who) => Array.from({ length: n }, (_, i) => ({ TimeGenerated: DB.now - (i + 1) * 36e5, IPAddress: ip, ResultType: code, UserPrincipalName: `${who || `user${i}`}@contoso.com`, UserDisplayName: who || `User ${i}`, UserId: who || `id-${i}` }));
const TEST = { ...DB, tables: { ...DB.tables, SigninLogs: { ...T, rows: [...signIns('192.0.2.1', 10, '50126'), ...signIns('192.0.2.2', 9, '50126'), ...signIns('192.0.2.3', 12, '50126', 'one'), ...signIns('192.0.2.4', 12, '0')].map(r => T.cols.map(([n, ty]) => r[n] ?? (ty === 'string' ? '' : null))) } } };
const finds = q => { try { const r = run(q, TEST), i = r.cols.findIndex(c => c.n === 'IPAddress'); return i >= 0 && r.rows.length === 1 && r.rows[0][i] === '192.0.2.1'; } catch { return false; } };
const mins = t => ({ '5 minutes': 5, '1 hour': 60, '5 hours': 300, '1 day': 1440, '14 days': 20160 })[t];
const Q = `SigninLogs
| where ResultType != "0"
| summarize Accounts = dcount(UserPrincipalName) by IPAddress
| where Accounts >= 10`;

export default [
  {
    id: 'lab-spray', title: 'Catch password guessing with your own rule', obj: '1-4b', mins: 12, portal: 'Microsoft Defender',
    brief: 'One address tried the same few passwords on many accounts, and nobody noticed. Build the rule that finds it, and send its incidents to the right person.',
    state: {
      rules: [
        { id: 1, name: 'Sign-in from a new country', kind: 'Scheduled', sev: 'Medium', on: true, tactics: ['Initial Access'], q: 'SigninLogs\n| where Location !in ("US", "CA")', every: '1 hour', back: '1 hour', limit: '0', map: 'Account: UserPrincipalName', incident: true, group: false },
        { id: 2, name: 'Advanced Multistage Attack Detection', kind: 'Fusion', sev: 'High', on: true, tactics: ['Initial Access', 'Exfiltration'] },
      ],
      auto: [{ name: 'Close test incidents', on: true, trigger: 'When incident is created', cond: 'Title contains "test"', actions: ['Change status'], owner: '', order: '1' }],
    },
    nav: [['Investigation & response', [['hunt', 'Advanced hunting']]], ['Microsoft Sentinel', [['analytics', 'Analytics'], ['auto', 'Automation'], ['connectors', 'Data connectors']]]],
    start: 'connectors',
    pages: {
      hunt: { title: 'Advanced hunting', text: 'Try a query here before you put it into a rule.', kql: 'SigninLogs\n| where ResultType != "0"\n| take 10' },
      connectors: { title: 'Data connectors', html: () => '<p>Connected: <b>Microsoft Entra ID</b> (sign-in logs), <b>Microsoft Defender XDR</b>.</p>' },
      analytics: {
        title: 'Analytics', acts: [{ l: 'Create scheduled query rule', blade: 'rule' }, { l: 'Create NRT query rule', blade: 'nrt' }],
        list: { from: 'rules', name: 'name', cols: [['Name', 'name'], ['Rule type', 'kind'], ['Severity', 'sev'], ['Status', r => (r.on ? 'Enabled' : 'Disabled')]] },
        row: { html: r => (r.q ? `<pre class="po-pre">${r.q.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>` : '<p>Microsoft writes and tunes this rule.</p>'), acts: [
          { l: 'Edit', blade: 'edit', when: r => r.kind === 'Scheduled' },
          { l: 'Disable', when: r => r.on, do: r => { r.on = false; return `${r.name} is disabled.`; } }, { l: 'Enable', when: r => !r.on, do: r => { r.on = true; return `${r.name} is enabled.`; } },
          { l: 'Delete', when: r => r.kind !== 'Fusion', do: (r, s) => { s.rules.splice(s.rules.indexOf(r), 1); return `${r.name} is deleted.`; } }] },
      },
      auto: {
        title: 'Automation', acts: [{ l: 'Create automation rule', blade: 'auto' }],
        list: { from: 'auto', name: 'name', cols: [['Name', 'name'], ['Order', 'order'], ['Trigger', 'trigger'], ['Condition', 'cond'], ['Actions', 'actions']] },
        row: { acts: [{ l: 'Delete', do: (r, s) => { s.auto.splice(s.auto.indexOf(r), 1); return 'The automation rule is deleted.'; } }] },
      },
    },
    blades: (() => {
      const steps = nrt => [
        { t: 'General', f: [{ k: 'name', l: 'Name', type: 'text' }, { k: 'sev', l: 'Severity', type: 'pick', o: SEV, def: 'Medium' }, { k: 'tactics', l: 'MITRE ATT&CK', type: 'many', o: TACTICS, opt: true }, { k: 'on', l: 'Status', type: 'toggle', def: true }] },
        { t: 'Set rule logic', f: [
          { k: 'q', l: 'Rule query', type: 'kql' },
          { k: 'map', l: 'Entity mapping', type: 'pick', opt: true, o: ['Account: UserPrincipalName', 'Host: DeviceName', 'IP: IPAddress'], help: 'The column must be in the result of your query.' },
          ...(nrt ? [] : [{ k: 'every', l: 'Run query every', type: 'pick', o: ['5 minutes', '1 hour', '5 hours', '1 day'], def: '5 hours' }, { k: 'back', l: 'Lookup data from the last', type: 'pick', o: ['5 minutes', '1 hour', '5 hours', '1 day', '14 days'], def: '5 hours' },
            { k: 'limit', l: 'Generate alert when number of query results is greater than', type: 'text', def: '0' }])] },
        { t: 'Incident settings', f: [{ k: 'incident', l: 'Create incidents from alerts triggered by this analytics rule', type: 'toggle', def: true }, { k: 'group', l: 'Group related alerts into incidents', type: 'toggle', show: v => v.incident }, { k: 'by', l: 'Group by', type: 'pick', o: ['All entities match', 'All alerts of this rule in one incident'], show: v => v.incident && v.group }] },
      ];
      const check = (v, s, row) => (s.rules.some(r => r !== row && r.name === v.name) ? 'A rule with this name exists already.' : v.every && mins(v.back) < mins(v.every) ? 'The lookup period must be at least as long as the time between two runs.' : '');
      return {
        rule: { title: 'Analytics rule wizard: scheduled', into: 'rules', save: 'Save rule', check, steps: steps(false), done: 'The rule is saved.', after: (s, v) => { v.kind = 'Scheduled'; } },
        nrt: { title: 'Analytics rule wizard: NRT', text: 'A near-real-time (NRT) rule runs every minute, on the last minute of data.', into: 'rules', save: 'Save rule', check, steps: steps(true), after: (s, v) => { v.kind = 'NRT'; } },
        edit: { title: 'Edit rule', save: 'Save rule', check, steps: steps(false) },
        auto: { title: 'Create automation rule', into: 'auto', save: 'Apply', steps: [{ t: 'Rule', f: [
          { k: 'name', l: 'Automation rule name', type: 'text' }, { k: 'trigger', l: 'Trigger', type: 'pick', o: ['When incident is created', 'When incident is updated', 'When alert is created'] },
          { k: 'cond', l: 'Condition: analytic rule name contains', type: 'pick', o: s => ['All', ...s.rules.map(r => r.name)] },
          { k: 'actions', l: 'Actions', type: 'many', o: ['Run playbook', 'Change status', 'Change severity', 'Assign owner', 'Add tags', 'Add task'] },
          { k: 'owner', l: 'Owner', type: 'pick', o: ['Identity team', 'Endpoint team', 'Priya Nair'], show: v => v.actions.includes('Assign owner') }, { k: 'order', l: 'Order', type: 'text', def: '2' }] }], after: (s, v) => { v.on = true; } },
      };
    })(),
    tasks: [
      { t: 'Create a <b>scheduled</b> rule that finds every address with failed sign-ins on <b>10 or more accounts</b>. Name it <b>Password guessing</b>, with severity <b>High</b>.', obj: '1-4b',
        test: s => { const r = spray(s); return !!r && r.on && r.sev === 'High' && Number(r.limit) === 0 && finds(r.q); },
        why: 'dcount counts different accounts. A plain count would also react to one person who mistypes a password ten times.', hint: 'Count different accounts (dcount) for each IPAddress, and keep 10 or more. A failed sign-in has a ResultType other than "0". One address is one row, so an alert must come from the first row on. Check the rule type, name, and severity too.',
        how: [['go', 'analytics'], ['act', 'Create scheduled query rule'], ['set', 'name', 'Password guessing'], ['set', 'sev', 'High'], ['set', 'q', Q], ['set', 'map', 'IP: IPAddress'], ['set', 'every', '1 hour'], ['set', 'back', '1 day'], ['set', 'group', true], ['set', 'by', 'All entities match'], ['save']] },
      { t: 'The attacker is slow. Run the rule <b>every hour</b>, and let each run look at the <b>whole last day</b>.', obj: '1-4b', test: s => spray(s)?.every === '1 hour' && spray(s).back === '1 day',
        why: 'Each run counts only what is in its own window. In a one-hour window, a slow attacker stays under the limit.', hint: 'Look at the two schedule settings on the logic tab: how often, and how far back.', how: [['go', 'analytics'], ['row', 'Password guessing'], ['act', 'Edit'], ['set', 'every', '1 hour'], ['set', 'back', '1 day'], ['save']] },
      { t: 'Show the attacking address as an <b>entity</b>, and keep the alerts about one address in <b>one incident</b>.', obj: '1-4b', test: s => { const r = spray(s); return !!r && r.map === 'IP: IPAddress' && r.group === true && r.by === 'All entities match'; },
        why: 'With a one-day window, 24 runs see the same attack. Grouping by entity turns them into one incident, and a second attacker still gets their own.', hint: 'Map the IP column that your query returns. Then turn on grouping, and group by matching entities.', how: [['go', 'analytics'], ['row', 'Password guessing'], ['act', 'Edit'], ['set', 'map', 'IP: IPAddress'], ['set', 'group', true], ['set', 'by', 'All entities match'], ['save']] },
      { t: 'Assign new incidents of this rule, and only this rule, to the <b>Identity team</b>. No playbook.', obj: '1-1e', test: s => s.auto.some(a => a.trigger === 'When incident is created' && isMine(a.cond) && a.actions.includes('Assign owner') && !a.actions.includes('Run playbook') && a.owner === 'Identity team') && !s.auto.some(a => a.owner === 'Identity team' && !isMine(a.cond)),
        why: 'An automation rule can assign an owner by itself. A playbook would be more work and cost for the same result.', hint: 'Automation page: trigger when an incident is created, a condition on your rule, and one action.', how: [['go', 'auto'], ['act', 'Create automation rule'], ['set', 'name', 'Password guessing to identity'], ['set', 'trigger', 'When incident is created'], ['set', 'cond', 'Password guessing'], ['set', 'actions', ['Assign owner']], ['set', 'owner', 'Identity team'], ['save']] },
    ],
    keep: [{ t: 'the other two rules must stay enabled.', test: s => [1, 2].every(i => s.rules.find(r => r.id === i)?.on) }, { t: 'the automation rule for test incidents must stay.', test: s => s.auto.some(a => a.name === 'Close test incidents') }],
  },
];
