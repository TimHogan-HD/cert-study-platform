// Cmdlets of the practice console for the security lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.security.
import { add, need } from './cmds.js';
import { PsError, show } from './ps.js';
import { id } from '../../certs/ms700/tenant.js';
const low = s => String(s ?? '').toLowerCase(), list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const empty = () => ({ segments: [], barriers: [], applied: null, retention: [], dlp: [] });
// box is for changes, peek for looking: a Get must leave the company exactly as it was.
const box = t => (t.store.security ||= empty()), peek = t => t.store.security || empty();
const oneOf = (v, all, name) => { const hit = all.find(x => low(x) === low(v)); if (!hit) throw new PsError(`Cannot validate argument on parameter '${name}'. "${show(v)}" is not one of its values.`, `Choose one of ${all.join(', ')}.`); return hit; };
const key = v => low(v && typeof v === 'object' ? v.Guid ?? v.Identity ?? v.Name : v);
// A thing by its name or GUID. what: the word for the message, cmd: what lists them.
const find = (rows, v, what, cmd) => { const hit = rows.find(x => [x.name, x.guid].map(low).includes(key(v))); if (!hit) throw new PsError(`The ${what} "${show(v)}" was not found.`, `${cmd} lists them, with name and GUID.`); return hit; };
const fresh = (rows, name, what) => { if (rows.some(x => low(x.name) === low(name))) throw new PsError(`A ${what} named "${name}" already exists.`, 'Use Set to change it, or choose another name.'); return String(name); };
const from = (a, input, f) => { const v = a.Identity ?? (input?.length ? input : undefined); if (v === undefined) need(a, 'Identity'); return list(v).flatMap(x => f(x) ?? []); };

