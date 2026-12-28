// Cmdlets of the practice console for the channel, messaging and app lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.messages.
import { add, addPolicies, addConfigs, need, userOf, groupOf, CMDS, POLICY } from './cmds.js';
import { PsError } from './ps.js';
import { id as makeId } from '../../certs/ms700/tenant.js';

/* ---------- channels and messaging ---------- */
// Members of private and shared channels, by the team's id and the channel's name, and names of deleted channels, which stay reserved.
const chLow = v => String(v ?? '').toLowerCase(), chKey = (g, n) => `${g.id}/${chLow(n)}`, chBox = t => (t.store.messages ||= {});
const CH_START = { 'store managers': [['ana.lima'], ['omar.farah']], audit: [['mona.haddad'], ['farid.nasser']], suppliers: [['ines.costa'], ['hugo.martin']] };
const chRead = (t, g, n) => t.store.messages?.ch?.[chKey(g, n)] || { o: [], m: [], ...(CH_START[chLow(n)] ? { o: CH_START[chLow(n)][0].map(x => `${x}@contoso.com`), m: CH_START[chLow(n)][1].map(x => `${x}@contoso.com`) } : {}) };
const chSave = (t, g, n, v) => { (chBox(t).ch ||= {})[chKey(g, n)] = { o: [...v.o], m: [...v.m] }; };
const chWant = (t, a) => {
  const g = groupOf(t, need(a, 'GroupId')), n = need(a, 'DisplayName'), c = (g.channels || []).find(x => chLow(x[0]) === chLow(n));
  if (!c) throw new PsError(`Channel "${n}" was not found.`, 'Get-TeamChannel lists the channels of a team.');
  if (c[1] === 'Standard') throw new PsError(`"${c[0]}" is a standard channel. It has no members of its own.`, 'Everybody in the team is in it. Change the team instead, with Add-TeamUser or Remove-TeamUser.');
  return [g, c[0], c[1], chRead(t, g, n)];
};
const chWrap = (name, f) => { const c = CMDS[name.toLowerCase()], run = c.run; c.run = (a, i, ctx) => f(() => run(a, i, ctx), a, i, ctx.t); };
const CH_BAD = /[~#%&*{}+/\\:<>?|'",]|\.\.|^[_.]|\.$/;
chWrap('New-TeamChannel', (run, a, i, t) => {
  const n = String(need(a, 'DisplayName')), g = a.GroupId && groupOf(t, a.GroupId);
  if (n.length > 50 || CH_BAD.test(n)) throw new PsError(`"${n}" is not a valid channel name.`, 'At most 50 characters, without signs such as # % & * : ? or a slash.');
  if (g && t.store.messages?.gone?.includes(chKey(g, n))) throw new PsError(`A channel named "${n}" already exists.`, 'It was deleted. The name stays reserved for 30 days. Restore the old channel, or take another name.');
  if (g && a.Owner && ![...g.owners, ...g.members].includes(userOf(t, a.Owner).upn)) throw new PsError(`${userOf(t, a.Owner).upn} is not a member of the team "${g.name}".`, 'The owner of a channel must be in the team.');
  const r = run(); if (g && chLow(a.MembershipType ?? 'standard') !== 'standard') chSave(t, g, n, { o: [a.Owner ? userOf(t, a.Owner).upn : 'noor.aziz@contoso.com'], m: [] }); return r;
});
chWrap('Remove-TeamChannel', (run, a, i, t) => { const r = run(), g = groupOf(t, a.GroupId); (chBox(t).gone ||= []).push(chKey(g, a.DisplayName)); return r; });
chWrap('Set-TeamChannel', (run, a, i, t) => { const g = groupOf(t, need(a, 'GroupId')), old = chRead(t, g, need(a, 'CurrentDisplayName')), r = run(); if (a.NewDisplayName && old.o.length) { chSave(t, g, a.NewDisplayName, old); delete t.store.messages.ch[chKey(g, a.CurrentDisplayName)]; } return r; });
// Whoever leaves the team loses its private channels. Shared channels keep their own list.
chWrap('Remove-TeamUser', (run, a, i, t) => {
  const r = run(); if (a.Role || !a.GroupId) return r;
  const g = groupOf(t, a.GroupId), u = userOf(t, a.User).upn;
  for (const [n, k] of g.channels) { const v = chRead(t, g, n); if (k === 'Private' && [...v.o, ...v.m].includes(u)) { const o = v.o.filter(x => x !== u), m = v.m.filter(x => x !== u); chSave(t, g, n, o.length || !m.length ? { o, m } : { o: [m[0]], m: m.slice(1) }); } }
  return r;
});
add('teams', {
  'Get-TeamChannelUser': [['GroupId', 'DisplayName', 'Role'], (a, i, { t }) => { const [, , , v] = chWant(t, a); return [...v.o.map(u => [u, 'Owner']), ...v.m.map(u => [u, /#EXT#/.test(u) ? 'Guest' : 'Member'])].filter(([, r]) => !a.Role || chLow(a.Role) === chLow(r)).map(([u, Role]) => { const p = userOf(t, u); return { __type: 'ChannelUser', __id: `${u}/${Role}`, __cols: ['User', 'Name', 'Role'], UserId: p.id, User: u, Name: p.name, Role }; }); }],
  'Add-TeamChannelUser': [['GroupId', 'DisplayName', 'User', 'Role', 'TenantId'], (a, i, { t }) => {
    const [g, n, kind, v] = chWant(t, a), u = userOf(t, need(a, 'User')), has = v.o.includes(u.upn) || v.m.includes(u.upn);
    if (a.Role && chLow(a.Role) !== 'owner') throw new PsError(`Cannot validate argument on parameter 'Role'.`, 'The only value is Owner. For a member, leave out -Role.');
    if (kind === 'Private' && ![...g.owners, ...g.members].includes(u.upn)) throw new PsError(`${u.name} is not a member of the team "${g.name}".`, 'A private channel takes only people of its team. Add the person to the team first, with Add-TeamUser.');
    if (kind === 'Shared' && u.type === 'Guest') throw new PsError('A guest cannot be added to a shared channel.', 'Outside people come with their own account, through B2B direct connect.');
    if (!a.Role) { if (!has) chSave(t, g, n, { o: v.o, m: [...v.m, u.upn] }); return; }
    if (!has) throw new PsError(`${u.name} is not a member of the channel "${n}".`, 'Add the person as a member first. Then run the command again with -Role Owner.');
    if (u.type === 'Guest') throw new PsError('A guest cannot be an owner.');
    chSave(t, g, n, { o: [...new Set([...v.o, u.upn])], m: v.m.filter(x => x !== u.upn) });
  }],
  'Remove-TeamChannelUser': [['GroupId', 'DisplayName', 'User', 'Role'], (a, i, { t }) => {
    const [g, n, , v] = chWant(t, a), u = userOf(t, need(a, 'User')).upn;
    if (![...v.o, ...v.m].includes(u)) throw new PsError(`${u} is not in the channel "${n}".`);
    if (v.o.includes(u) && v.o.length === 1) throw new PsError('The last owner of a channel cannot be removed.', 'Make somebody else an owner first.');
    chSave(t, g, n, { o: v.o.filter(x => x !== u), m: [...v.m.filter(x => x !== u), ...(a.Role ? [u] : [])] });
  }],
});
{
  const [def, allow] = POLICY.TeamsMessagingPolicy;
  addPolicies({ TeamsMessagingPolicy: [{ ...def, AllowUserTranslation: true, AllowImmersiveReader: true, AllowSmartReply: true, UsersCanDeleteBotMessages: false, ChatPermissionRole: 'Restricted', AllowFullChatPermissionUserToDeleteAnyMessage: false, DesignerForBackgroundsAndImages: 'Enabled' }, { ...allow, ChatPermissionRole: ['Full', 'Limited', 'Restricted'], DesignerForBackgroundsAndImages: ['Enabled', 'Disabled'] }] });
  const onOff = ['Enabled', 'Disabled'];
  addConfigs({ TeamsMessagingConfiguration: [{ CustomEmojis: true, FileTypeCheck: 'Enabled', FileTypeCustomizationSetting: 'MicrosoftRecommendedBlockList', FileTypeBlockList: [], UrlReputationCheck: 'Enabled', ReportIncorrectSecurityDetections: 'Enabled' }, { FileTypeCheck: onOff, FileTypeCustomizationSetting: ['MicrosoftRecommendedBlockList', 'CustomBlockList'], UrlReputationCheck: onOff, ReportIncorrectSecurityDetections: onOff }] });
}

/* ---------- apps: the catalog, who may use an app, and for whom it is installed ---------- */
// Only what differs from this list is kept, in ctx.t.store.messages.apps. A name is a group of the practice company.
const APPS = [['Bookings', 'global', 'Everyone'], ['Fabrikam Boards', 'global', 'Everyone'], ['Litware Polls', 'global', 'UsersandGroups', 'Marketing'], ['Shelf Check', 'organization', 'Noone']];
const KINDS = ['Everyone', 'UsersandGroups', 'Noone'], arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const appId = n => makeId(`app ${n}`);
const appsOf = t => t.store.messages?.apps ?? APPS.map(([name, dist, kind, g]) => ({ id: appId(name), name, dist, blocked: false, avail: { kind, users: [], groups: g ? [t.groups.find(x => x.name === g)?.id].filter(Boolean) : [] }, inst: { kind: 'Noone', users: [], groups: [] } }));
const appOf = (all, v) => { const a = all.find(x => x.id === String(v?.Id ?? v).toLowerCase()); if (!a) throw new PsError(`App "${v?.Id ?? v}" was not found.`, 'It wants the Id of the app, not its name. Get-TeamsApp -DisplayName shows it.'); return a; };
const keepApps = (t, all) => { t.store.messages = { ...t.store.messages, apps: all }; };
const who = (k, x) => ({ __type: 'AppScope', __id: `${x.kind}:${x.users}:${x.groups}`, __str: x.kind, [k]: x.kind, Users: x.users, Groups: x.groups });
const appInfo = a => ({ __type: 'M365App', __id: a.id, __list: 1, Id: a.id, IsBlocked: a.blocked ? 'Blocked' : 'Unblocked', AvailableTo: who('AssignmentType', a.avail), InstalledFor: who('AppInstallType', a.inst) });
const catalog = a => ({ __type: 'TeamsApp', __id: a.id, __cols: ['DisplayName', 'Id', 'DistributionMethod'], Id: a.id, ExternalId: makeId(`manifest ${a.name}`), DisplayName: a.name, DistributionMethod: a.dist });
// Changes one scope: who may use the app, or for whom it is installed.
function scope(t, now, kind, op, users, groups, names) {
  const k = KINDS.find(x => x.toLowerCase() === String(kind).toLowerCase());
  if (!k) throw new PsError(`Cannot validate argument on parameter '${names[0]}'.`, 'Choose Everyone, UsersAndGroups or Noone.');
  if (k !== 'UsersandGroups') return { kind: k, users: [], groups: [] };
  const add = /^add$/i.test(op ?? ''); if (!add && !/^remove$/i.test(op ?? '')) throw new PsError(`With UsersAndGroups, the parameter ${names[1]} is needed.`, `Add -${names[1]} Add, or -${names[1]} Remove.`);
  const u = arr(users).map(x => userOf(t, x).id), g = arr(groups).map(x => groupOf(t, x).id); if (!u.length && !g.length) throw new PsError('No user and no group is named.', `Add -${names[2]} or -${names[3]} with identifiers.`);
  const old = now.kind === k ? now : { users: [], groups: [] }, mix = (a, b) => (add ? [...new Set([...a, ...b])] : a.filter(x => !b.includes(x))).sort();
  return { kind: k, users: mix(old.users, u), groups: mix(old.groups, g) };
}
const join = (a, b) => (a.kind === 'Everyone' || b.kind === 'Noone' ? a : b.kind === 'Everyone' ? b : { kind: b.kind, users: [...new Set([...a.users, ...b.users])].sort(), groups: [...new Set([...a.groups, ...b.groups])].sort() });
add('teams', {
  'Get-TeamsApp': [['Id', 'ExternalId', 'DisplayName', 'DistributionMethod'], (a, i, { t }) => appsOf(t).map(catalog).filter(x => ['Id', 'ExternalId', 'DisplayName', 'DistributionMethod'].every(k => a[k] === undefined || String(a[k]).toLowerCase() === x[k].toLowerCase()))],
  'Get-AllM365TeamsApps': [[], (a, i, { t }) => appsOf(t).map(x => ({ ...appInfo(x), __list: undefined, __cols: ['Id', 'IsBlocked', 'AvailableTo', 'InstalledFor'] }))],
  'Get-M365TeamsApp': [['Id'], (a, i, { t }) => [appInfo(appOf(appsOf(t), need(a, 'Id')))]],
  'Update-M365TeamsApp': [['Id', 'IsBlocked', 'AppAssignmentType', 'OperationType', 'Users', 'Groups', 'AppInstallType', 'InstallForOperationType', 'InstallForUsers', 'InstallForGroups', 'InstallVersion'], (a, i, { t }) => {
    const all = structuredClone(appsOf(t)), x = appOf(all, need(a, 'Id'));
    if (!['IsBlocked', 'AppAssignmentType', 'AppInstallType'].some(k => k in a)) throw new PsError('Nothing to change.', 'Add -IsBlocked, -AppAssignmentType or -AppInstallType.');
    if ('IsBlocked' in a) { if (typeof a.IsBlocked !== 'boolean') throw new PsError('Cannot convert the value of IsBlocked to true or false.', 'Write $true or $false, with the dollar sign.'); x.blocked = a.IsBlocked; }
    if (a.AppAssignmentType) x.avail = scope(t, x.avail, a.AppAssignmentType, a.OperationType, a.Users, a.Groups, ['AppAssignmentType', 'OperationType', 'Users', 'Groups']);
    if (a.AppInstallType) { x.inst = scope(t, x.inst, a.AppInstallType, a.InstallForOperationType, a.InstallForUsers, a.InstallForGroups, ['AppInstallType', 'InstallForOperationType', 'InstallForUsers', 'InstallForGroups']); x.avail = join(x.avail, x.inst); }
    keepApps(t, all);
  }],
  'New-TeamsApp': [['DistributionMethod', 'Path'], (a, i, { t }) => {
    if (String(need(a, 'DistributionMethod')).toLowerCase() !== 'organization') throw new PsError("Cannot validate argument on parameter 'DistributionMethod'.", 'Your own catalog is called organization.');
    const file = String(need(a, 'Path')).split(/[\\/]/).pop(), all = structuredClone(appsOf(t)); if (!/\.zip$/i.test(file)) throw new PsError(`"${file}" is not an app package.`, 'A Teams app comes as a .zip file.');
    const name = file.slice(0, -4).split(/[-_ ]/).map(w => w && w[0].toUpperCase() + w.slice(1)).join(' '); if (all.some(x => x.name === name)) throw new PsError('An app with the same id already exists in the catalog.', 'Set-TeamsApp puts a new version in its place.');
    const n = { id: appId(name), name, dist: 'organization', blocked: false, avail: { kind: 'Everyone', users: [], groups: [] }, inst: { kind: 'Noone', users: [], groups: [] } };
    keepApps(t, [...all, n]); return [catalog(n)];
  }],
  'Remove-TeamsApp': [['Id'], (a, i, { t }) => { const all = appsOf(t), x = appOf(all, need(a, 'Id')); if (x.dist !== 'organization') throw new PsError('Only apps of your own organization can be removed.', 'A store app can be blocked: Update-M365TeamsApp -IsBlocked $true.'); keepApps(t, all.filter(y => y !== x)); }],
});
