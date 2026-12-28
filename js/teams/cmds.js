// The cmdlets of the practice console: policies, teams, channels, people, and groups, on the practice company in
// certs/ms700/tenant.js. Other areas add theirs in files of their own.
// Only settings and defaults that Microsoft documents are here. The console tells the reader that the real ones have more.
import { PsError, wild, show } from './ps.js';
import { id } from '../../certs/ms700/tenant.js';
const low = s => String(s ?? '').toLowerCase(), list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
export const need = (a, k, how) => { if (a[k] === undefined || a[k] === '') throw new PsError(`Cannot process the command because the parameter ${k} is missing.`, how || `Add -${k} and a value.`); return a[k]; };
const oneOf = (v, all, name) => { const hit = all.find(x => low(x) === low(v)); if (!hit) throw new PsError(`Cannot validate argument on parameter '${name}'. "${show(v)}" is not one of its values.`, `Choose one of ${all.join(', ')}.`); return hit; };

/* ---------- finding things ---------- */
export const userOf = (t, v) => { const s = low(typeof v === 'object' && v ? v.UserPrincipalName ?? v.User ?? v.Id ?? v.Identity : v), u = t.users.find(x => [x.upn, x.id, x.mail].map(low).includes(s)); if (!u) throw new PsError(`User "${show(v)}" was not found.`, 'Get-CsOnlineUser lists everybody. Use the whole sign-in name, such as ana.lima@contoso.com.'); return u; };
export const groupOf = (t, v) => { const s = low(typeof v === 'object' && v ? v.GroupId ?? v.Id : v), g = t.groups.find(x => [x.id, mail(x)].map(low).includes(s)); if (!g) throw new PsError(`Group "${show(v)}" was not found.`, 'It wants the identifier (GroupId or Id), not the display name.'); return g; };
const teamOf = (t, v) => { const g = groupOf(t, v); if (g.kind !== 'team') throw new PsError(`No team found with GroupId ${g.id}.`, 'This group has no team.'); return g; };
const nick = g => g.nick || g.name.replace(/[^\w]/g, ''), mail = g => `${nick(g)}@contoso.com`;
// Many cmdlets take the identifier from the pipeline.
const from = (a, input, key, f) => { const v = a[key] ?? (input?.length ? input : undefined); if (v === undefined) need(a, key); return list(v).flatMap(x => f(x) ?? []); };

