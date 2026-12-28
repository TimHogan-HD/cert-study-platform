// Cmdlets of the practice console for the governance lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.governance.
import { add, need, userOf, groupOf, odata, CMDS, addPolicies, addConfigs } from './cmds.js';
import { PsError, show, get } from './ps.js';
import { id } from '../../certs/ms700/tenant.js';
const low = s => String(s ?? '').toLowerCase(), list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const box = t => (t.store.governance ||= {}), read = t => t.store.governance || {};
const from = (a, input, key, f) => { const v = a[key] ?? (input?.length ? input : undefined); if (v === undefined) need(a, key); return list(v).flatMap(x => f(x) ?? []); };

/* ---------- the settings object Group.Unified: who may create groups, names, blocked words ---------- */
const TEMPLATE = '62375ab9-6b52-47ed-826b-58e47e0e304b', SETTING = id('Group.Unified');
const DEFAULTS = { EnableGroupCreation: 'True', GroupCreationAllowedGroupId: '', PrefixSuffixNamingRequirement: '', CustomBlockedWordsList: '', EnableMIPLabels: 'False', AllowToAddGuests: 'True', AllowGuestsToAccessGroups: 'True', AllowGuestsToBeGroupOwner: 'False', UsageGuidelinesUrl: '', GuestUsageGuidelinesUrl: '' };
const setting = v => ({ __type: 'DirectorySetting', __id: SETTING, __cols: ['Id', 'DisplayName', 'TemplateId'], Id: SETTING, DisplayName: 'Group.Unified', TemplateId: TEMPLATE, Values: Object.entries(v).map(([Name, Value]) => ({ __type: 'SettingValue', __id: `${Name}=${Value}`, __str: Name, __cols: ['Name', 'Value'], Name, Value })) });
function values(t, body) {
  const out = {};
  for (const x of list(get(body, 'values'))) {
    const n = Object.keys(DEFAULTS).find(k => low(k) === low(get(x, 'name'))), v = show(get(x, 'value')).trim();
    if (!n) throw new PsError(`The setting "${show(get(x, 'name'))}" does not exist in the template Group.Unified.`, 'Each value is @{ name = "..."; value = "..." }. The names are listed under Values.');
    if (/^(True|False)$/.test(DEFAULTS[n])) { if (!/^(true|false)$/i.test(v)) throw new PsError(`"${v}" is not a valid value for ${n}.`, 'Use "true" or "false".'); out[n] = low(v) === 'true' ? 'True' : 'False'; } else if (n === 'GroupCreationAllowedGroupId' && v) {
      if (/[,\s]/.test(v)) throw new PsError('GroupCreationAllowedGroupId takes one group.', 'Put the other groups inside that one.');
      out[n] = groupOf(t, v).id;
    } else if (n === 'PrefixSuffixNamingRequirement' && v && v.split('[GroupName]').length !== 2) throw new PsError('PrefixSuffixNamingRequirement must contain [GroupName] once.', 'For example: GRP_[GroupName]_[Department]');
    else out[n] = n === 'CustomBlockedWordsList' ? v.split(',').map(w => w.trim()).filter(Boolean).join(',') : v;
  }
  return out;
}
const group = CMDS['get-mggroup'];
const SETTINGS = {
  'Get-MgBetaDirectorySetting': [['DirectorySettingId', 'All'], (a, i, { t }) => { const v = read(t).settings; if (a.DirectorySettingId && (!v || a.DirectorySettingId !== SETTING)) throw new PsError(`Resource '${show(a.DirectorySettingId)}' does not exist.`); return v ? [setting(v)] : []; }],
  'New-MgBetaDirectorySetting': [['BodyParameter'], (a, i, { t }) => { const b = need(a, 'BodyParameter'); if (low(get(b, 'templateId')) !== TEMPLATE) throw new PsError('The template was not found.', `The template of Group.Unified is ${TEMPLATE}.`); if (read(t).settings) throw new PsError('A setting object for this template already exists.', 'Use Update-MgBetaDirectorySetting.'); box(t).settings = { ...DEFAULTS, ...values(t, b) }; return [setting(t.store.governance.settings)]; }],
  'Update-MgBetaDirectorySetting': [['DirectorySettingId', 'BodyParameter'], (a, i, { t }) => { const s = read(t).settings, v = need(a, 'DirectorySettingId', 'Get-MgBetaDirectorySetting shows the Id.'); if (!s || v !== SETTING) throw new PsError(`Resource '${show(v)}' does not exist.`, 'Get-MgBetaDirectorySetting shows the Id.'); const n = values(t, need(a, 'BodyParameter')); if (!Object.keys(n).length) throw new PsError('Nothing to change.', 'The body needs values = @( @{ name = "..."; value = "..." } ).'); Object.assign(s, n); }],
  'Get-MgBetaGroup': [group.params, group.run],
};

