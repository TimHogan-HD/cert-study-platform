// Cmdlets of the practice console for the monitoring and troubleshooting lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.monitor.
import { add, need, userOf, odata } from './cmds.js';
import { PsError, show } from './ps.js';
const low = s => String(s ?? '').toLowerCase(), list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const D = '@contoso.com';

/* ---------- the audit log: who did what ---------- */
// time, user, operation, team, and for people or channels the object
const LOG = [
  ['2026-12-10 08:40', 'mona.haddad', 'MemberRemoved', 'Finance', { Members: 'dan.whitlock@contoso.com' }],
  ['2026-12-08 16:05', 'liam.chen', 'ChannelDeleted', 'Support Desk', { ChannelName: 'Old tickets' }],
  ['2026-12-07 11:32', 'hugo.martin', 'MemberAdded', 'Project Falcon', { Members: 'pat@fabrikam.com' }],
  ['2026-12-02 14:21', 'ines.costa', 'TeamDeleted', 'Web Shop Ideas', {}],
  ['2026-11-18 09:12', 'noor.aziz', 'TeamDeleted', 'Policy Test', {}],
  ['2026-11-16 13:47', 'noor.aziz', 'TeamCreated', 'Policy Test', {}],
  ['2026-10-06 15:30', 'ines.costa', 'TeamCreated', 'Web Shop Ideas', {}],
  ['2026-07-20 10:03', 'ines.costa', 'MemberAdded', 'Project Falcon', { Members: 'lena@litware.com' }],
  ['2026-07-14 09:26', 'ines.costa', 'TeamCreated', 'Project Falcon', {}],
];
const record = ([at, who, op, team, x]) => ({ __type: 'AuditRecord', __id: `${at} ${op}`, __cols: ['CreationDate', 'UserIds', 'Operations', 'RecordType'], RecordType: 'MicrosoftTeams', CreationDate: at, UserIds: who + D, Operations: op, AuditData: JSON.stringify({ CreationTime: at.replace(' ', 'T'), Operation: op, UserId: who + D, TeamName: team, ...x }) });
const day = (v, name) => { const s = show(v), m = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?$/.exec(s); if (!m) throw new PsError(`Cannot convert "${s}" to a date for ${name}.`, 'This practice console wants dates such as 2026-12-01.'); return `${m[1]} ${m[2] || '00:00'}`; };
add('exchange', {
  'Get-AdminAuditLogConfig': [[], () => [{ __type: 'AuditConfig', __id: 'audit', __list: 1, AdminAuditLogEnabled: true, UnifiedAuditLogIngestionEnabled: true }]],
  'Search-UnifiedAuditLog': [['StartDate', 'EndDate', 'RecordType', 'Operations', 'UserIds', 'FreeText', 'ResultSize'], a => {
    const from = day(need(a, 'StartDate', 'The search always needs -StartDate and -EndDate.'), 'StartDate'), to = day(need(a, 'EndDate', 'The search always needs -StartDate and -EndDate.'), 'EndDate');
    if (from >= to) throw new PsError('The start date must be before the end date.');
    if (a.ResultSize > 5000) throw new PsError('ResultSize can be at most 5000.');
    const ops = list(a.Operations).map(low), who = list(a.UserIds).map(low);
    return LOG.map(record).filter(r => r.CreationDate >= from && r.CreationDate < to && (!a.RecordType || low(a.RecordType) === low(r.RecordType)) && (!ops.length || ops.includes(low(r.Operations))) && (!who.length || who.includes(r.UserIds)) && (!a.FreeText || low(r.AuditData).includes(low(a.FreeText)))).slice(0, a.ResultSize || 100);
  }],
});