/* ---------- policies ---------- */
// type: [settings of Global with their documented defaults, allowed values of settings that have a fixed list]
const LOBBY = ['Everyone', 'EveryoneInSameAndFederatedCompany', 'EveryoneInCompany', 'EveryoneInCompanyExcludingGuests', 'InvitedUsers', 'OrganizerOnly'];
export const POLICY = {
  TeamsMeetingPolicy: [{ AllowPrivateMeetingScheduling: true, AllowMeetNow: true, AllowPrivateMeetNow: true, AllowAnonymousUsersToJoinMeeting: true, AllowAnonymousUsersToStartMeeting: false, AutoAdmittedUsers: 'EveryoneInCompany', AllowPSTNUsersToBypassLobby: false, AllowCloudRecording: true, NewMeetingRecordingExpirationDays: 120, AllowTranscription: true, MeetingChatEnabledType: 'Enabled', StreamingAttendeeMode: 'Disabled', MediaBitRateKb: 50000 }, { AutoAdmittedUsers: LOBBY, MeetingChatEnabledType: ['Enabled', 'EnabledExceptAnonymous', 'Disabled'], StreamingAttendeeMode: ['Enabled', 'Disabled'] }],
  TeamsMessagingPolicy: [{ AllowUserChat: true, AllowUserEditMessage: true, AllowUserDeleteMessage: true, AllowOwnerDeleteMessage: false, AllowUserDeleteChat: true, AllowUrlPreviews: true, AllowGiphy: true, GiphyRatingType: 'Moderate', AllowMemes: true, AllowStickers: true, ReadReceiptsEnabledType: 'UserPreference', AllowPriorityMessages: true, AllowRemoveUser: true, AudioMessageEnabledType: 'ChatsAndChannels' }, { GiphyRatingType: ['Strict', 'Moderate', 'NoRestriction'], ReadReceiptsEnabledType: ['UserPreference', 'Everyone', 'None'], AudioMessageEnabledType: ['ChatsAndChannels', 'ChatsOnly', 'Disabled'] }],
  TeamsUpdateManagementPolicy: [{ AllowPublicPreview: 'FollowOfficePreview' }, { AllowPublicPreview: ['FollowOfficePreview', 'Enabled', 'Forced', 'Disabled'] }],
  TeamsChannelsPolicy: [{ AllowOrgWideTeamCreation: true, EnablePrivateTeamDiscovery: false, AllowPrivateChannelCreation: true, AllowSharedChannelCreation: true, AllowChannelSharingToExternalUser: true, AllowUserToParticipateInExternalSharedChannel: true }, {}],
  TeamsCallingPolicy: [{ AllowPrivateCalling: true, AllowVoicemail: 'UserOverride', AllowCallForwardingToUser: true, AllowCallForwardingToPhone: true, AllowCallGroups: true, AllowDelegation: true, PreventTollBypass: false, BusyOnBusyEnabledType: 'Disabled', AllowWebPSTNCalling: true, AllowSIPDevicesCalling: false }, { AllowVoicemail: ['AlwaysEnabled', 'AlwaysDisabled', 'UserOverride'], BusyOnBusyEnabledType: ['Enabled', 'Disabled', 'Unanswered', 'UserOverride'] }],
  TeamsAppSetupPolicy: [{ AllowSideLoading: false, AllowUserPinning: true }, {}],
};
// These can go to a user or stay Global, never to a group (lesson 1.3b).
const NO_GROUP = ['TeamsAppPermissionPolicy', 'TeamsUpgradePolicy', 'OnlineDialOutPolicy'];
const customs = (t, type) => (t.policies[type] ||= {});
const nameOf = (t, type, v) => { const n = String(v).replace(/^tag:/i, ''); if (/^global$/i.test(n)) return 'Global'; const hit = Object.keys(customs(t, type)).find(k => low(k) === low(n)); if (!hit) throw new PsError(`Policy "${v}" was not found.`, `Get-Cs${type} lists the policies of this type.`); return hit; };
const policy = (t, type, name) => ({ __type: type, __id: `${type}:${name}`, __list: 1, Identity: name === 'Global' ? name : `Tag:${name}`, ...POLICY[type][0], ...t.global[type], ...(name === 'Global' ? {} : customs(t, type)[name]) });
// Which policy of a type a person has, and from where: direct first, then the group with the lowest rank, then Global.
export function effective(t, u, type) {
  const all = u.direct[type] ? [['Direct', u.direct[type], '']] : [];
  for (const g of t.groupPolicy.filter(x => x.type === type).sort((x, y) => x.rank - y.rank)) { const o = t.groups.find(x => x.name === g.group); if (o && (o.members.includes(u.upn) || o.owners.includes(u.upn))) all.push(['Group', g.policy, o.id]); }
  return all;
}
const settings = (a, [def, allow]) => { const r = {}; for (const k of Object.keys(def)) if (k in a) { if (allow[k]) r[k] = oneOf(a[k], allow[k], k); else { if (typeof def[k] === 'boolean' && typeof a[k] !== 'boolean') throw new PsError(`Cannot convert "${show(a[k])}" to a true or false value for ${k}.`, 'Write $true or $false, with the dollar sign.'); r[k] = a[k]; } } return r; };
// Inserts at a rank and moves the others down, or puts it last without one. Ranks stay 1, 2, 3...
function rankIn(t, type, group, policyName, rank) {
  const same = t.groupPolicy.filter(x => x.type === type && x.group !== group).sort((x, y) => x.rank - y.rank);
  if (policyName) same.splice(Math.min(rank ? Math.max(rank, 1) - 1 : same.length, same.length), 0, { type, group, policy: policyName });
  same.forEach((x, i) => { x.rank = i + 1; });
  t.groupPolicy = [...t.groupPolicy.filter(x => x.type !== type), ...same];
}
const noGroup = type => { if (NO_GROUP.includes(type)) throw new PsError(`${type} cannot be assigned to a group.`, 'Assign it to users one by one or in a batch.'); };
function policyCmds(type) {
  const n = `Cs${type}`, keys = Object.keys(POLICY[type][0]), C = {};
  C[`Get-${n}`] = [['Identity', 'Filter'], (a, i, { t }) => (a.Identity ? [policy(t, type, nameOf(t, type, a.Identity))] : ['Global', ...Object.keys(customs(t, type))].filter(x => !a.Filter || wild(a.Filter).test(x === 'Global' ? x : `Tag:${x}`)).map(x => policy(t, type, x)))];
  C[`New-${n}`] = [['Identity', 'Description', ...keys], (a, i, { t }) => { const x = String(need(a, 'Identity')); if (low(x) === 'global' || Object.keys(customs(t, type)).some(k => low(k) === low(x))) throw new PsError(`A policy named "${x}" already exists.`, `Use Set-${n} to change it.`); customs(t, type)[x] = settings(a, POLICY[type]); return [policy(t, type, x)]; }];
  C[`Set-${n}`] = [['Identity', 'Description', ...keys], (a, i, { t }) => { const x = nameOf(t, type, a.Identity ?? 'Global'), s = settings(a, POLICY[type]); if (!Object.keys(s).length) throw new PsError('Nothing to change.', 'Name at least one setting and its new value.'); if (x === 'Global') t.global[type] = { ...t.global[type], ...s }; else Object.assign(customs(t, type)[x], s); }];
  C[`Remove-${n}`] = [['Identity'], (a, i, { t }) => { const x = nameOf(t, type, need(a, 'Identity')); if (x === 'Global') { delete t.global[type]; return ['(Global cannot be removed. It is back to the default settings.)']; } if (t.users.some(u => u.direct[type] === x) || t.groupPolicy.some(g => g.type === type && g.policy === x)) throw new PsError(`The policy "${x}" is currently assigned and cannot be deleted.`, 'Take it away from its users and groups first.'); delete customs(t, type)[x]; }];
  C[`Grant-${n}`] = [['Identity', 'PolicyName', 'Group', 'Rank', 'Global'], (a, input, { t }) => {
    if (!('PolicyName' in a)) need(a, 'PolicyName', 'Name the policy, or use $null to take the assignment away.');
    const p = a.PolicyName === null ? null : nameOf(t, type, a.PolicyName);
    if (a.Group) { noGroup(type); return rankIn(t, type, groupOf(t, a.Group).name, p, a.Rank); }
    if (a.Rank) throw new PsError('Rank belongs to a group assignment.', 'Add -Group, or leave out -Rank. A direct assignment always wins.');
    if (a.Global) { t.global[type] = p && p !== 'Global' ? { ...customs(t, type)[p] } : {}; return []; }
    return from(a, input, 'Identity', x => { const u = userOf(t, x); if (p && p !== 'Global') u.direct[type] = p; else delete u.direct[type]; });
  }];
  return C;
}
const source = (type, all) => ({ __type: 'UserPolicyAssignment', __id: `${type}:${all[0][1]}`, __cols: ['PolicyType', 'PolicyName', 'PolicySource'], PolicyType: type, PolicyName: all[0][1], PolicySource: all.map(([AssignmentType, PolicyName, Reference]) => ({ __type: 'PolicySource', __id: `${AssignmentType}:${PolicyName}`, __str: PolicyName, __cols: ['AssignmentType', 'PolicyName', 'Reference'], AssignmentType, PolicyName, Reference })) });
const typeOf = v => oneOf(v, [...new Set([...Object.keys(POLICY), ...NO_GROUP])], 'PolicyType');

