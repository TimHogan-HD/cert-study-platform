// Cmdlets of the practice console for the voice lessons of MS-700. They work on the practice company in ctx.t; what they
// need beyond it lives in ctx.t.store.voice.
import { CMDS, add, addPolicies, need, userOf, groupOf } from './cmds.js';
import { PsError, show } from './ps.js';
import { id } from '../../certs/ms700/tenant.js';
const low = s => String(s ?? '').toLowerCase(), list = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const oneOf = (v, all, name) => { const hit = all.find(x => low(x) === low(v)); if (!hit) throw new PsError(`Cannot validate argument on parameter '${name}'. "${show(v)}" is not one of its values.`, `Choose one of ${all.join(', ')}.`); return hit; };
const bool = (v, name) => { if (typeof v !== 'boolean') throw new PsError(`Cannot convert "${show(v)}" to a true or false value for ${name}.`, 'Write $true or $false, with the dollar sign.'); return v; };
const whole = (v, lo, hi, name) => { if (!Number.isInteger(v) || v < lo || v > hi) throw new PsError(`${name} must be a whole number from ${lo} to ${hi}.`); return v; };

/* ---------- the numbers and accounts at the start ---------- */
// lic: who has a Teams Phone license, plan: who has a Calling Plan. numbers: [number, type, capabilities, city, assigned to]
const SEATTLE = id('location Seattle'), USER = ['UserAssignment'], SERVICE = ['ConferenceAssignment', 'VoiceApplicationAssignment'];
const C = n => `${n}@contoso.com`;
const fresh = () => ({
  lic: ['noor.aziz', 'mona.haddad', 'liam.chen', 'kira.patel', 'ben.okafor', 'ana.lima', 'farid.nasser'].map(C), plan: ['liam.chen', 'kira.patel', 'ben.okafor', 'ana.lima'].map(C),
  numbers: [['+12065550100', 'CallingPlan', SERVICE, 'Seattle'], ['+12065550142', 'CallingPlan', USER, 'Seattle'], ['+12065550143', 'CallingPlan', USER, 'Seattle'], ['+12065550150', 'CallingPlan', USER, 'Seattle', C('liam.chen')], ['+12065550151', 'CallingPlan', USER, 'Seattle', C('kira.patel')], ['+14255550118', 'DirectRouting', [...SERVICE, ...USER], '']]
    .map(([n, type, cap, city, to]) => ({ n, type, cap, city, to: to || '', cat: to ? 'Primary' : '', loc: to ? SEATTLE : '', block: '' })),
  apps: [], queues: [], menus: [], links: [],
});
// Reading must not change the company, because the console compares it before and after a script.
const read = t => t.store.voice || fresh(), edit = t => (t.store.voice ||= fresh());