/* ---------- usage reports: Graph writes a CSV file ---------- */
const USERS = [
  // sign-in name, last activity, posts in channels, private chats, calls, meetings
  ['ana.lima', '2026-12-12', 46, 88, 12, 21], ['ben.okafor', '2026-12-12', 31, 9, 0, 6], ['carla.reyes', '2026-12-11', 27, 14, 1, 5], ['dan.whitlock', '2026-12-12', 12, 205, 34, 18],
  ['farid.nasser', '2026-12-12', 0, 412, 25, 16], ['hugo.martin', '2026-12-11', 38, 97, 4, 22], ['ines.costa', '2026-12-12', 52, 130, 9, 35], ['kira.patel', '2026-12-12', 74, 61, 58, 14],
  ['liam.chen', '2026-12-12', 66, 90, 41, 27], ['mona.haddad', '2026-12-10', 3, 45, 17, 40], ['noor.aziz', '2026-12-12', 19, 160, 22, 30], ['omar.farah', '2026-11-20', 0, 0, 0, 2],
].map(([u, last, post, chat, call, meet]) => ({ 'User Principal Name': u + D, 'Last Activity Date': last, 'Team Chat Message Count': post, 'Private Chat Message Count': chat, 'Call Count': call, 'Meeting Count': meet }));
const TEAMS = [['Shop Floor', '2026-12-12', 3, 0, 104], ['Marketing', '2026-12-11', 2, 0, 41], ['Finance', '2026-12-09', 1, 0, 3], ['Support Desk', '2026-12-12', 3, 0, 152], ['Project Falcon', '2026-12-12', 4, 1, 68], ['Summer Sale 2025', '2025-10-02', 0, 0, 0]]
  .map(([n, last, users, guests, posts]) => ({ 'Team Name': n, 'Last Activity Date': last, 'Active Users': users, Guests: guests, 'Channel Messages': posts }));
const report = rows => [['Period', 'OutFile'], (a, i, ctx) => {
  if (!/^D(7|30|90|180)$/i.test(show(need(a, 'Period', 'Write -Period D30, for example.')))) throw new PsError(`"${show(a.Period)}" is not a period.`, 'Choose D7, D30, D90 or D180.');
  need(a, 'OutFile', 'The report is a CSV file, so name one: -OutFile users.csv');
  (ctx.files ||= {})[low(a.OutFile).split(/[\\/]/).pop()] = structuredClone(rows);
}];
/* ---------- the sign-in log ---------- */
const OK = 0, WHY = { 50053: 'The account is locked, because the user tried to sign in too many times.', 50055: 'The password is expired.', 53003: 'Access has been blocked by Conditional Access policies.' };
const SIGNINS = [
  ['2026-12-14 08:31', 'hugo.martin', 'Microsoft Teams', 53003, 'failure', [['Require managed device', 'failure'], ['Require multifactor authentication', 'success']]],
  ['2026-12-14 08:12', 'carla.reyes', 'Microsoft Teams', 50055, 'notApplied', []],
  ['2026-12-14 07:58', 'ben.okafor', 'Microsoft Teams', OK, 'success', [['Require multifactor authentication', 'success']]],
  ['2026-12-13 19:44', 'omar.farah', 'Microsoft Teams', 50053, 'notApplied', []],
  ['2026-12-11 09:02', 'hugo.martin', 'Microsoft Teams', OK, 'success', [['Require managed device', 'success'], ['Require multifactor authentication', 'success']]],
].map(([at, u, app, code, ca, pol]) => ({ __type: 'SignIn', __id: `${at} ${u}`, __cols: ['CreatedDateTime', 'UserPrincipalName', 'AppDisplayName', 'ConditionalAccessStatus'], CreatedDateTime: at, UserPrincipalName: u + D, AppDisplayName: app, ConditionalAccessStatus: ca, Status: { __type: 'SignInStatus', __id: `${at} ${code}`, __str: String(code), __list: 1, ErrorCode: code, FailureReason: WHY[code] || 'Other.' }, AppliedConditionalAccessPolicies: pol.map(([DisplayName, Result]) => ({ __type: 'AppliedPolicy', __id: `${at} ${DisplayName}`, __str: DisplayName, __cols: ['DisplayName', 'Result'], DisplayName, Result })) }));
add('graph', {
  'Get-MgReportTeamUserActivityUserDetail': report(USERS),
  'Get-MgReportTeamActivityDetail': report(TEAMS),
  'Get-MgAuditLogSignIn': [['Filter', 'Top', 'All'], (a, i, { t }) => { const m = /^\s*userPrincipalName\s+eq\s+'([^']*)'/i.exec(a.Filter || ''); if (m) userOf(t, m[1]); const r = odata(a.Filter, SIGNINS); return a.Top ? r.slice(0, a.Top) : r; }],
});
