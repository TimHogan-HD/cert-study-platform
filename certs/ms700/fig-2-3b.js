// Lesson 2.3b: where an extension lives in Teams, and what decides who can upload a custom app.
import { board, seg } from './fig-1-4a.js';

/* ---------- which extension fits? the reader taps its place in a drawing of Teams ---------- */
const SPOT = {
  personal: ['Personal app', 'Your own page, in the app bar'], tab: ['Tab', 'A web page at the top of a channel or chat'], bot: ['Bot or agent', 'Answers and asks in the conversation'],
  flow: ['Workflow', 'Posts by itself, no code'], msg: ['Messaging extension', 'Where you write, or on a message'], meet: ['Meeting extension', 'Beside or on the stage of a meeting'],
  hook: ['Outgoing webhook', 'Sends an @mention to your web service'], graph: ['Microsoft Graph', 'Lets your code read and change Teams'],
};
const HINT = {
  personal: 'A personal app is a private place for one person. Who has to see this?', tab: 'A tab shows something and waits. Does the need start with looking at a page?', bot: 'A bot talks with people. Is there a conversation here?', flow: 'A workflow runs by itself, on a trigger or a schedule. What would start it here?',
  msg: 'A messaging extension starts with a person who writes or picks a message. Does this?', meet: 'A meeting extension lives in a running meeting. Is there one?', hook: 'An outgoing webhook needs a person who mentions it, and a web service that answers.', graph: 'Graph is for programmers, and shows nothing in Teams by itself. Is there a simpler way?',
};
const need = (t, q, k, ok) => ({ t, q, s: { p: '' }, a: { p: k }, ok, test: s => (!s.p ? 'Choose a place in the drawing.' : s.p === k ? '' : HINT[s.p]) });
const NEEDS = [
  need('Sales figures', 'The team Marketing opens the same web page with sales figures many times a day. <b>It should always be at hand in their channel.</b>', 'tab', 'A tab pins the page where the team works already. No conversation, no alert.'),
  need('Shop alarm', 'When a freezer gets warm, the monitoring service must post to the channel Rota. <b>Nobody in the company writes code.</b>', 'flow', 'A workflow with a webhook gets the message from the service and posts it.'),
  need('Message to ticket', 'Support reads complaints in a channel. <b>From such a message, they want to make a ticket without typing it again.</b>', 'msg', 'It acts on the message itself. In the compose box, it can also search and insert cards.'),
  need('Holiday questions', 'Staff ask the same questions about holidays, in their own words. <b>They want an answer in the chat at once.</b>', 'bot', 'Free questions and answers are a conversation, so a bot or an agent fits.'),
  need('Voting live', 'In the monthly meeting of the store managers, <b>everyone should vote while the discussion runs</b>.', 'meet', 'Meeting extensions use the side panel, the stage, and dialogs, and they know who is a presenter.'),
  need('My tasks', 'Each technician wants one page with <b>only their own</b> open repairs. It belongs to no team.', 'personal', 'A personal app has a private scope. You can pin it for them with a setup policy.'),
  need('Ask the warehouse', 'Your developers have a small web service with stock numbers. <b>A person writes @Stock in a channel, and the service answers.</b> No full app.', 'hook', 'An outgoing webhook calls your service over the web when somebody mentions it.'),
  need('Yearly cleanup', 'Your developers write a program that <b>reads all teams at night and changes their settings</b>. Nobody needs to see it in Teams.', 'graph', 'Microsoft Graph is the interface for code that works on Teams data.'),
];
export function extmap(el) {
  const b = k => `<button data-set="p=${k}"><b>${SPOT[k][0]}</b><span>${SPOT[k][1]}</span></button>`;
  board(el, { cls: 'l23b-m', title: 'Which extension fits?', hint: 'Tap a place', idle: 'Read what people need to do. Then choose the place, and check.', goals: NEEDS,
    cap: 'Six of them show up inside Teams. The last two connect Teams with your own code.',
    html: `<div class="l23b-w"><div class="r">${b('personal')}</div><div class="c">${b('tab')}${b('bot')}${b('flow')}${b('msg')}</div><div class="s">${b('meet')}</div></div><div class="l23b-x"><h4>Outside the window, for developers</h4>${b('hook')}${b('graph')}</div>`, draw() {} });
}