/* ---------- numbers ---------- */
const plain = v => { const s = String(v).replace(/[\s()-]/g, ''); if (/^tel:/i.test(s)) throw new PsError('The number must not start with tel:.', 'Write it like +12065550142.'); return s.startsWith('+') ? s : `+${s}`; };
const STATUS = ['Unassigned', 'UserAssigned', 'ConferenceAssigned', 'VoiceApplicationAssigned'], TYPES = ['CallingPlan', 'OperatorConnect', 'DirectRouting'], CATS = ['Primary', 'Alternate', 'Private'];
const isApp = (t, upn) => read(t).apps.some(a => a.upn === upn);
const status = (t, x) => (x.to ? (isApp(t, x.to) ? 'VoiceApplicationAssigned' : 'UserAssigned') : 'Unassigned');
const number = (t, x) => ({ __type: 'PhoneNumber', __id: x.n, __cols: ['TelephoneNumber', 'NumberType', 'Capability', 'PstnAssignmentStatus'], TelephoneNumber: x.n, NumberType: x.type, Capability: x.cap, City: x.city, PstnAssignmentStatus: status(t, x), AssignedPstnTargetId: x.to ? userOf(t, x.to).id : '', AssignmentCategory: x.cat, LocationId: x.loc, AssignmentBlockedState: x.block ? (x.block === 'forever' ? 'BlockedForever' : 'BlockedUntil') : 'NotBlocked' });
const find = (v, n) => { const x = v.numbers.find(y => y.n === plain(n)); if (!x) throw new PsError(`Telephone number ${plain(n)} was not found.`, 'Get-CsPhoneNumberAssignment lists the numbers of the company.'); return x; };
const release = x => { x.to = x.cat = x.loc = ''; };
add('teams', {
  'Get-CsPhoneNumberAssignment': [['TelephoneNumber', 'AssignedPstnTargetId', 'PstnAssignmentStatus', 'CapabilitiesContain', 'NumberType', 'AssignmentCategory', 'TelephoneNumberContain', 'Top'], (a, i, { t }) => {
    const v = read(t), st = a.PstnAssignmentStatus && oneOf(a.PstnAssignmentStatus, STATUS, 'PstnAssignmentStatus'), ty = a.NumberType && oneOf(a.NumberType, TYPES, 'NumberType'), caps = list(a.CapabilitiesContain).flatMap(x => String(x).split(',')).map(x => oneOf(x.trim(), [...USER, ...SERVICE], 'CapabilitiesContain')), who = a.AssignedPstnTargetId && userOf(t, a.AssignedPstnTargetId).upn;
    return v.numbers.filter(x => (!a.TelephoneNumber || x.n === plain(a.TelephoneNumber)) && (!who || x.to === who) && (!st || status(t, x) === st) && (!ty || x.type === ty) && caps.every(c => x.cap.includes(c)) && (!a.AssignmentCategory || low(x.cat) === low(a.AssignmentCategory)) && (!a.TelephoneNumberContain || x.n.includes(a.TelephoneNumberContain))).slice(0, a.Top).map(x => number(t, x));
  }],
  'Set-CsPhoneNumberAssignment': [['Identity', 'TelephoneNumber', 'NumberType', 'LocationId', 'AssignmentCategory', 'EnterpriseVoiceEnabled'], (a, i, { t }) => {
    const u = userOf(t, need(a, 'Identity')), v = read(t);
    if (!v.lic.includes(u.upn)) throw new PsError(`${u.name} has no Teams Phone license.`, isApp(t, u.upn) ? 'A resource account needs the Teams Phone Resource Account license first.' : 'Assign the license first, and wait until it has been processed.');
    if ('EnterpriseVoiceEnabled' in a && !a.TelephoneNumber) { bool(a.EnterpriseVoiceEnabled, 'EnterpriseVoiceEnabled'); const w = edit(t); w.voiceOnly = [...(w.voiceOnly || []).filter(x => x !== u.upn), ...(a.EnterpriseVoiceEnabled ? [u.upn] : [])]; return; }
    const x = find(v, need(a, 'TelephoneNumber')), type = oneOf(need(a, 'NumberType'), TYPES, 'NumberType'), cat = oneOf(a.AssignmentCategory ?? 'Primary', CATS, 'AssignmentCategory');
    if (type !== x.type) throw new PsError(`${x.n} is not a ${type} number.`, `Its type is ${x.type}.`);
    if (x.block) throw new PsError(`${x.n} is blocked for assignment.`);
    if (x.to && x.to !== u.upn) throw new PsError(`${x.n} is already assigned.`, 'Remove it from the other account, or take a free one.');
    const app = isApp(t, u.upn), want = app ? 'VoiceApplicationAssignment' : 'UserAssignment';
    if (!x.cap.includes(want)) throw new PsError(`${x.n} cannot be assigned to ${app ? 'a resource account' : 'a user'}.`, `Look for a number with the capability ${want}.`);
    if (!app && x.type === 'CallingPlan' && !v.plan.includes(u.upn)) throw new PsError(`${u.name} has no Calling Plan license.`, 'A number from Microsoft needs a Calling Plan on the user.');
    const has = v.numbers.find(y => y.to === u.upn && y.cat === 'Primary');
    if (cat !== 'Primary' && !has) throw new PsError('The user has no primary number yet.', 'Assign the primary number first.');
    if (cat === 'Primary' && has && has.n !== x.n) throw new PsError(`${u.name} already has ${has.n}.`, 'Remove the old number first, or add this one with -AssignmentCategory Alternate.');
    if (!app && x.type === 'CallingPlan' && !a.LocationId) throw new PsError('An emergency location is needed for this number.', 'Get-CsOnlineLisLocation lists the places. Give its LocationId.');
    if (a.LocationId && a.LocationId !== SEATTLE) throw new PsError(`Location ${show(a.LocationId)} was not found.`, 'Get-CsOnlineLisLocation lists the places.');
    Object.assign(edit(t).numbers.find(y => y.n === x.n), { to: u.upn, cat, loc: a.LocationId || '' });
  }],
  'Remove-CsPhoneNumberAssignment': [['Identity', 'TelephoneNumber', 'NumberType', 'RemoveAll', 'AssignmentBlockedDays', 'AssignmentBlockedForever'], (a, i, { t }) => {
    const u = userOf(t, need(a, 'Identity')), v = edit(t);
    if (!a.RemoveAll) { need(a, 'TelephoneNumber', 'Name the number, or use -RemoveAll.'); need(a, 'NumberType'); }
    const x = a.RemoveAll ? null : find(v, a.TelephoneNumber); if (x && x.to !== u.upn) throw new PsError(`${x.n} is not assigned to ${u.name}.`);
    if (x && low(a.NumberType) !== low(x.type)) throw new PsError(`${x.n} is not a ${show(a.NumberType)} number.`, `Its type is ${x.type}.`);
    // Without the primary number, the alternate ones go too.
    for (const y of !x || x.cat === 'Primary' ? v.numbers.filter(z => z.to === u.upn) : [x]) { release(y); y.block = a.AssignmentBlockedForever ? 'forever' : a.AssignmentBlockedDays ? `${whole(a.AssignmentBlockedDays, 1, 365, 'AssignmentBlockedDays')} days` : ''; }
  }],
  'Get-CsOnlineLisLocation': [['City', 'LocationId'], a => [{ __type: 'LisLocation', __id: SEATTLE, __cols: ['LocationId', 'CompanyName', 'City', 'CountryOrRegion'], LocationId: SEATTLE, CompanyName: 'Contoso', City: 'Seattle', CountryOrRegion: 'US' }].filter(x => (!a.City || low(a.City) === 'seattle') && (!a.LocationId || a.LocationId === SEATTLE))],
});