/* ---------- the expiration policy: one for the organization ---------- */
const LIFE = id('groupLifecyclePolicy'), KINDS = ['All', 'Selected', 'None'];
const life = p => ({ __type: 'LifecyclePolicy', __id: LIFE, __cols: ['Id', 'AlternateNotificationEmails', 'GroupLifetimeInDays', 'ManagedGroupTypes'], Id: LIFE, AlternateNotificationEmails: p.mail, GroupLifetimeInDays: p.days, ManagedGroupTypes: p.kind });
const kind = v => { const k = KINDS.find(x => low(x) === low(v)); if (!k) throw new PsError(`"${show(v)}" is not a value of ManagedGroupTypes.`, 'Choose All, Selected, or None.'); return k; };
const days = v => { if (typeof v !== 'number' || v < 30) throw new PsError(`A lifetime of "${show(v)}" days is not allowed.`, 'The shortest lifetime is 30 days.'); return v; };
const policy = (t, a) => { const p = read(t).life; if (!p || need(a, 'GroupLifecyclePolicyId', 'Get-MgGroupLifecyclePolicy shows the Id.') !== LIFE) throw new PsError(`Resource '${show(a.GroupLifecyclePolicyId)}' does not exist.`, 'Get-MgGroupLifecyclePolicy shows the Id.'); return p; };
const unified = (t, v) => { const g = groupOf(t, v); if (g.kind === 'security') throw new PsError('Only Microsoft 365 groups can expire.'); return g; };
const LIFECYCLE = {
  'Get-MgGroupLifecyclePolicy': [['GroupLifecyclePolicyId', 'All'], (a, i, { t }) => (a.GroupLifecyclePolicyId ? [life(policy(t, a))] : read(t).life ? [life(read(t).life)] : [])],
  'New-MgGroupLifecyclePolicy': [['AlternateNotificationEmails', 'GroupLifetimeInDays', 'ManagedGroupTypes'], (a, i, { t }) => { if (read(t).life) throw new PsError('The organization already has a lifecycle policy.', 'There is only one. Change it with Update-MgGroupLifecyclePolicy.'); const p = { days: days(need(a, 'GroupLifetimeInDays')), kind: kind(need(a, 'ManagedGroupTypes')), mail: low(need(a, 'AlternateNotificationEmails', 'This address gets the mails for groups without an owner.')), groups: [] }; box(t).life = p; return [life(p)]; }],
  'Update-MgGroupLifecyclePolicy': [['GroupLifecyclePolicyId', 'AlternateNotificationEmails', 'GroupLifetimeInDays', 'ManagedGroupTypes'], (a, i, { t }) => { const p = policy(t, a); if (a.GroupLifetimeInDays !== undefined) p.days = days(a.GroupLifetimeInDays); if (a.ManagedGroupTypes) p.kind = kind(a.ManagedGroupTypes); if (a.AlternateNotificationEmails) p.mail = low(a.AlternateNotificationEmails); return [life(p)]; }],
  'Remove-MgGroupLifecyclePolicy': [['GroupLifecyclePolicyId'], (a, i, { t }) => { policy(t, a); delete t.store.governance.life; }],
  'Add-MgGroupToLifecyclePolicy': [['GroupLifecyclePolicyId', 'GroupId'], (a, i, { t }) => { const p = policy(t, a), g = unified(t, need(a, 'GroupId')); if (p.kind !== 'Selected') throw new PsError(`The policy covers ${low(p.kind)} groups, so none can be added.`, 'Set ManagedGroupTypes to Selected first.'); if (!p.groups.includes(g.name)) p.groups.push(g.name); return [{ __type: 'Done', __id: g.id, Value: true }]; }],
  'Remove-MgGroupFromLifecyclePolicy': [['GroupLifecyclePolicyId', 'GroupId'], (a, i, { t }) => { const p = policy(t, a), g = unified(t, need(a, 'GroupId')); p.groups = p.groups.filter(x => x !== g.name); return [{ __type: 'Done', __id: g.id, Value: true }]; }],
  'Invoke-MgRenewGroup': [['GroupId'], (a, input, { t }) => from(a, input, 'GroupId', x => { (box(t).renewed ||= {})[unified(t, x).name] = '2026-12-14'; })],
};