/* ---------- teams, people, and groups ---------- */
const team = g => ({ __type: 'Team', __id: g.id, __cols: ['GroupId', 'DisplayName', 'Visibility', 'Archived', 'MailNickName', 'Description'], GroupId: g.id, DisplayName: g.name, Visibility: g.visibility, Archived: !!g.archived, MailNickName: nick(g), Description: g.description || '' });
const person = u => ({ __type: 'User', __id: u.upn, UserId: u.id, User: u.upn, Name: u.name });
const online = (t, u) => ({ __type: 'OnlineUser', __id: u.upn, __cols: ['DisplayName', 'UserPrincipalName', 'Department', 'Title'], Identity: u.id, DisplayName: u.name, UserPrincipalName: u.upn, Department: u.dept, Title: u.title, ...Object.fromEntries(Object.keys(POLICY).map(k => [k, u.direct[k] || ''])) });
const mg = u => ({ __type: 'MgUser', __id: u.upn, __cols: ['DisplayName', 'Id', 'Mail', 'UserPrincipalName'], DisplayName: u.name, Id: u.id, Mail: u.mail || u.upn, UserPrincipalName: u.upn, UserType: u.type, Department: u.dept, JobTitle: u.title });
const group = g => ({ __type: 'MgGroup', __id: g.id, __cols: ['DisplayName', 'Id', 'MailNickname', 'GroupTypes'], DisplayName: g.name, Id: g.id, MailNickname: nick(g), GroupTypes: g.kind === 'security' ? [] : ['Unified'], Description: g.description || '', Visibility: g.visibility || '', Mail: g.kind === 'security' ? '' : mail(g), ...(g.deletedOn ? { DeletedDateTime: g.deletedOn } : {}) });
// The simple form of an OData filter: property eq 'value', or startsWith(property,'value').
export const odata = (f, rows) => { if (!f) return rows; const e = /^\s*(\w+)\s+(eq|ne)\s+(?:'([^']*)'|(\w+))\s*$/i.exec(f), s = /^\s*startswith\(\s*(\w+)\s*,\s*'([^']*)'\s*\)\s*$/i.exec(f); if (!e && !s) throw new PsError(`Invalid filter clause: ${f}`, 'Graph filters look like this: "userType eq \'Guest\'". Text goes in single quotes.'); const key = (o, k) => o[Object.keys(o).find(x => low(x) === low(k))]; return rows.filter(o => (e ? (low(key(o, e[1])) === low(e[3] ?? e[4])) === (low(e[2]) === 'eq') : low(key(o, s[1])).startsWith(low(s[2])))); };
const ROLE = ['Member', 'Owner'];
function newTeam(t, a) {
  if (a.GroupId) {
    if (a.DisplayName || a.Visibility || a.Description || a.MailNickName) throw new PsError('GroupId cannot be combined with a name, description or visibility.', 'The team takes these from the group.');
    const g = groupOf(t, a.GroupId);
    if (g.kind === 'security') throw new PsError('A security group cannot get a team.', 'Only a Microsoft 365 group can.');
    if (g.kind === 'team') throw new PsError('This group already has a team.');
    if (!g.owners.length) throw new PsError('The group has no owner.', 'Add an owner first.');
    g.kind = 'team'; g.channels = [['General', 'Standard']]; return [team(g)];
  }
  const name = String(need(a, 'DisplayName')), g = { id: id(name + t.groups.filter(x => x.name === name).length), name, nick: a.MailNickName, kind: 'team', owners: [a.Owner ? userOf(t, a.Owner).upn : 'noor.aziz@contoso.com'], members: [], visibility: oneOf(a.Visibility ?? 'Private', ['Private', 'Public', 'HiddenMembership'], 'Visibility'), description: a.Description || '', channels: [['General', 'Standard']] };
  t.groups.push(g); return [team(g)];
}
const writable = g => { if (g.archived) throw new PsError(`The team "${g.name}" is archived and read-only.`, 'Set-TeamArchivedState brings it back.'); return g; };
const chan = (g, n) => { const c = g.channels.find(x => low(x[0]) === low(n)); if (!c) throw new PsError(`Channel "${n}" was not found.`, 'Get-TeamChannel lists the channels of a team.'); return c; };
const channel = (g, [n, k]) => ({ __type: 'Channel', __id: `${g.id}/${n}`, __cols: ['Id', 'DisplayName', 'MembershipType'], Id: `19:${id(g.name + n).replace(/-/g, '')}@thread.tacv2`, DisplayName: n, Description: '', MembershipType: k });