/* ---------- voice policies ---------- */
const LEN = v => { const m = /^(\d\d):(\d\d):(\d\d)$/.exec(String(v)), s = m && +m[1] * 3600 + +m[2] * 60 + +m[3]; if (!(s >= 30 && s <= 600)) throw new PsError(`"${show(v)}" is not a length from 30 seconds to 10 minutes.`, 'Write hours, minutes and seconds, such as "00:02:00".'); return m[0]; };
addPolicies({
  OnlineVoicemailPolicy: [{ EnableTranscription: true, EnableTranscriptionProfanityMasking: false, EnableTranscriptionTranslation: true, EnableEditingCallAnswerRulesSetting: true, MaximumRecordingLength: '00:05:00', PrimarySystemPromptLanguage: '', SecondarySystemPromptLanguage: '' }, {}],
  TenantDialPlan: [{ NormalizationRules: [] }, {}],
});
const READY = { TranscriptionDisabled: { EnableTranscription: false }, TranscriptionProfanityMaskingEnabled: { EnableTranscriptionProfanityMasking: true } };
for (const verb of ['get', 'new', 'set', 'remove', 'grant']) {
  const c = CMDS[`${verb}-csonlinevoicemailpolicy`], run = c.run;
  c.run = (a, i, ctx) => {
    ctx.t.policies.OnlineVoicemailPolicy ||= structuredClone(READY);
    const b = { ...a }, n = String(a.Identity ?? '').replace(/^tag:/i, '');
    if ((verb === 'set' || verb === 'remove') && Object.keys(READY).some(k => low(k) === low(n))) throw new PsError(`The policy "${n}" is built in and cannot be changed.`, 'Make one of your own with New-CsOnlineVoicemailPolicy.');
    if (verb === 'new' || verb === 'set') { if ('MaximumRecordingLength' in a) b.MaximumRecordingLength = LEN(a.MaximumRecordingLength); if (!!a.PrimarySystemPromptLanguage !== !!a.SecondarySystemPromptLanguage || (a.PrimarySystemPromptLanguage && a.PrimarySystemPromptLanguage === a.SecondarySystemPromptLanguage)) throw new PsError('Primary and secondary prompt language go together, and must differ.'); }
    return run(b, i, ctx);
  };
}
for (const verb of ['new', 'set']) {
  const c = CMDS[`${verb}-cstenantdialplan`], run = c.run;
  c.run = (a, i, ctx) => { const b = { ...a }; if ('NormalizationRules' in a) { const v = a.NormalizationRules, r = v && !Array.isArray(v) && !v.__type ? v[Object.keys(v).find(k => /^(add|replace)$/i.test(k))] : v; b.NormalizationRules = list(r); if (!b.NormalizationRules.length || b.NormalizationRules.some(x => x?.__type !== 'NormalizationRule')) throw new PsError('A dial plan wants rules made with New-CsVoiceNormalizationRule.', 'Write @{Add=$rule}, with the rule in $rule.'); } return run(b, i, ctx); };
}
const planOf = (t, v) => { const u = userOf(t, v), g = t.groupPolicy.filter(x => x.type === 'TenantDialPlan').sort((x, y) => x.rank - y.rank).find(x => { const o = t.groups.find(y => y.name === x.group); return o && [...o.members, ...o.owners].includes(u.upn); }), n = u.direct.TenantDialPlan || g?.policy || 'Global'; return [n, list((n === 'Global' ? t.global.TenantDialPlan : t.policies.TenantDialPlan?.[n])?.NormalizationRules)]; };
add('teams', {
  'New-CsVoiceNormalizationRule': [['Parent', 'Name', 'Pattern', 'Translation', 'Description', 'InMemory'], a => {
    const p = String(need(a, 'Pattern')), tr = String(need(a, 'Translation')); need(a, 'Name'); need(a, 'Parent');
    if (!a.InMemory) throw new PsError('This practice version only makes rules in memory.', 'Add -InMemory, and give the rule to a dial plan.');
    try { new RegExp(p); } catch { throw new PsError(`The pattern ${p} is not valid.`); }
    return [{ __type: 'NormalizationRule', __id: `${p}>${tr}`, __cols: ['Name', 'Pattern', 'Translation'], __str: a.Name, Name: a.Name, Pattern: p, Translation: tr }];
  }],
  'Get-CsEffectiveTenantDialPlan': [['Identity'], (a, i, { t }) => { const [n, r] = planOf(t, need(a, 'Identity')); return [{ __type: 'EffectiveDialPlan', __id: n, __list: 1, EffectiveTenantDialPlanName: n, NormalizationRules: r }]; }],
  'Test-CsEffectiveTenantDialPlan': [['DialedNumber', 'Identity'], (a, i, { t }) => { const d = String(need(a, 'DialedNumber')), r = planOf(t, need(a, 'Identity'))[1].find(x => new RegExp(x.Pattern).test(d)); return [{ __type: 'DialTest', __id: `${d}:${r?.Name || ''}`, __list: 1, TranslatedNumber: r ? d.replace(new RegExp(r.Pattern), r.Translation) : d, MatchingRule: r ? r.Name : '(none of your rules)' }]; }],
});