/* ---------- Graph requests, and the cmdlets that send them ---------- */
const team = (t, v) => { const g = t.groups.find(x => x.id === v); if (!g || g.kind !== 'team') throw new PsError(`404 Not Found. No team found with Group Id ${show(v)}.`, 'The address needs the identifier of the team.'); return g; };
const archive = (g, on, readOnly) => { if (on) { g.archived = true; if (readOnly) g.siteReadOnly = true; } else { delete g.archived; delete g.siteReadOnly; } };
const shape = (t, g) => ({ __type: 'GraphTeam', __id: g.id, __list: 1, id: g.id, displayName: g.name, description: g.description || '', visibility: low(g.visibility), isArchived: !!g.archived });
const answer = a => ({ __type: 'GraphAnswer', __id: a.map(x => x.__id).join(), __list: 1, '@odata.context': 'https://graph.microsoft.com/v1.0/$metadata#...', value: a });
const row = (kind, key, o) => ({ __type: kind, __id: key, __cols: Object.keys(o), __str: o.displayName, ...o });
const GROUP = g => row('GraphGroup', g.id, { id: g.id, displayName: g.name });
/* ---------- templates, and teams made from a template, a group, or another team ---------- */
const T = 'com.microsoft.teams.template.';
// [name, identifier, channels, number of apps], as Microsoft lists them. The last one is Contoso's own.
const TEMPLATES = [
  ['Manage a Project', T + 'ManageAProject', ['Announcements', 'Resources', 'Planning'], 10], ['Manage an Event', T + 'ManageAnEvent', ['Announcements', 'Budget', 'Content', 'Logistics', 'Planning', 'Marketing and PR'], 10],
  ['Onboard Employees', T + 'OnboardEmployees', ['Announcements', 'Employee Chat', 'Training'], 9], ['Adopt Office 365', T + 'AdoptOffice365', ['Announcements', 'Champions Corner', 'Team Forms', 'Calendar'], 4],
  ['Organize Help Desk', T + 'OrganizeHelpDesk', ['Announcements', 'FAQ'], 7], ['Incident Response', T + 'CoordinateIncidentResponse', ['Announcements', 'Logistics', 'Planning', 'Recovery', 'Urgent'], 10],
  ['Manage a Store', T + 'retailStore', ['Shift Handoff', 'Store Readiness', 'Learning'], 7], ['Retail for Managers', T + 'retailManagerCollaboration', ['Operations', 'Learning'], 5],
  ['Frontline Collaboration', T + 'Frontline', ['Announcements', 'Shift Handoff', 'Operations', 'Learning'], 6], ['Contoso Shop', id('Contoso Shop template'), ['Rota', 'Deliveries', 'Training'], 3],
];
const own = x => !x[1].startsWith(T);
const template = x => ({ __type: 'TeamTemplateSummary', __id: x[1], __cols: ['OdataId', 'Name', 'ChannelCount', 'AppCount'], OdataId: `/api/teamtemplates/v1.0/${x[1]}/${own(x) ? 'Tenant' : 'Public'}/en-US`, Name: x[0], ChannelCount: x[2].length + 1, AppCount: x[3] });
const inside = v => /\('?([^')]+)'?\)\s*$/.exec(show(v))?.[1] ?? show(v).split('/').pop();
const ACCEPTED = () => [];
function makeTeam(t, b) {
  const bind = get(b, 'template@odata.bind'), from = get(b, 'group@odata.bind');
  if (!bind) throw new PsError('400 Bad Request. The body has no template.', "Name one: \"template@odata.bind\" = \"https://graph.microsoft.com/v1.0/teamsTemplates('standard')\"");
  const key = low(inside(bind)), tpl = key === 'standard' ? ['standard', key, []] : TEMPLATES.find(x => [x[1], x[1].replace(T, '')].map(low).includes(key));
  if (!tpl) throw new PsError(`404 Not Found. No template "${inside(bind)}".`, 'Get-CsTeamTemplateList shows the templates.');
  if (from) { if (get(b, 'displayName') || get(b, 'members') || get(b, 'visibility')) throw new PsError('400 Bad Request. Name, visibility, and members come from the group.', 'Leave them out of the body.'); return groupTeam(t, inside(from), tpl); }
  const who = list(get(b, 'members')), owners = who.filter(m => list(get(m, 'roles')).map(low).includes('owner')).map(m => userOf(t, inside(get(m, 'user@odata.bind'))).upn), v = get(b, 'visibility');
  if (who.length && !owners.length) throw new PsError('400 Bad Request. The team needs an owner.', 'One of the members needs roles = @("owner").');
  return newOne(t, need({ displayName: get(b, 'displayName') }, 'displayName', 'The body needs displayName.'), v, get(b, 'description'), owners, tpl[2]);
}
function newOne(t, name, v, text, owners, chans) {
  CMDS['new-team'].run({ DisplayName: show(name), Visibility: v ? show(v) : 'Public', Description: text ? show(text) : undefined }, [], { t });
  const g = t.groups[t.groups.length - 1]; if (owners.length) g.owners = owners; g.channels.push(...chans.map(c => [c, 'Standard'])); return g;
}
function groupTeam(t, gid, tpl) { const g = groupOf(t, gid); if (g.kind === 'team') throw new PsError('409 Conflict. This group already has a team.'); CMDS['new-team'].run({ GroupId: g.id }, [], { t }); if (tpl) g.channels.push(...tpl[2].map(c => [c, 'Standard'])); return g; }
const PARTS = ['apps', 'channels', 'members', 'settings', 'tabs'];
function copyTeam(t, g, b) {
  const parts = show(need({ p: get(b, 'partsToClone') }, 'p', 'The body needs partsToClone, such as "apps,channels,settings,tabs".')).split(',').map(x => low(x.trim())), wrong = parts.find(x => !PARTS.includes(x));
  if (wrong !== undefined) throw new PsError(`400 Bad Request. "${wrong}" is not a part of a team that can be copied.`, `Choose from ${PARTS.join(', ')}. Files and posts are never copied.`);
  const n = newOne(t, need({ displayName: get(b, 'displayName') }, 'displayName', 'The body needs displayName for the new team.'), get(b, 'visibility') || g.visibility, get(b, 'description'), parts.includes('members') ? [...g.owners] : [], parts.includes('channels') ? g.channels.filter(c => c[0] !== 'General' && c[1] === 'Standard').map(c => c[0]) : []);
  if (parts.includes('members')) n.members = [...g.members]; if (parts.includes('settings') && g.set) n.set = { ...g.set }; n.copied = parts.filter(p => p === 'apps' || p === 'tabs').sort().join();
}
const MAKE = {
  'New-MgTeam': [['BodyParameter'], (a, i, { t }) => { makeTeam(t, need(a, 'BodyParameter')); return ACCEPTED(); }],
  'Copy-MgTeam': [['TeamId', 'BodyParameter'], (a, i, { t }) => { copyTeam(t, team(t, need(a, 'TeamId')), need(a, 'BodyParameter')); return ACCEPTED(); }],
};
const TEMPLATED = { 'Get-CsTeamTemplateList': [['PublicTemplateLocale'], () => TEMPLATES.map(template)] };