const TEAMS = {
  'Get-Team': [['GroupId', 'User', 'Archived', 'Visibility', 'DisplayName', 'MailNickName'], (a, i, { t }) => t.groups.filter(g => g.kind === 'team' && (!a.GroupId || g.id === a.GroupId) && (!a.User || [...g.owners, ...g.members].includes(userOf(t, a.User).upn)) && (a.Archived === undefined || !!g.archived === a.Archived) && (!a.Visibility || low(g.visibility) === low(a.Visibility)) && (!a.DisplayName || g.name.includes(a.DisplayName)) && (!a.MailNickName || nick(g).includes(a.MailNickName))).map(team)],
  'New-Team': [['DisplayName', 'Description', 'MailNickName', 'Visibility', 'Owner', 'GroupId'], (a, i, { t }) => newTeam(t, a)],
  'Set-Team': [['GroupId', 'DisplayName', 'Description', 'Visibility'], (a, input, { t }) => from(a, input, 'GroupId', x => { const g = writable(teamOf(t, x)); if (a.DisplayName) g.name = a.DisplayName; if (a.Description !== undefined) g.description = a.Description; if (a.Visibility) g.visibility = oneOf(a.Visibility, ['Private', 'Public'], 'Visibility'); return team(g); })],
  'Remove-Team': [['GroupId'], (a, input, { t }) => from(a, input, 'GroupId', x => { const g = teamOf(t, x); t.groups = t.groups.filter(y => y !== g); t.deleted.push({ ...g, deletedOn: '2026-12-14' }); })],
  'Set-TeamArchivedState': [['GroupId', 'Archived', 'SetSpoSiteReadOnlyForMembers'], (a, input, { t }) => { need(a, 'Archived', 'Write -Archived:$true or -Archived:$false.'); return from(a, input, 'GroupId', x => { const g = teamOf(t, x); g.archived = a.Archived === true; if (g.archived && a.SetSpoSiteReadOnlyForMembers) g.siteReadOnly = true; else delete g.siteReadOnly; if (!g.archived) delete g.archived; }); }],
  'Get-TeamUser': [['GroupId', 'Role'], (a, input, { t }) => from(a, input, 'GroupId', x => { const g = teamOf(t, x); return [...g.owners.map(u => [u, 'owner']), ...g.members.map(u => [u, /#EXT#/.test(u) ? 'guest' : 'member'])].filter(([, r]) => !a.Role || low(a.Role) === r).map(([u, r]) => ({ ...person(userOf(t, u)), Role: r })); })],
  'Add-TeamUser': [['GroupId', 'User', 'Role'], (a, input, { t }) => { const u = userOf(t, need(a, 'User')).upn, owner = oneOf(a.Role ?? 'Member', ROLE, 'Role') === 'Owner'; if (owner && /#EXT#/.test(u)) throw new PsError('A guest cannot be an owner.'); return from(a, input, 'GroupId', x => { const g = writable(teamOf(t, x)); if (owner) { g.members = g.members.filter(y => y !== u); if (!g.owners.includes(u)) g.owners.push(u); } else if (!g.owners.includes(u) && !g.members.includes(u)) g.members.push(u); }); }],
  'Remove-TeamUser': [['GroupId', 'User', 'Role'], (a, input, { t }) => { const u = userOf(t, need(a, 'User')).upn; return from(a, input, 'GroupId', x => { const g = writable(teamOf(t, x)); if (![...g.owners, ...g.members].includes(u)) throw new PsError(`${u} is not in "${g.name}".`); if (g.owners.includes(u) && g.owners.length === 1) throw new PsError('The last owner of a team cannot be removed.', 'Add a second owner first.'); const demote = a.Role && g.owners.includes(u); g.owners = g.owners.filter(y => y !== u); g.members = g.members.filter(y => y !== u); if (demote) g.members.push(u); }); }],
  'Get-TeamChannel': [['GroupId', 'MembershipType'], (a, input, { t }) => from(a, input, 'GroupId', x => { const g = teamOf(t, x); return g.channels.filter(c => !a.MembershipType || low(a.MembershipType) === low(c[1])).map(c => channel(g, c)); })],
  'New-TeamChannel': [['GroupId', 'DisplayName', 'Description', 'MembershipType', 'Owner'], (a, input, { t }) => { const n = need(a, 'DisplayName'), k = oneOf(a.MembershipType ?? 'Standard', ['Standard', 'Private', 'Shared'], 'MembershipType'); if (a.Owner) userOf(t, a.Owner); return from(a, input, 'GroupId', x => { const g = writable(teamOf(t, x)); if (g.channels.some(c => low(c[0]) === low(n))) throw new PsError(`A channel named "${n}" already exists.`); g.channels.push([n, k]); return channel(g, [n, k]); }); }],
  'Set-TeamChannel': [['GroupId', 'CurrentDisplayName', 'NewDisplayName', 'Description'], (a, i, { t }) => { const g = writable(teamOf(t, need(a, 'GroupId'))), c = chan(g, need(a, 'CurrentDisplayName')); if (a.NewDisplayName) c[0] = a.NewDisplayName; return [channel(g, c)]; }],
  'Remove-TeamChannel': [['GroupId', 'DisplayName'], (a, i, { t }) => { const g = writable(teamOf(t, need(a, 'GroupId'))), c = chan(g, need(a, 'DisplayName')); if (c[0] === 'General') throw new PsError('The General channel cannot be deleted.'); g.channels = g.channels.filter(x => x !== c); }],
  'Get-CsOnlineUser': [['Identity', 'Filter'], (a, input, { t }) => (a.Identity || input?.length ? from(a, input, 'Identity', x => online(t, userOf(t, x))) : t.users.filter(u => u.type === 'Member').map(u => online(t, u))).filter(o => { if (!a.Filter) return true; const m = /^\s*(\w+)\s+-(eq|ne|like)\s+["']([^"']*)["']\s*$/i.exec(a.Filter); if (!m) throw new PsError(`The filter "${show(a.Filter)}" could not be read.`, 'Write it as text: -Filter "Department -eq \'Retail\'".'); const k = Object.keys(o).find(x => low(x) === low(m[1])), hit = wild(m[3]).test(o[k] ?? ''); return low(m[2]) === 'ne' ? !hit : hit; })],
  'Get-CsUserPolicyAssignment': [['Identity', 'PolicyType'], (a, input, { t }) => from(a, input, 'Identity', x => { const u = userOf(t, x), r = (a.PolicyType ? [typeOf(a.PolicyType)] : Object.keys(POLICY)).map(k => [k, effective(t, u, k)]).filter(y => y[1].length).map(y => source(...y)); return r.length ? r : a.PolicyType ? [`(${u.name} has no assignment of this type, so Global applies.)`] : ['(No assignments. Global applies for every type.)']; })],
  'Get-CsGroupPolicyAssignment': [['PolicyType', 'GroupId'], (a, i, { t }) => t.groupPolicy.filter(g => (!a.PolicyType || g.type === typeOf(a.PolicyType)) && (!a.GroupId || g.group === groupOf(t, a.GroupId).name)).sort((x, y) => x.type.localeCompare(y.type) || x.rank - y.rank).map(g => ({ __type: 'GroupPolicy', __id: `${g.type}:${g.group}`, GroupId: t.groups.find(x => x.name === g.group)?.id, PolicyType: g.type, PolicyName: g.policy, Rank: g.rank }))],
  'New-CsGroupPolicyAssignment': [['GroupId', 'PolicyType', 'PolicyName', 'Rank'], (a, i, { t }) => { const k = typeOf(need(a, 'PolicyType')); noGroup(k); const g = groupOf(t, need(a, 'GroupId')).name; if (t.groupPolicy.some(x => x.type === k && x.group === g)) throw new PsError('This group already has a policy of this type.', 'Remove it first, or use Grant with -Group.'); rankIn(t, k, g, nameOf(t, k, need(a, 'PolicyName')), a.Rank); }],
  'Remove-CsGroupPolicyAssignment': [['GroupId', 'PolicyType'], (a, i, { t }) => rankIn(t, typeOf(need(a, 'PolicyType')), groupOf(t, need(a, 'GroupId')).name, null)],
  'New-CsBatchPolicyAssignmentOperation': [['PolicyType', 'PolicyName', 'Identity', 'OperationName'], (a, input, { t }) => { const k = typeOf(need(a, 'PolicyType')); need(a, 'PolicyName'); const p = a.PolicyName === null ? null : nameOf(t, k, a.PolicyName), who = list(a.Identity ?? input).flat(); if (!who.length) need(a, 'Identity'); const res = who.map(x => { try { const u = userOf(t, x); if (p && p !== 'Global') u.direct[k] = p; else delete u.direct[k]; return { __type: 'UserState', Id: u.upn, Result: 'Success', State: 'Completed' }; } catch { return { __type: 'UserState', Id: show(x), Result: 'User not found', State: 'Completed' }; } }), op = id(`batch${t.batches.length}`); t.batches.push({ op, name: a.OperationName || '', k, p, res }); return [op]; }],
  'Get-CsBatchPolicyAssignmentOperation': [['OperationId'], (a, i, { t }) => t.batches.filter(b => !a.OperationId || b.op === a.OperationId).map(b => ({ __type: 'Batch', __id: b.op, __list: 1, OperationId: b.op, OperationName: b.name, OverallStatus: 'Completed', PolicyType: b.k, PolicyName: b.p || '', CompletedCount: b.res.length, ErrorCount: b.res.filter(r => r.Result !== 'Success').length, UserState: b.res.map(r => ({ ...r, __str: r.Id })) }))],
};
const GRAPH = {
  'Get-MgUser': [['UserId', 'Filter', 'All', 'Property', 'Top', 'ConsistencyLevel'], (a, i, { t }) => { const r = odata(a.Filter, (a.UserId ? [userOf(t, a.UserId)] : t.users).map(mg)); return a.Top ? r.slice(0, a.Top) : r; }],
  'Remove-MgUser': [['UserId'], (a, input, { t }) => from(a, input, 'UserId', x => { const u = userOf(t, x); t.users = t.users.filter(y => y !== u); for (const g of t.groups) { g.owners = g.owners.filter(y => y !== u.upn); g.members = g.members.filter(y => y !== u.upn); } })],
  'Get-MgGroup': [['GroupId', 'Filter', 'All', 'Property', 'Top'], (a, i, { t }) => odata(a.Filter, (a.GroupId ? [groupOf(t, a.GroupId)] : t.groups).map(group))],
  'Get-MgGroupMember': [['GroupId', 'All'], (a, i, { t }) => { const g = groupOf(t, need(a, 'GroupId')); return [...g.owners, ...g.members].map(u => mg(userOf(t, u))); }],
  'Get-MgDirectoryDeletedItemAsGroup': [['DirectoryObjectId', 'All'], (a, i, { t }) => t.deleted.filter(g => !a.DirectoryObjectId || g.id === a.DirectoryObjectId).map(g => ({ ...group(g), __cols: ['Id', 'DisplayName', 'DeletedDateTime'] }))],
  'Restore-MgDirectoryDeletedItem': [['DirectoryObjectId'], (a, i, { t }) => { const g = t.deleted.find(x => x.id === need(a, 'DirectoryObjectId')); if (!g) throw new PsError(`Resource '${show(a.DirectoryObjectId)}' does not exist.`, 'Get-MgDirectoryDeletedItemAsGroup lists what can still be restored.'); t.deleted = t.deleted.filter(x => x !== g); delete g.deletedOn; t.groups.push(g); return [{ __type: 'Restored', __id: g.id, Id: g.id, DeletedDateTime: '' }]; }],
  'Remove-MgDirectoryDeletedItem': [['DirectoryObjectId'], (a, i, { t }) => { const g = t.deleted.find(x => x.id === need(a, 'DirectoryObjectId')); if (!g) throw new PsError(`Resource '${show(a.DirectoryObjectId)}' does not exist.`); t.deleted = t.deleted.filter(x => x !== g); }],
};
const signIn = (mod, text) => (a, i, ctx) => { ctx.connected.add(mod); return [text]; };
const CONNECT = {
  'Connect-MicrosoftTeams': [['TenantId'], signIn('teams', '(signed in to Teams as noor.aziz@contoso.com)')],
  'Connect-MgGraph': [['Scopes', 'TenantId', 'NoWelcome'], signIn('graph', '(signed in to Microsoft Graph as noor.aziz@contoso.com)')],
  'Connect-ExchangeOnline': [['UserPrincipalName'], signIn('exchange', '(signed in to Exchange Online)')],
  'Connect-IPPSSession': [['UserPrincipalName'], signIn('purview', '(signed in to Security & Compliance)')],
  'Connect-SPOService': [['Url'], (a, i, ctx) => { need(a, 'Url', 'For example: -Url https://contoso-admin.sharepoint.com'); ctx.connected.add('sharepoint'); return ['(signed in to SharePoint Online)']; }],
};
export const CMDS = {};
// module: which sign-in the cmdlets need, or '' for none. table: { 'Verb-Noun': [[parameters], run(args, input, ctx)] }
// Cmdlets of one area are in cmds-<area>.js, which console.js loads.
export const add = (module, table) => { for (const [name, [params, run]] of Object.entries(table)) CMDS[low(name)] = { name, module, params, run }; };
add('', CONNECT); add('graph', GRAPH); add('teams', TEAMS);
for (const type of Object.keys(POLICY)) add('teams', policyCmds(type));
// A new policy type or an organization-wide configuration for one lesson: { type: [defaults, allowed values] }.
export function addPolicies(types) { Object.assign(POLICY, types); for (const type of Object.keys(types)) add('teams', policyCmds(type)); }
const CONFIG = {};
export function addConfigs(types) {
  Object.assign(CONFIG, types);
  for (const type of Object.keys(types)) add('teams', {
    [`Get-Cs${type}`]: [['Identity'], (a, i, { t }) => [{ __type: type, __id: type, __list: 1, Identity: 'Global', ...CONFIG[type][0], ...t.config[type] }]],
    [`Set-Cs${type}`]: [['Identity', ...Object.keys(CONFIG[type][0])], (a, i, { t }) => { if (a.Identity !== undefined && low(a.Identity) !== 'global') throw new PsError(`There is no configuration named "${show(a.Identity)}".`, 'It exists once for the whole organization, as Global.'); const s = settings(a, CONFIG[type]); if (!Object.keys(s).length) throw new PsError('Nothing to change.', 'Name at least one setting and its new value.'); t.config[type] = { ...t.config[type], ...s }; }],
  });
}
addConfigs({
  TeamsMeetingConfiguration: [{ DisableAnonymousJoin: false, EnableQoS: false, ClientMediaPortRangeEnabled: false, ClientAudioPort: 50000, ClientAudioPortRange: 20, ClientVideoPort: 50020, ClientVideoPortRange: 20, ClientAppSharingPort: 50040, ClientAppSharingPortRange: 20, HelpURL: '' }, {}],
  TeamsClientConfiguration: [{ AllowGuestUser: true }, {}],
});