/* ---------- resource accounts ---------- */
const APPS = { 'ce933385-9390-45d1-9512-c8d228074e07': 'AutoAttendant', '11cd3e2e-fccb-42ad-ad00-878b93575e07': 'CallQueue' };
const appOf = (t, v) => { const u = userOf(t, v), a = read(t).apps.find(x => x.upn === u.upn); if (!a) throw new PsError(`${u.name} is not a resource account.`, 'Get-CsOnlineApplicationInstance lists them.'); return a; };
const app = (t, a) => ({ __type: 'ApplicationInstance', __id: a.upn, __cols: ['UserPrincipalName', 'DisplayName', 'ApplicationId', 'PhoneNumber'], ObjectId: id(a.upn), UserPrincipalName: a.upn, DisplayName: a.name, ApplicationId: a.app, PhoneNumber: read(t).numbers.find(n => n.to === a.upn)?.n || '' });
add('teams', {
  'New-CsOnlineApplicationInstance': [['UserPrincipalName', 'DisplayName', 'ApplicationId'], (a, i, { t }) => {
    const upn = low(need(a, 'UserPrincipalName')), k = low(need(a, 'ApplicationId')), name = need(a, 'DisplayName');
    if (!/^[^@\s]+@contoso\.com$/.test(upn)) throw new PsError(`"${upn}" is not a sign-in name of this company.`, 'It ends in @contoso.com.');
    if (!APPS[k]) throw new PsError(`Application ID ${k} is not known.`, 'An auto attendant and a call queue each have a fixed one. The table in lesson 3.2b has both.');
    if (t.users.some(u => u.upn === upn)) throw new PsError(`${upn} already exists.`);
    t.users.push({ id: id(upn), upn, name, dept: '', title: 'Resource account', lic: '', type: 'Member', direct: {} });
    const x = { upn, name, app: k }; edit(t).apps.push(x); return [app(t, x)];
  }],
  'Get-CsOnlineApplicationInstance': [['Identity'], (a, i, { t }) => (a.Identity ? [app(t, appOf(t, a.Identity))] : read(t).apps.map(x => app(t, x)))],
  'New-CsOnlineApplicationInstanceAssociation': [['Identities', 'ConfigurationId', 'ConfigurationType'], (a, i, { t }) => {
    const type = oneOf(need(a, 'ConfigurationType'), ['AutoAttendant', 'CallQueue'], 'ConfigurationType'), v = read(t), conf = String(need(a, 'ConfigurationId')), have = type === 'CallQueue' ? v.queues : v.menus;
    if (!have.some(x => x.id === conf)) throw new PsError(`No ${type === 'CallQueue' ? 'call queue' : 'auto attendant'} with the identifier ${conf}.`, 'Use the Identity of the queue or the menu, not its name.');
    return list(need(a, 'Identities')).map(x => { const r = appOf(t, x); if (APPS[r.app] !== type) throw new PsError(`${r.upn} was made for ${APPS[r.app]}.`, 'The application ID of the account and the type must match.'); if (v.links.some(l => l.upn === r.upn)) throw new PsError(`${r.upn} is already linked.`); edit(t).links.push({ upn: r.upn, conf, type }); return { __type: 'Association', __id: `${r.upn}:${conf}`, __cols: ['Id', 'ConfigurationType', 'Status'], Id: id(r.upn), ConfigurationType: type, Status: 'Success' }; });
  }],
  'Get-CsOnlineApplicationInstanceAssociation': [['Identity'], (a, i, { t }) => { const r = appOf(t, need(a, 'Identity')); return read(t).links.filter(l => l.upn === r.upn).map(l => ({ __type: 'Association', __id: `${l.upn}:${l.conf}`, __list: 1, Id: id(l.upn), ConfigurationType: l.type, ConfigurationId: l.conf })); }],
});
const SKUS = [['PHONESYSTEM_VIRTUALUSER', 25, 'lic'], ['MCOEV', 10, 'lic'], ['MCOPSTN1', 10, 'plan']].map(([SkuPartNumber, n, k]) => ({ SkuPartNumber, SkuId: id(`sku ${SkuPartNumber}`), n, k }));
add('graph', {
  'Get-MgSubscribedSku': [['All'], () => SKUS.map(s => ({ __type: 'Sku', __id: s.SkuId, __cols: ['SkuPartNumber', 'SkuId', 'Enabled'], SkuPartNumber: s.SkuPartNumber, SkuId: s.SkuId, Enabled: s.n }))],
  'Update-MgUser': [['UserId', 'UsageLocation'], (a, i, { t }) => { const u = userOf(t, need(a, 'UserId')), c = String(need(a, 'UsageLocation')); if (!/^[a-z]{2}$/i.test(c)) throw new PsError(`"${c}" is not a country code.`, 'Two letters, such as US.'); u.country = c.toUpperCase(); }],
  'Set-MgUserLicense': [['UserId', 'AddLicenses', 'RemoveLicenses'], (a, i, { t }) => {
    const u = userOf(t, need(a, 'UserId')), sku = x => { const s = SKUS.find(y => y.SkuId === String(x?.SkuId ?? x?.skuId ?? x)); if (!s) throw new PsError('This license was not found.', 'Get-MgSubscribedSku lists the licenses. Give the SkuId, not the name.'); return s; };
    if (!('AddLicenses' in a) || !('RemoveLicenses' in a)) throw new PsError('AddLicenses and RemoveLicenses are both needed.', 'For nothing, write an empty list: @().');
    const isRa = isApp(t, u.upn), adds = list(a.AddLicenses).map(sku), v = edit(t);
    if (isRa && adds.length && !u.country) throw new PsError('License assignment cannot be done for user with invalid usage location.', 'Set it first: Update-MgUser with -UsageLocation.');
    for (const s of adds) { if ((s.SkuPartNumber === 'PHONESYSTEM_VIRTUALUSER') !== isRa) throw new PsError(isRa ? 'A resource account gets the Teams Phone Resource Account license.' : 'The resource account license does not belong on a person.'); if (!v[s.k].includes(u.upn)) v[s.k].push(u.upn); }
    for (const s of list(a.RemoveLicenses).map(sku)) v[s.k] = v[s.k].filter(x => x !== u.upn);
    return [{ __type: 'MgUser', __id: u.upn, __cols: ['DisplayName', 'UserPrincipalName'], DisplayName: u.name, UserPrincipalName: u.upn }];
  }],
});