// [method, path, what it does]. The path is without the version.
const ROUTES = [
  ['GET', /^\/groups$/, (t, m, q) => answer(odata(q, t.groups.map(GROUP)))],
  ['PUT', /^\/groups\/([^/]+)\/team$/, (t, m) => { groupTeam(t, m[1]); }],
  ['POST', /^\/teams$/, (t, m, q, b) => { makeTeam(t, b); }],
  ['POST', /^\/teams\/([^/]+)\/clone$/, (t, m, q, b) => { copyTeam(t, team(t, m[1]), b); }],
  ['GET', /^\/teams\/([^/]+)$/, (t, m) => shape(t, team(t, m[1]))],
  ['GET', /^\/teams\/([^/]+)\/members$/, (t, m) => { const g = team(t, m[1]); return answer([...g.owners, ...g.members].map(u => { const p = userOf(t, u); return row('GraphMember', p.upn, { displayName: p.name, roles: g.owners.includes(u) ? ['owner'] : p.type === 'Guest' ? ['guest'] : [] }); })); }],
  ['GET', /^\/teams\/([^/]+)\/channels$/, (t, m) => { const g = team(t, m[1]); return answer(g.channels.map(([n, k]) => row('GraphChannel', `${g.id}/${n}`, { displayName: n, membershipType: low(k) }))); }],
  ['POST', /^\/teams\/([^/]+)\/archive$/, (t, m, q, b) => { archive(team(t, m[1]), true, get(b, 'shouldSetSpoSiteReadOnlyForMembers') === true); }],
  ['POST', /^\/teams\/([^/]+)\/unarchive$/, (t, m) => { archive(team(t, m[1]), false); }],
  ['GET', /^\/directory\/deletedItems\/microsoft\.graph\.group$/i, t => answer(t.deleted.map(g => row('GraphGroup', g.id, { id: g.id, displayName: g.name, deletedDateTime: g.deletedOn })))],
  ['POST', /^\/directory\/deletedItems\/([^/]+)\/restore$/i, (t, m) => { const g = t.deleted.find(x => x.id === m[1]); if (!g) throw new PsError(`404 Not Found. Resource '${m[1]}' does not exist.`, 'List the deleted groups first.'); t.deleted = t.deleted.filter(x => x !== g); delete g.deletedOn; t.groups.push(g); return GROUP(g); }],
];
const REQUESTS = {
  'Invoke-MgGraphRequest': [['Method', 'Uri', 'Body'], (a, i, { t }) => {
    const m = String(a.Method ?? 'GET').toUpperCase(), full = String(need(a, 'Uri')).replace(/^https:\/\/graph\.microsoft\.com/i, ''), v = /^\/?(v1\.0|beta)(\/[^?]*)(?:\?(.*))?$/i.exec(full);
    if (!v) throw new PsError(`The address "${show(a.Uri)}" is not a Graph request.`, 'It starts with https://graph.microsoft.com/v1.0/');
    const path = v[2].replace(/\/$/, ''), q = /(?:^|&)\$filter=([^&]*)/i.exec(v[3] || '')?.[1], hits = ROUTES.filter(r => r[1].test(path)), hit = hits.find(r => r[0] === m);
    if (!hit) throw new PsError(hits.length ? `405 Method Not Allowed. ${m} does not work for this address.` : `400 Bad Request. The practice Graph does not know ${path}.`, hits.length ? `Use ${hits[0][0]} here.` : 'Check the address, one part at a time.');
    return hit[2](t, hit[1].exec(path), q, a.Body) ?? [];
  }],
  'Invoke-MgArchiveTeam': [['TeamId', 'BodyParameter'], (a, i, { t }) => { archive(team(t, need(a, 'TeamId')), true, get(a.BodyParameter, 'shouldSetSpoSiteReadOnlyForMembers') === true); }],
  'Invoke-MgUnarchiveTeam': [['TeamId'], (a, i, { t }) => { archive(team(t, need(a, 'TeamId')), false); }],
};

