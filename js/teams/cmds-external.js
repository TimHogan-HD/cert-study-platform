// Cmdlets of the practice console for the external lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.external.
import { CMDS, add, addPolicies, addConfigs, need, groupOf } from './cmds.js';
import { PsError, show } from './ps.js';
import { id } from '../../certs/ms700/tenant.js';
const list = v => (v == null ? [] : Array.isArray(v) ? v : [v]), low = s => String(s ?? '').toLowerCase();
const DOMAIN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
const clean = (v, name) => list(v).map(x => { const d = low(x?.Domain ?? x); if (!DOMAIN.test(d)) throw new PsError(`"${show(x)}" is not a domain name.`, `-${name} wants names such as fabrikam.com.`); return d; });
const bool = (v, name) => { if (typeof v !== 'boolean') throw new PsError(`Cannot convert "${show(v)}" to a true or false value for ${name}.`, 'Write $true or $false, with the dollar sign.'); return v; };

/* ---------- external access: one configuration for the organization, and policies for people ---------- */
// AllowedDomains is ALL (everybody but the blocked ones) or a list, which may be empty.
const ALL = 'AllowAllKnownDomains', FED = { AllowFederatedUsers: true, AllowedDomains: ALL, BlockedDomains: [], BlockAllSubdomains: false, AllowTeamsConsumer: true, AllowTeamsConsumerInbound: true, ExternalAccessWithTrialTenants: 'Blocked', AllowedTrialTenantDomains: [], SecurityTeamAllowBlockListDelegation: 'Disabled' };
const fed = t => ({ ...FED, ...t.config.TenantFederationConfiguration });
// A list parameter takes a new list, $null, or @{Add=...}, @{Remove=...}, @{Replace=...}.
function change(old, v, name) {
  if (v && typeof v === 'object' && !Array.isArray(v) && !v.__type) {
    const k = Object.keys(v).find(x => /^(add|remove|replace)$/i.test(x)); if (!k) throw new PsError(`-${name} cannot read this list.`, 'Write @{Add=$x}, @{Remove=$x} or @{Replace=$x}.');
    const d = clean(v[k], name); return low(k) === 'add' ? [...new Set([...old, ...d])].sort() : low(k) === 'remove' ? old.filter(x => !d.includes(x)) : d.sort();
  }
  return clean(v, name).sort();
}
add('teams', {
  'New-CsEdgeDomainPattern': [['Domain'], a => [{ __type: 'DomainPattern', __id: low(need(a, 'Domain')), __cols: ['Domain'], __str: clean(a.Domain, 'Domain')[0], Domain: clean(a.Domain, 'Domain')[0] }]],
  'New-CsEdgeAllowList': [['AllowedDomain'], a => { const d = clean(a.AllowedDomain, 'AllowedDomain').sort(); return [{ __type: 'AllowList', __id: `list:${d}`, __cols: ['AllowedDomain'], __str: `{${d.join(', ')}}`, AllowedDomain: d }]; }],
  'New-CsEdgeAllowAllKnownDomains': [[], () => [{ __type: 'AllowAll', __id: ALL, __str: ALL, __cols: ['Element'], Element: ALL }]],
  'Get-CsTenantFederationConfiguration': [['Identity'], (a, i, { t }) => [{ __type: 'Federation', __id: 'federation', __list: 1, Identity: 'Global', ...fed(t) }]],
  'Set-CsTenantFederationConfiguration': [['Identity', 'AllowFederatedUsers', 'AllowedDomains', 'AllowedDomainsAsAList', 'BlockedDomains', 'BlockAllSubdomains', 'AllowTeamsConsumer', 'AllowTeamsConsumerInbound', 'ExternalAccessWithTrialTenants', 'AllowedTrialTenantDomains', 'SecurityTeamAllowBlockListDelegation'], (a, i, { t }) => {
    const now = fed(t), s = {};
    for (const k of ['AllowFederatedUsers', 'BlockAllSubdomains', 'AllowTeamsConsumer', 'AllowTeamsConsumerInbound']) if (k in a) s[k] = bool(a[k], k);
    for (const [k, all] of [['ExternalAccessWithTrialTenants', ['Allowed', 'Blocked']], ['SecurityTeamAllowBlockListDelegation', ['Enabled', 'Disabled']]]) if (k in a) { s[k] = all.find(x => low(x) === low(a[k])); if (!s[k]) throw new PsError(`Cannot validate argument on parameter '${k}'.`, `Choose ${all.join(' or ')}.`); }
    if ('AllowedDomains' in a) {
      const v = a.AllowedDomains;
      if (v === null) s.AllowedDomains = []; else if (v?.__type === 'AllowAll') s.AllowedDomains = ALL; else if (v?.__type === 'AllowList') s.AllowedDomains = v.AllowedDomain;
      else throw new PsError('AllowedDomains does not take the name of a domain directly.', 'Build the list first: New-CsEdgeDomainPattern for each domain, then New-CsEdgeAllowList.');
    }
    if ('AllowedDomainsAsAList' in a) s.AllowedDomains = change(now.AllowedDomains === ALL ? [] : now.AllowedDomains, a.AllowedDomainsAsAList, 'AllowedDomainsAsAList');
    for (const k of ['BlockedDomains', 'AllowedTrialTenantDomains']) if (k in a) s[k] = change(now[k], a[k], k);
    if (!Object.keys(s).length) throw new PsError('Nothing to change.', 'Name at least one setting and its new value.');
    t.config.TenantFederationConfiguration = { ...t.config.TenantFederationConfiguration, ...s };
  }],
});