/* ---------- a custom app: who can upload it, and who finds it ---------- */
// org: Let users interact with custom apps in preview. team: Allow members to upload custom apps. glob: the Global setup policy. test: people with the policy App Testers.
const WHO = { ana: ['Ana', 'owner of the team'], ben: ['Ben', 'member'], carla: ['Carla', 'member'] };
export function can(s, k) {
  const pol = s.glob || s.test.includes(k), self = s.org && pol, team = self && (s.team || k === 'ana');
  return [['Upload for myself', self, !s.org ? 'Off for the organization' : pol ? 'Setup policy allows it' : 'Setup policy says no'], ['Upload to the team', team, self ? (team ? (s.team ? 'Members may' : 'Owners always may') : 'The team allows only owners') : 'Not without the first'], ['Submit for approval', true, 'Cannot be turned off'], ['Find it in the store', s.app === 'pub', s.app === 'pub' ? 'Built for your org' : 'Not published']];
}
const U = (x = {}) => ({ org: true, team: true, glob: false, test: [], app: 'none', ...x }), up = (s, k) => can(s, k)[0][1], ut = (s, k) => can(s, k)[1][1];
const GOALS = [
  { t: 'Ben cannot test', q: 'Ben wrote a first version of Shelf Check. He has the policy App Testers, but Upload is missing in his Teams. <b>Let him test it, alone and in the team.</b> Carla does not test.', s: U({ org: false, test: ['ben'] }), a: { org: true },
    test: s => (!up(s, 'ben') ? 'His policy is right. Which setting stands above every policy?' : !ut(s, 'ben') ? 'He can test alone, but not in the team.' : up(s, 'carla') ? 'Carla can upload now too. Leave the policies as they were.' : ''), ok: 'The org-wide setting comes first. When it is off, a setup policy changes nothing.' },
  { t: 'Too many testers', q: 'Everybody can upload apps that nobody checked. <b>Only Ana and Ben may do that from now on.</b> The others can still send apps to you.', s: U({ glob: true }), a: { glob: false, test: ['ana', 'ben'] },
    test: s => (!s.org ? 'That stops Ana and Ben too.' : up(s, 'carla') ? 'Carla can still upload. Which policy does she have?' : !up(s, 'ana') || !up(s, 'ben') ? 'Ana and Ben should be able to upload. Who gets the policy for testers?' : !ut(s, 'ben') ? 'Nobody asked for a change in the team.' : ''), ok: 'Global off, and a policy of its own for the testers. Submitting always stays possible, because you approve it.' },
  { t: 'Only the owner', q: 'In the team Shop Floor, <b>only the owner may add untested apps</b>. Ben must still be able to test for himself.', s: U({ test: ['ana', 'ben'] }), a: { team: false },
    test: s => (!up(s, 'ben') ? 'Ben cannot test any more. The policies were fine.' : ut(s, 'ben') ? 'Ben can still add untested apps to the team. Where does a team say no to its members?' : !ut(s, 'ana') ? 'Ana is the owner and should be able to.' : up(s, 'carla') ? 'Carla should not upload.' : ''), ok: 'The setting of the team only limits members, and only in this team. Owners with the policy can still upload.' },
  { t: 'Nobody finds it', q: 'The app is ready. Ben submitted it two days ago, and nobody finds it in the store. <b>Give it to everybody.</b> Do not let more people upload.', s: U({ test: ['ben'], app: 'sub' }), a: { app: 'pub' },
    test: s => (s.app !== 'pub' ? 'Submitted means that it waits for you. Its status is still Blocked.' : up(s, 'carla') ? 'It is published. But Carla can now upload untested apps.' : !up(s, 'ben') ? 'Ben should keep his right to test.' : ''), ok: 'Publish puts it into your catalog, and its status changes to Allowed. People find it under Built for your org.' },
  { t: 'End of testing', q: 'Shelf Check is in the catalog. <b>Now nobody may upload untested apps any more.</b> All must keep the published app.', s: U({ test: ['ben'], app: 'pub' }), a: { org: false },
    test: s => (Object.keys(WHO).some(k => up(s, k)) ? 'Somebody can still upload.' : s.app !== 'pub' ? 'The published app is gone. Put it back.' : ''), ok: 'The setting for untested apps does not touch the catalog. For a published app, you use its availability.' },
];
const line = (h, t, c) => `<div><div><b>${h}</b><small>${t}</small></div><div>${c}</div></div>`;
export function uploadlab(el) {
  board(el, { cls: 'l23a l23b-u', title: 'Who can upload, and who finds it?', hint: 'The custom app Shelf Check', idle: 'Change the settings, and watch the three people. Then check.', goals: GOALS,
    cap: 'Ana, Ben, and Carla are in the team Shop Floor. Upload means: use the app without approval. Submit means: ask you to approve it for all.',
    html: `<div class="l23a-f">${line('Custom apps in preview', 'Org-wide app settings', seg('org', [['true', 'On'], ['false', 'Off']], 'Custom apps in preview'))}${line('Upload custom apps', 'Global setup policy', seg('glob', [['true', 'On'], ['false', 'Off']], 'Upload in the Global setup policy'))}${line('Policy App Testers, upload On', 'Setup policy, assigned to', `<div class="l14a-d l23b-t">${Object.entries(WHO).map(([k, [n]]) => `<button data-tog="test=${k}">${n}</button>`).join('')}</div>`)}${line('Members may upload', 'Settings of the team Shop Floor', seg('team', [['true', 'On'], ['false', 'Off']], 'Members may upload'))}${line('Shelf Check in the catalog', 'Manage apps, Publishing status', seg('app', [['none', 'Not there'], ['sub', 'Submitted'], ['pub', 'Published']], 'Publishing status'))}</div><div class="l23a-r"></div>`,
    draw(s, root) { root.querySelector('.l23a-r').innerHTML = Object.entries(WHO).map(([k, [n, job]]) => `<div class="none"><h4>${n}<small>${job}</small></h4><ol>${can(s, k).map(([h, ok, why]) => `<li class="${ok ? 'ok' : 'bad'}"><b>${h}: ${ok ? 'yes' : 'no'}</b>${why}</li>`).join('')}</ol></div>`).join(''); } });
}