/* ---------- information barriers ---------- */
// The practice company knows two attributes. The real list is longer (lesson 1.2d).
function members(t, filter) {
  const m = /^\s*(\w+)\s+-(eq|ne)\s+'([^']*)'\s*$/i.exec(filter), attr = m && { department: 'dept', memberof: 'group' }[low(m[1])];
  if (!m) throw new PsError(`The filter "${show(filter)}" could not be read.`, 'Write it as text: -UserGroupFilter "Department -eq \'Finance\'".');
  if (!attr) throw new PsError(`The attribute ${m[1]} is not known here.`, 'This practice version knows Department and MemberOf.');
  const g = attr === 'group' && t.groups.find(x => low(`${x.name.replace(/[^\w]/g, '')}@contoso.com`) === low(m[3]));
  if (attr === 'group' && !g) throw new PsError(`The group "${m[3]}" was not found.`, 'Use its mail address.');
  const hit = u => (g ? [...g.owners, ...g.members].includes(u.upn) : low(u.dept) === low(m[3]));
  return t.users.filter(u => hit(u) === (low(m[2]) === 'eq')).map(u => u.upn);
}
const segment = s => ({ __type: 'Segment', __id: s.guid, __list: 1, Name: s.name, UserGroupFilter: s.filter, Guid: s.guid });
const barrier = p => ({ __type: 'Barrier', __id: p.guid, __list: 1, Name: p.name, AssignedSegment: p.seg, SegmentsAllowed: p.allow, SegmentsBlocked: p.block, State: p.state, Guid: p.guid });
const segs = (b, v) => list(v).map(x => find(b.segments, x, 'segment', 'Get-OrganizationSegment').name);
const state = v => oneOf(v, ['Active', 'Inactive'], 'State');
add('purview', {
  'New-OrganizationSegment': [['Name', 'UserGroupFilter'], (a, i, { t }) => { const b = box(t), name = fresh(b.segments, need(a, 'Name'), 'segment'), filter = need(a, 'UserGroupFilter', 'For example: -UserGroupFilter "Department -eq \'Finance\'".'); members(t, filter); const s = { name, filter, guid: id(`segment ${name}`) }; b.segments.push(s); return [segment(s)]; }],
  'Get-OrganizationSegment': [['Identity'], (a, i, { t }) => { const b = peek(t); return (a.Identity ? [find(b.segments, a.Identity, 'segment', 'Get-OrganizationSegment')] : b.segments).map(segment); }],
  'Set-OrganizationSegment': [['Identity', 'UserGroupFilter'], (a, input, { t }) => from(a, input, x => { const s = find(box(t).segments, x, 'segment', 'Get-OrganizationSegment'), f = need(a, 'UserGroupFilter'); members(t, f); s.filter = f; })],
  'Remove-OrganizationSegment': [['Identity'], (a, input, { t }) => from(a, input, x => { const b = box(t), s = find(b.segments, x, 'segment', 'Get-OrganizationSegment'); if (b.barriers.some(p => [p.seg, ...p.allow, ...p.block].includes(s.name))) throw new PsError(`The segment "${s.name}" is used by a policy.`, 'Remove the policy first.'); b.segments = b.segments.filter(y => y !== s); })],
  'New-InformationBarrierPolicy': [['Name', 'AssignedSegment', 'SegmentsBlocked', 'SegmentsAllowed', 'State'], (a, i, { t }) => {
    const b = box(t), name = fresh(b.barriers, need(a, 'Name'), 'policy'), seg = segs(b, need(a, 'AssignedSegment'))[0];
    if (!a.SegmentsBlocked === !a.SegmentsAllowed) throw new PsError('Give either SegmentsBlocked or SegmentsAllowed.', 'A policy blocks or allows. It cannot do both.');
    if (b.barriers.some(p => p.seg === seg)) throw new PsError(`The segment "${seg}" already has a policy.`, 'One policy for each segment. Change the one it has, and name several segments in it.');
    const p = { name, seg, allow: segs(b, a.SegmentsAllowed), block: segs(b, a.SegmentsBlocked), state: state(a.State ?? 'Inactive'), guid: id(`barrier ${name}`) };
    b.barriers.push(p); return [barrier(p)];
  }],
  'Get-InformationBarrierPolicy': [['Identity'], (a, i, { t }) => { const b = peek(t); return (a.Identity ? [find(b.barriers, a.Identity, 'policy', 'Get-InformationBarrierPolicy')] : b.barriers).map(barrier); }],
  'Set-InformationBarrierPolicy': [['Identity', 'State', 'SegmentsBlocked', 'SegmentsAllowed'], (a, input, { t }) => from(a, input, x => {
    const b = box(t), p = find(b.barriers, x, 'policy', 'Get-InformationBarrierPolicy');
    if ((a.SegmentsBlocked && p.allow.length) || (a.SegmentsAllowed && p.block.length)) throw new PsError('A policy cannot change between block and allow.', 'Remove it and create a new one.');
    if (!a.State && !a.SegmentsBlocked && !a.SegmentsAllowed) throw new PsError('Nothing to change.', 'Name a setting, such as -State Active.');
    if (a.State) p.state = state(a.State); if (a.SegmentsBlocked) p.block = segs(b, a.SegmentsBlocked); if (a.SegmentsAllowed) p.allow = segs(b, a.SegmentsAllowed);
  })],
  'Remove-InformationBarrierPolicy': [['Identity'], (a, input, { t }) => from(a, input, x => { const b = box(t), p = find(b.barriers, x, 'policy', 'Get-InformationBarrierPolicy'); if (p.state === 'Active') throw new PsError(`The policy "${p.name}" is active.`, 'Set it to Inactive and apply that first.'); b.barriers = b.barriers.filter(y => y !== p); })],
  'Start-InformationBarrierPoliciesApplication': [[], (a, i, { t }) => { const b = box(t); b.applied = b.barriers.filter(p => p.state === 'Active').map(({ seg, allow, block }) => ({ seg, allow, block })); return ['(The policies are being applied. In a real company, allow 30 minutes for the start, then an hour for every 5,000 users.)']; }],
  'Get-InformationBarrierPoliciesApplicationStatus': [['All'], (a, i, { t }) => { const b = peek(t); return b.applied ? [{ __type: 'Application', __id: 'application', __list: 1, Identity: id('application'), TotalRecipients: t.users.length, FailedRecipients: 0, FailureCategory: 'None', Status: 'Complete' }] : ['(No policy application was started yet.)']; }],
});