const HOW = ['OrganizationDefault', 'AllowAllExternalDomains', 'AllowSpecificExternalDomains', 'BlockSpecificExternalDomains', 'BlockAllExternalDomains'], LISTS = { AllowedExternalDomains: HOW[2], BlockedExternalDomains: HOW[3] };
addPolicies({ ExternalAccessPolicy: [{ EnableFederationAccess: true, CommunicationWithExternalOrgs: HOW[0], AllowedExternalDomains: [], BlockedExternalDomains: [], EnableTeamsConsumerAccess: true, EnableTeamsConsumerInbound: true, FederatedBilateralChats: false }, { CommunicationWithExternalOrgs: HOW }] });
for (const verb of ['new', 'set']) {
  const c = CMDS[`${verb}-csexternalaccesspolicy`], run = c.run;
  c.run = (a, i, ctx) => {
    const global = low(String(a.Identity ?? 'global').replace(/^tag:/i, '')) === 'global', b = { ...a };
    if (global && ((a.CommunicationWithExternalOrgs && low(a.CommunicationWithExternalOrgs) !== low(HOW[0])) || Object.keys(LISTS).some(k => k in a))) throw new PsError('The Global policy always uses the organization settings for domains.', 'Make a custom policy with New-CsExternalAccessPolicy, and give it to the people who need it.');
    for (const k of Object.keys(LISTS)) if (k in a) { b[k] = clean(a[k], k).sort(); if (b[k].length > 100) throw new PsError('A policy holds at most 100 domains.'); if (verb === 'new' && low(a.CommunicationWithExternalOrgs) !== low(LISTS[k])) throw new PsError(`${k} only counts when CommunicationWithExternalOrgs is ${LISTS[k]}.`, `Add -CommunicationWithExternalOrgs ${LISTS[k]}.`); }
    return run(b, i, ctx);
  };
}
addConfigs({ TeamsExternalAccessConfiguration: [{ BlockExternalAccessUserAccess: false, BlockedUsers: [] }, {}] });