/* ---------- call queues ---------- */
const QP = ['Name', 'Users', 'DistributionLists', 'RoutingMethod', 'PresenceBasedRouting', 'AgentAlertTime', 'AllowOptOut', 'ConferenceMode', 'LanguageId', 'OverflowThreshold', 'OverflowAction', 'OverflowActionTarget', 'OverflowSharedVoicemailTextToSpeechPrompt', 'TimeoutThreshold', 'TimeoutAction', 'TimeoutActionTarget', 'TimeoutSharedVoicemailTextToSpeechPrompt', 'NoAgentApplyTo', 'NoAgentAction', 'NoAgentActionTarget', 'NoAgentSharedVoicemailTextToSpeechPrompt'];
const QDEF = { Name: '', Users: [], DistributionLists: [], RoutingMethod: 'Attendant', PresenceBasedRouting: false, AgentAlertTime: 30, AllowOptOut: true, ConferenceMode: false, LanguageId: '', OverflowThreshold: 50, OverflowAction: 'DisconnectWithBusy', OverflowActionTarget: '', TimeoutThreshold: 1200, TimeoutAction: 'Disconnect', TimeoutActionTarget: '', NoAgentApplyTo: 'AllCalls', NoAgentAction: 'Queue', NoAgentActionTarget: '' };
const queue = q => ({ __type: 'CallQueue', __id: q.id, __list: 1, Identity: q.id, ...Object.fromEntries(Object.entries(q.s).filter(([k]) => !/Prompt$/.test(k))) });
function settings(t, a, s) {
  for (const k of QP) if (k in a) s[k] = a[k];
  if ('Users' in a) s.Users = list(a.Users).map(x => userOf(t, x).id);
  if ('DistributionLists' in a) s.DistributionLists = list(a.DistributionLists).map(x => groupOf(t, x).id);
  for (const k of ['PresenceBasedRouting', 'AllowOptOut', 'ConferenceMode']) bool(s[k], k);
  s.RoutingMethod = oneOf(s.RoutingMethod, ['Attendant', 'Serial', 'RoundRobin', 'LongestIdle'], 'RoutingMethod'); s.NoAgentApplyTo = oneOf(s.NoAgentApplyTo, ['AllCalls', 'NewCalls'], 'NoAgentApplyTo');
  whole(s.AgentAlertTime, 15, 180, 'AgentAlertTime'); whole(s.OverflowThreshold, 0, 200, 'OverflowThreshold'); s.TimeoutThreshold = Math.round(whole(s.TimeoutThreshold, 0, 2700, 'TimeoutThreshold') / 15) * 15;
  for (const [k, first] of [['Overflow', ['DisconnectWithBusy']], ['Timeout', ['Disconnect']], ['NoAgent', ['Queue', 'Disconnect']]]) {
    const act = s[`${k}Action`] = oneOf(s[`${k}Action`], [...first, 'Forward', 'Voicemail', 'SharedVoicemail'], `${k}Action`);
    if (first.includes(act)) { s[`${k}ActionTarget`] = ''; delete s[`${k}SharedVoicemailTextToSpeechPrompt`]; continue; }
    const to = s[`${k}ActionTarget`]; if (!to) throw new PsError(`${k}Action ${act} needs a target.`, `Add -${k}ActionTarget.`);
    if (act === 'SharedVoicemail') { s[`${k}ActionTarget`] = groupOf(t, to).id; if (!s[`${k}SharedVoicemailTextToSpeechPrompt`]) throw new PsError('Shared voicemail needs a greeting.', `Add -${k}SharedVoicemailTextToSpeechPrompt and a sentence for the caller.`); }
    else if (!/^tel:/.test(to)) s[`${k}ActionTarget`] = userOf(t, to).id;
  }
  return s;
}
const queueOf = (t, v) => { const q = read(t).queues.find(x => x.id === String(v?.Identity ?? v)); if (!q) throw new PsError(`Call queue ${show(v)} was not found.`, 'It wants the Identity. Get-CsCallQueue -NameFilter finds it by name.'); return q; };
add('teams', {
  'New-CsCallQueue': [QP, (a, i, { t }) => { const n = String(need(a, 'Name')), v = read(t); if (v.queues.some(q => low(q.s.Name) === low(n))) throw new PsError(`A call queue named "${n}" already exists.`, 'Set-CsCallQueue changes it.'); const q = { id: id(`queue ${n}`), s: settings(t, a, structuredClone(QDEF)) }; edit(t).queues.push(q); return [queue(q)]; }],
  'Set-CsCallQueue': [['Identity', ...QP], (a, i, { t }) => { const q = queueOf(t, a.Identity ?? i?.[0] ?? need(a, 'Identity')); if (!QP.some(k => k in a)) throw new PsError('Nothing to change.', 'Name at least one setting and its new value.'); const s = settings(t, a, structuredClone(q.s)); edit(t); Object.assign(q, { s }); }],
  'Get-CsCallQueue': [['Identity', 'NameFilter'], (a, i, { t }) => (a.Identity ? [queue(queueOf(t, a.Identity))] : read(t).queues.filter(q => !a.NameFilter || low(q.s.Name).includes(low(a.NameFilter))).map(queue))],
  'Remove-CsCallQueue': [['Identity'], (a, i, { t }) => { const q = queueOf(t, a.Identity ?? i?.[0] ?? need(a, 'Identity')); edit(t).queues = read(t).queues.filter(x => x.id !== q.id); }],
});