/* ---------- Exchange Online: the group behind the team ---------- */
const alias = g => g.nick || g.name.replace(/[^\w]/g, '');
const ug = g => ({ __type: 'UnifiedGroup', __id: g.id, __cols: ['DisplayName', 'Alias', 'AccessType', 'HiddenFromExchangeClientsEnabled'], DisplayName: g.name, Alias: alias(g), AccessType: g.visibility || 'Private', PrimarySmtpAddress: `${alias(g)}@contoso.com`, HiddenFromExchangeClientsEnabled: g.hidden ?? g.kind === 'team', ExternalDirectoryObjectId: g.id });
const findUg = (t, v) => { const s = low(typeof v === 'object' && v ? v.ExternalDirectoryObjectId ?? v.GroupId ?? v.Id : v), g = t.groups.find(x => x.kind !== 'security' && [x.name, alias(x), `${alias(x)}@contoso.com`, x.id].map(low).includes(s)); if (!g) throw new PsError(`The Microsoft 365 group "${show(v)}" could not be found.`, 'Use its name, alias, or email address.'); return g; };
const EXCHANGE = {
  'Get-UnifiedGroup': [['Identity', 'ResultSize'], (a, i, { t }) => (a.Identity ? [findUg(t, a.Identity)] : t.groups.filter(g => g.kind !== 'security')).map(ug)],
  'Set-UnifiedGroup': [['Identity', 'DisplayName', 'AccessType', 'HiddenFromExchangeClientsEnabled', 'HiddenFromAddressListsEnabled'], (a, input, { t }) => from(a, input, 'Identity', x => { const g = findUg(t, x); if (a.DisplayName) { g.nick = alias(g); g.name = a.DisplayName; } if (a.AccessType) { if (!/^(public|private)$/i.test(a.AccessType)) throw new PsError(`"${show(a.AccessType)}" is not a value of AccessType.`, 'Choose Public or Private.'); g.visibility = low(a.AccessType) === 'public' ? 'Public' : 'Private'; } if (a.HiddenFromExchangeClientsEnabled !== undefined) g.hidden = a.HiddenFromExchangeClientsEnabled === true; if (a.HiddenFromAddressListsEnabled !== undefined) g.noList = a.HiddenFromAddressListsEnabled === true; })],
  'Undo-SoftDeletedUnifiedGroup': [['SoftDeletedObject'], (a, i, { t }) => { const v = low(need(a, 'SoftDeletedObject')), g = t.deleted.find(x => [x.name, alias(x), x.id].map(low).includes(v)); if (!g) throw new PsError(`No soft-deleted group "${show(a.SoftDeletedObject)}" was found.`); t.deleted = t.deleted.filter(x => x !== g); delete g.deletedOn; t.groups.push(g); }],
};