/* ---------- guests ---------- */
addConfigs({
  TeamsGuestCallingConfiguration: [{ AllowPrivateCalling: true }, {}],
  TeamsGuestMeetingConfiguration: [{ AllowIPVideo: true, ScreenSharingMode: 'EntireScreen', AllowMeetNow: true }, { ScreenSharingMode: ['EntireScreen', 'SingleApplication', 'Disabled'] }],
  TeamsGuestMessagingConfiguration: [{ AllowUserEditMessage: true, AllowUserDeleteMessage: true, AllowUserDeleteChat: true, AllowUserChat: true, AllowGiphy: true, GiphyRatingType: 'Moderate', AllowMemes: true, AllowStickers: true, AllowImmersiveReader: true }, { GiphyRatingType: ['Strict', 'Moderate', 'NoRestriction'] }],
});
const INVITE = ['everyone', 'adminsGuestInvitersAndAllMembers', 'adminsAndGuestInviters', 'none'], ROLES = { 'a0b1b346-4d3e-4e8b-98f8-753987be4970': 1, '10dae51f-b6af-4016-8d66-8c2a99b929b3': 1, '2af84b1e-32c8-42b7-82bc-daa82404023b': 1 };
const TEMPLATE = '08d542b9-071f-4e16-94b0-74abb372e3d9';   // Group.Unified.Guest
const store = t => (t.store.external ||= {}), setting = (g, x) => ({ __type: 'GroupSetting', __id: `${g.id}:${x.value}`, __cols: ['Id', 'TemplateId', 'Values'], Id: x.id, DisplayName: 'Group.Unified.Guest', TemplateId: TEMPLATE, Values: [{ __str: `AllowToAddGuests=${x.value}`, Name: 'AllowToAddGuests', Value: x.value }] });
const allowOf = b => { const v = list(b?.values ?? b?.Values).find(x => low(x.name ?? x.Name) === 'allowtoaddguests'), s = low(v?.value ?? v?.Value); if (!['true', 'false'].includes(s)) throw new PsError('The body needs a value for AllowToAddGuests.', 'values = @(@{ name = "AllowToAddGuests"; value = "false" })'); return s; };
add('graph', {
  'Get-MgPolicyAuthorizationPolicy': [[], (a, i, { t }) => [{ __type: 'AuthorizationPolicy', __id: 'authorizationPolicy', __list: 1, AllowInvitesFrom: 'everyone', GuestUserRoleId: '10dae51f-b6af-4016-8d66-8c2a99b929b3', ...t.store.external?.auth }]],
  'Update-MgPolicyAuthorizationPolicy': [['AllowInvitesFrom', 'GuestUserRoleId'], (a, i, { t }) => {
    const s = {};
    if ('AllowInvitesFrom' in a) { s.AllowInvitesFrom = INVITE.find(x => low(x) === low(a.AllowInvitesFrom)); if (!s.AllowInvitesFrom) throw new PsError(`"${show(a.AllowInvitesFrom)}" is not a value of AllowInvitesFrom.`, `Choose one of ${INVITE.join(', ')}.`); }
    if ('GuestUserRoleId' in a) { s.GuestUserRoleId = low(a.GuestUserRoleId); if (!ROLES[s.GuestUserRoleId]) throw new PsError('This is not one of the three guest roles.', 'Copy the identifier from the table in lesson 1.4b.'); }
    if (!Object.keys(s).length) throw new PsError('Nothing to change.', 'Name at least one setting and its new value.');
    store(t).auth = { ...t.store.external.auth, ...s };
  }],
  'Get-MgBetaDirectorySettingTemplate': [[], () => [{ __type: 'SettingTemplate', __id: TEMPLATE, __cols: ['Id', 'DisplayName'], Id: TEMPLATE, DisplayName: 'Group.Unified.Guest' }]],
  'Get-MgBetaGroup': [['GroupId', 'Filter', 'All'], (a, i, ctx) => CMDS['get-mggroup'].run(a, i, ctx)],
  'Get-MgBetaGroupSetting': [['GroupId'], (a, i, { t }) => { const g = groupOf(t, need(a, 'GroupId')), x = t.store.external?.group?.[g.id]; return x ? [setting(g, x)] : []; }],
  'New-MgBetaGroupSetting': [['GroupId', 'BodyParameter'], (a, i, { t }) => {
    const g = groupOf(t, need(a, 'GroupId')), b = need(a, 'BodyParameter'); if (g.kind === 'security') throw new PsError('This setting belongs to Microsoft 365 groups.');
    if (low(b.templateId ?? b.TemplateId) !== TEMPLATE) throw new PsError('The body needs the templateId of Group.Unified.Guest.', 'Get-MgBetaDirectorySettingTemplate shows it.');
    const all = (store(t).group ||= {}); if (all[g.id]) throw new PsError('A conflicting object exists: this group already has the setting.', 'Change it with Update-MgBetaGroupSetting and -DirectorySettingId.');
    all[g.id] = { id: id(`setting${g.id}`), value: allowOf(b) }; return [setting(g, all[g.id])];
  }],
  'Update-MgBetaGroupSetting': [['GroupId', 'DirectorySettingId', 'BodyParameter'], (a, i, { t }) => {
    const g = groupOf(t, need(a, 'GroupId')), x = t.store.external?.group?.[g.id]; if (!x || x.id !== need(a, 'DirectorySettingId')) throw new PsError('This group has no such setting.', 'Get-MgBetaGroupSetting shows its Id.');
    x.value = allowOf(need(a, 'BodyParameter'));
  }],
});