/* ---------- auto attendants: the parts, and the menu built from them ---------- */
const part = (type, cols, o, str) => [{ __type: type, __id: `${type}:${JSON.stringify(o)}`, __cols: cols, __str: str, ...o }];
const isA = (v, type, k, how) => list(v).map(x => { if (x?.__type !== type) throw new PsError(`${k} cannot use this value.`, how); return x; });
const KEYS = [...Array(10).keys()].map(n => `Tone${n}`).concat('ToneStar', 'TonePound', 'Automatic');
add('teams', {
  'New-CsAutoAttendantPrompt': [['TextToSpeechPrompt'], a => part('Prompt', ['TextToSpeechPrompt'], { TextToSpeechPrompt: String(need(a, 'TextToSpeechPrompt')) }, String(a.TextToSpeechPrompt))],
  'New-CsAutoAttendantCallableEntity': [['Identity', 'Type'], (a, i, { t }) => { const type = oneOf(need(a, 'Type'), ['User', 'ApplicationEndpoint', 'ConfigurationEndpoint', 'ExternalPstn', 'SharedVoicemail'], 'Type'), x = need(a, 'Identity'), v = read(t); const to = type === 'User' ? userOf(t, x).id : type === 'ApplicationEndpoint' ? id(appOf(t, x).upn) : type === 'SharedVoicemail' ? groupOf(t, x).id : String(x); if (type === 'ConfigurationEndpoint' && ![...v.queues, ...v.menus].some(q => q.id === to)) throw new PsError('No call queue or auto attendant has this identifier.', 'Use the Identity that Get-CsCallQueue shows.'); return part('CallableEntity', ['Id', 'Type'], { Id: to, Type: type }, type); }],
  'New-CsAutoAttendantMenuOption': [['Action', 'DtmfResponse', 'CallTarget'], a => { const act = oneOf(need(a, 'Action'), ['DisconnectCall', 'TransferCallToOperator', 'TransferCallToTarget'], 'Action'), key = oneOf(need(a, 'DtmfResponse'), KEYS, 'DtmfResponse'); if (act === 'TransferCallToTarget') isA(need(a, 'CallTarget'), 'CallableEntity', 'CallTarget', 'Make the target with New-CsAutoAttendantCallableEntity.'); return part('MenuOption', ['DtmfResponse', 'Action'], { DtmfResponse: key, Action: act, CallTarget: a.CallTarget || '' }, `${key} ${act}`); }],
  'New-CsAutoAttendantMenu': [['Name', 'MenuOptions', 'Prompts'], a => part('Menu', ['Name', 'MenuOptions'], { Name: need(a, 'Name'), MenuOptions: isA(a.MenuOptions, 'MenuOption', 'MenuOptions', 'Make the keys with New-CsAutoAttendantMenuOption.'), Prompts: isA(a.Prompts, 'Prompt', 'Prompts', 'Make the text with New-CsAutoAttendantPrompt.') }, a.Name)],
  'New-CsAutoAttendantCallFlow': [['Name', 'Greetings', 'Menu'], a => part('CallFlow', ['Name', 'Menu'], { Name: need(a, 'Name'), Menu: isA(need(a, 'Menu'), 'Menu', 'Menu', 'Make it with New-CsAutoAttendantMenu.')[0], Greetings: isA(a.Greetings, 'Prompt', 'Greetings', 'Make the text with New-CsAutoAttendantPrompt.') }, a.Name)],
  'New-CsAutoAttendant': [['Name', 'DefaultCallFlow', 'LanguageId', 'TimeZoneId', 'Operator'], (a, i, { t }) => { const n = String(need(a, 'Name')), f = isA(need(a, 'DefaultCallFlow'), 'CallFlow', 'DefaultCallFlow', 'Make it with New-CsAutoAttendantCallFlow.')[0]; need(a, 'LanguageId'); need(a, 'TimeZoneId'); if (a.Operator) isA(a.Operator, 'CallableEntity', 'Operator', 'Make it with New-CsAutoAttendantCallableEntity.'); const m = { id: id(`menu ${n}`), n, lang: a.LanguageId, zone: a.TimeZoneId, op: a.Operator?.Id || '', keys: f.Menu.MenuOptions.map(o => o.__str) }; edit(t).menus.push(m); return [menu(m)]; }],
  'Get-CsAutoAttendant': [['Identity', 'NameFilter'], (a, i, { t }) => read(t).menus.filter(m => (!a.Identity || m.id === String(a.Identity)) && (!a.NameFilter || low(m.n).includes(low(a.NameFilter)))).map(menu)],
});
function menu(m) { return { __type: 'AutoAttendant', __id: m.id, __list: 1, Identity: m.id, Id: m.id, Name: m.n, LanguageId: m.lang, TimeZoneId: m.zone, Operator: m.op, Keys: m.keys }; }