/* ---------- what members may do in one team, and the settings for all teams ---------- */
const MAY = { AllowCreateUpdateChannels: true, AllowDeleteChannels: true, AllowCreatePrivateChannels: true, AllowAddRemoveApps: true, AllowCreateUpdateRemoveTabs: true, AllowCreateUpdateRemoveConnectors: true, AllowGuestCreateUpdateChannels: false, AllowGuestDeleteChannels: false, AllowUserEditMessages: true, AllowUserDeleteMessages: true, AllowOwnerDeleteMessages: true, AllowTeamMentions: true, AllowChannelMentions: true, AllowGiphy: true, AllowStickersAndMemes: true, AllowCustomMemes: true, ShowInTeamsSearchAndSuggestions: true };
const plain = { ...CMDS }, set0 = plain['set-team'], get0 = plain['get-team'], more = (t, o) => ({ ...o, ...MAY, ...t.groups.find(g => g.id === o.GroupId)?.set });
const ONE = {
  'Get-Team': [get0.params, (a, i, c) => get0.run(a, i, c).map(o => more(c.t, o))],
  'Set-Team': [[...set0.params, ...Object.keys(MAY)], (a, i, c) => set0.run(a, i, c).map(o => {
    const n = {}; for (const k of Object.keys(MAY)) if (a[k] !== undefined) { if (typeof a[k] !== 'boolean') throw new PsError(`"${show(a[k])}" is not a valid value for ${k}.`, 'Use $true or $false.'); n[k] = a[k]; }
    if (Object.keys(n).length) { const g = c.t.groups.find(x => x.id === o.GroupId); g.set = { ...g.set, ...n }; } return more(c.t, o);
  })],
};
addConfigs({ TeamsClientConfiguration: [{ AllowGuestUser: true, AllowEmailIntoChannel: true, RestrictedSenderList: '', AllowDropBox: true, AllowBox: true, AllowGoogleDrive: true, AllowEgnyte: true, AllowShareFile: true, AllowOrganizationTab: true, AllowScopedPeopleSearchandAccess: false }, {}] });
// A templates policy goes to people, one by one or in a batch, never to a group.
addPolicies({ TeamsTemplatePermissionPolicy: [{ HiddenTemplates: '' }, {}] });
const TPL = 'TeamsTemplatePermissionPolicy', refuse = () => { throw new PsError('This type of policy cannot be assigned to a group.', 'Assign it to people: one by one, or in a batch.'); };
const grant = CMDS[low(`Grant-Cs${TPL}`)], byGroup = plain[low('New-CsGroupPolicyAssignment')];
const NOGROUP = { [grant.name]: [grant.params, (a, i, c) => (a.Group !== undefined ? refuse() : grant.run(a, i, c))], [byGroup.name]: [byGroup.params, (a, i, c) => (low(a.PolicyType) === low(TPL) ? refuse() : byGroup.run(a, i, c))] };
add('teams', ONE); add('teams', NOGROUP); add('teams', TEMPLATED); add('graph', MAKE);
add('graph', SETTINGS); add('graph', LIFECYCLE); add('graph', REQUESTS); add('exchange', EXCHANGE);