/* ---------- retention, for messages and files ---------- */
const TEAMS = ['TeamsChatLocation', 'TeamsChannelLocation'], REST = ['ExchangeLocation', 'SharePointLocation', 'OneDriveLocation', 'ModernGroupLocation'];
const where = a => Object.fromEntries([...TEAMS, ...REST].filter(k => a[k] !== undefined).map(k => [k, list(a[k])]));
const keep = p => ({ __type: 'Retention', __id: p.guid, __list: 1, Name: p.name, ...p.where, Enabled: true, Guid: p.guid });
const rule = p => ({ __type: 'RetentionRule', __id: `rule ${p.guid}`, __list: 1, Name: p.rule.name, Policy: p.name, RetentionDuration: p.rule.days, RetentionComplianceAction: p.rule.action });
const polOf = (t, v) => find(peek(t).retention, v, 'retention policy', 'Get-RetentionCompliancePolicy');
const days = v => { if (low(v) === 'unlimited') return 'Unlimited'; if (typeof v !== 'number' || v < 1) throw new PsError(`"${show(v)}" is not a valid duration.`, 'Give a number of days, or Unlimited.'); return v; };
const ACTION = ['Keep', 'Delete', 'KeepAndDelete'];
add('purview', {
  'New-RetentionCompliancePolicy': [['Name', ...TEAMS, ...REST], (a, i, { t }) => {
    const b = box(t), name = fresh(b.retention, need(a, 'Name'), 'retention policy'), w = where(a), k = Object.keys(w);
    if (!k.length) throw new PsError('At least one location is needed.', 'For Teams messages: -TeamsChatLocation All or -TeamsChannelLocation All.');
    if (k.some(x => TEAMS.includes(x)) && k.some(x => REST.includes(x))) throw new PsError('Parameter set cannot be resolved using the specified named parameters.', 'Teams locations and other locations need separate policies.');
    const p = { name, where: w, rule: null, guid: id(`retention ${name}`) }; b.retention.push(p); return [keep(p)];
  }],
  'Get-RetentionCompliancePolicy': [['Identity'], (a, i, { t }) => (a.Identity ? [polOf(t, a.Identity)] : peek(t).retention).map(keep)],
  'New-RetentionComplianceRule': [['Name', 'Policy', 'RetentionDuration', 'RetentionComplianceAction'], (a, i, { t }) => {
    const p = polOf(t, need(a, 'Policy', 'A rule belongs to a policy: -Policy "its name".')); if (p.rule) throw new PsError(`The policy "${p.name}" already has a rule.`, 'One rule for each retention policy. Set-RetentionComplianceRule changes it.');
    p.rule = { name: String(need(a, 'Name')), days: days(need(a, 'RetentionDuration')), action: oneOf(need(a, 'RetentionComplianceAction'), ACTION, 'RetentionComplianceAction') }; return [rule(p)];
  }],
  'Get-RetentionComplianceRule': [['Policy'], (a, i, { t }) => (a.Policy ? [polOf(t, a.Policy)] : peek(t).retention).filter(p => p.rule).map(rule)],
  'Set-RetentionComplianceRule': [['Identity', 'RetentionDuration'], (a, i, { t }) => { const p = box(t).retention.find(x => x.rule && low(x.rule.name) === key(need(a, 'Identity'))); if (!p) throw new PsError(`The rule "${show(a.Identity)}" was not found.`, 'Get-RetentionComplianceRule lists them.'); p.rule.days = days(need(a, 'RetentionDuration')); }],
});

/* ---------- data loss prevention ---------- */
const MODE = ['Enable', 'TestWithNotifications', 'TestWithoutNotifications', 'Disable'], SPOT = ['TeamsLocation', 'ExchangeLocation', 'SharePointLocation', 'OneDriveLocation'];
const dlp = p => ({ __type: 'Dlp', __id: p.guid, __list: 1, Name: p.name, ...p.where, Mode: p.mode, Guid: p.guid });
const dlpOf = (t, v) => find(peek(t).dlp, v, 'DLP policy', 'Get-DlpCompliancePolicy');
add('purview', {
  'New-DlpCompliancePolicy': [['Name', 'Mode', ...SPOT], (a, i, { t }) => { const b = box(t), name = fresh(b.dlp, need(a, 'Name'), 'DLP policy'), w = Object.fromEntries(SPOT.filter(k => a[k] !== undefined).map(k => [k, list(a[k])])); if (!Object.keys(w).length) throw new PsError('At least one location is needed.', 'For Teams messages: -TeamsLocation All.'); const p = { name, where: w, mode: oneOf(need(a, 'Mode'), MODE, 'Mode'), rules: [], guid: id(`dlp ${name}`) }; b.dlp.push(p); return [dlp(p)]; }],
  'Get-DlpCompliancePolicy': [['Identity'], (a, i, { t }) => (a.Identity ? [dlpOf(t, a.Identity)] : peek(t).dlp).map(dlp)],
  'Set-DlpCompliancePolicy': [['Identity', 'Mode'], (a, input, { t }) => from(a, input, x => { dlpOf(t, x).mode = oneOf(need(a, 'Mode'), MODE, 'Mode'); })],
  'New-DlpComplianceRule': [['Name', 'Policy', 'ContentContainsSensitiveInformation', 'AccessScope', 'BlockAccess'], (a, i, { t }) => { const p = dlpOf(t, need(a, 'Policy')), r = { name: String(need(a, 'Name')), find: list(need(a, 'ContentContainsSensitiveInformation', 'For example: @{Name="Credit Card Number"}.')).map(x => String(x?.Name ?? x)), scope: a.AccessScope ? oneOf(a.AccessScope, ['InOrganization', 'NotInOrganization'], 'AccessScope') : '', block: a.BlockAccess === true }; p.rules.push(r); return [{ __type: 'DlpRule', __id: `${p.guid} ${r.name}`, __list: 1, Name: r.name, Policy: p.name, AccessScope: r.scope, BlockAccess: r.block }]; }],
});
