// Lesson 4.5b: single sign-on, MFA, and passwords. The message viewer (fig-4-5b.js) shows decoded SAML, OAuth and OIDC messages.
const C = { web: '#3451d1', ok: '#0e9f8e', idp: '#8e4ec6', warn: '#d4890b', bad: '#c8333b' };
const T = (cols, rows) => `<div class="scroll"><table class="t stk"><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${i ? ` data-l="${cols[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// The same SAML sign-in with small differences. Tally Expenses is a made-up supplier.
const saml = ({ aud = 'https://tally.example', from = '14:09:05', to = '14:15:05', clock = '14:10:07', end }) => [
  { a: 'Browser', b: 'app', n: 'Open the app', l: ['GET / HTTP/1.1', 'Host: tally.example', '(no session cookie)'] },
  { a: 'App', b: 'identity provider', n: 'AuthnRequest', l: ['<AuthnRequest ID="_a71f"', '  IssueInstant="2026-12-14T14:09:50Z"', '  Destination="https://login.birchline.example/saml">', ['asks', '  <Issuer>https://tally.example</Issuer>'], '</AuthnRequest>', ['relay', 'RelayState=/reports/new']] },
  { a: 'Identity provider', b: 'app', n: 'Response with assertion', l: [
    '<Assertion ID="_c902" IssueInstant="2026-12-14T14:10:05Z">', ['issuer', '  <Issuer>https://login.birchline.example</Issuer>'], ['sig', '  <Signature>kX2v0...9Qw==</Signature>'],
    ['name', '  <NameID>dana.whitfield@birchline.example</NameID>'], ['time', `  <Conditions NotBefore="2026-12-14T${from}Z" NotOnOrAfter="2026-12-14T${to}Z">`], ['aud', `    <Audience>${aud}</Audience>`], '  </Conditions>',
    ['role', '  <Attribute Name="group">Accounting</Attribute>'], '</Assertion>'] },
  { a: 'App', b: 'browser', n: 'The answer of the app', l: [['clock', `Assertion received, clock of the app: 2026-12-14T${clock}Z`], 'Signature check: valid', ...end] },
];
const good = ['Audience check: OK', 'Time check: OK', 'HTTP/1.1 302 Found', 'Location: /reports/new', ['cookie', 'Set-Cookie: session=9f2c...; Secure; HttpOnly']];

const data = {
  start: {
    problem: 'Birchline Books uses 14 web apps. Dana has 14 passwords, and most of them are the same one with another number. When Dana leaves, somebody has to close 14 accounts. How do you get down to one?',
    idea: 'Let <b>one</b> trusted place check who you are. All other apps get a signed note that says: "This is Dana. I checked." They never see the password.',
    points: ['<b>One sign-in</b> to protect well', '<b>One place</b> to switch off', 'So this one sign-in needs more than a password'],
    know: ['Tell SAML, OAuth, and LDAP apart by what they answer', 'Read the messages of a single sign-on and find why it fails', 'Choose an MFA method and say how it can be beaten', 'Explain why a passkey does not work on a fake website', 'Set password rules that follow current advice, and know the older ones'],
  },
  flow: {
    title: 'SAML: how Dana gets into an app without a password for it',
    intro: 'With SAML, the app and the identity provider <b>never talk to each other</b> here. The browser carries every message between them.',
    vb: [700, 270],
    nodes: [{ id: 'b', x: 110, y: 135, label: 'Dana\'s browser' }, { id: 'app', x: 560, y: 56, label: 'Expenses app', sub: 'tally.example' }, { id: 'idp', x: 560, y: 214, label: 'Identity provider', sub: 'login.birchline.example' }],
    edges: [['b', 'app'], ['b', 'idp']],
    mobile: { vb: [330, 330], pos: { app: [165, 44], b: [165, 165], idp: [165, 286] } },
    steps: [
      { ph: 'Sent away', color: C.web, path: ['b', 'app'], l: 'Open page', t: 'Dana opens the expenses app. There is no session yet, so the app does not know who this is.' },
      { ph: 'Sent away', color: C.web, path: ['app', 'b'], l: 'Ask over there', t: 'The app answers with a redirect. It carries an <b>AuthnRequest</b>: "Please tell me who this is."' },
      { ph: 'Checked', color: C.idp, path: ['b', 'idp'], l: 'Request', t: 'The browser follows the redirect. Dana signs in here, with password and MFA. If Dana did that an hour ago, this step is silent.' },
      { ph: 'Checked', color: C.idp, path: ['idp', 'b'], l: 'Assertion', t: 'The identity provider writes an <b>assertion</b>, an XML note that says who Dana is. It <b>signs</b> the note and gives it to the browser.' },
      { ph: 'Let in', color: C.ok, path: ['b', 'app'], l: 'Assertion', t: 'The browser hands the note to the app. The app checks the signature, the audience (is it meant for me?), and the time.' },
      { ph: 'Let in', color: C.ok, path: ['app', 'b'], l: 'Session', t: 'All good: the app starts its own session and shows the page. The password never reached the app.' },
    ],
  },
  askNote: {
    q: 'The assertion travels <b>through Dana\'s browser</b>. Dana could change the name in it to "ada.brooks". Why does this not work?',
    o: [
      ['The browser can\'t read the assertion', false, 'It often can, and tools show it in plain text. What happens when one letter changes?'],
      ['The app asks the identity provider again', false, 'In this flow, those two never talk directly. So how can the app check the note by itself?'],
      ['The signature no longer fits the changed text', true, 'Only the identity provider has the private key. The app checks with the public key, which it got when the trust was set up.'],
      ['The assertion is valid for a few minutes only', false, 'That limits a stolen note. Dana could change it at once. What protects the <b>content</b>?'],
    ],
  },
  oauth: {
    title: 'OAuth: an app gets permission, not a password',
    intro: 'Lena wants a planning app to read the calendar. The app must never see Lena\'s password, and must not read the mail.',
    lanes: ['Lena\'s browser', 'Planning app', 'Authorization server', 'Calendar service'], scen: [{ name: 'OAuth 2.0', steps: [
      { a: 1, b: 0, l: 'Go and ask for permission', t: 'The app sends the browser to the authorization server. The <b>scope</b> says what the app wants.', s: 'scope=calendar.read' },
      { a: 0, b: 2, l: 'Signs in and agrees', t: 'Lena signs in <b>there</b>, reads "This app wants to read your calendar", and agrees. This is called <b>consent</b>.' },
      { a: 2, b: 0, l: 'A short-lived code', t: 'The server sends the browser back to the app with a code. The code alone opens nothing.', s: 'code=SplxlOBe' },
      { a: 1, b: 2, l: 'Code in exchange for a token', t: 'The app trades the code for an <b>access token</b>. It also proves that it is the app that began the flow (PKCE).' },
      { a: 1, b: 3, l: 'Request with the token', t: 'The token works like a hotel key card: it opens one door, for a limited time, whoever holds it.', s: 'Authorization: Bearer eyJhbGci...' },
      { a: 3, b: 1, l: 'The calendar, and nothing else', t: 'The service checks the token and its scope. A request for the mail would be refused.' },
    ] }],
  },
  ldap: {
    title: 'LDAP: an app looks somebody up in a directory',
    intro: 'The door system at the warehouse uses the company directory instead of a user list of its own.',
    lanes: ['Door system', 'DC-01 (directory)'], scen: [{ name: 'LDAP', steps: [
      { a: 0, b: 1, l: 'Bind as a service account', t: 'The app connects and signs in with an account of its own. In LDAP, signing in is called a <b>bind</b>.' },
      { a: 0, b: 1, l: 'Search for sam.keller', t: 'It asks for the entry of this user.', s: '(sAMAccountName=sam.keller)' },
      { a: 1, b: 0, l: 'The full name of the entry', t: 'Every entry has one exact path, its <b>distinguished name</b>.', s: 'CN=Sam Keller,OU=Warehouse,DC=birchline,DC=example' },
      { a: 0, b: 1, l: 'Bind as Sam, with the typed password', t: 'If this second bind works, the password is right.' },
      { a: 1, b: 0, l: 'Success, and Sam\'s groups', t: 'The app lets Sam in and reads the groups to see what Sam may do.' },
    ] }],
  },
  askOauth: {
    q: 'Theo agrees when "Invoice Helper" asks to <b>read all mail</b>. The app is bad. Theo changes the password at once. Is the mail safe now?',
    o: [
      ['Yes, because the app needs the password for each request', false, 'It never had the password. What did it get instead when Theo agreed?'],
      ['No, because the app holds tokens that do not depend on the password', true, 'Often they go on working after a password change. Remove the consent, revoke the tokens, and limit which apps staff may approve.'],
      ['Yes, because a new password ends every consent', false, 'A consent is a decision of its own. Where is it stored, and who has to undo it?'],
      ['No, because the app has saved the old password', false, 'With OAuth, the app never sees a password at all. So what does it use?'],
    ],
  },
  example: {
    title: 'Nobody gets into the training site any more', q: 'On Monday, all staff of a clinic get an error from their training site. Other apps work. This case is made up.',
    rows: [
      ['Everybody fails, but only in <b>one</b> app.', 'If the passwords or the identity provider were the problem, all apps would fail.', 'Look at the trust between <b>this</b> app and the identity provider.'],
      ['The sign-in page works. The error comes afterwards, from the app.', 'So the people are known, and the assertion was made. The app does not <b>accept</b> it.', 'Go through the checks of the app: signature, audience, time.'],
      ['Error text: "signature could not be verified". On Sunday, the identity provider got a <b>new signing certificate</b>.', 'It signs with the new key. The app still checks with the old one.', 'Load the new certificate into the app.'],
    ],
    end: 'where does it stop: before the sign-in, at the sign-in, or after it? After it, the app rejects the note, so check signature, audience, and time.',
  },
  trace: {
    title: 'Read the messages of a sign-in', end: 'The messages are shortened and decoded, and all names are made up. In a real case, a SAML or developer tool in the browser shows them.',
    cases: [
      { id: '45b-who', t: 'Who', q: 'This sign-in works. <b>Which line tells the app who the user is?</b>', msgs: saml({ end: good }), want: ['name'], hint: 'The app learns it from the identity provider. Open the message that comes from there.',
        near: { issuer: 'This names who <b>wrote</b> the note, the identity provider. Who is the note about?', asks: 'This is the app introducing itself. It does not know the user yet.', role: 'This says what the user belongs to. Many people are in Accounting. Which one is this?', sig: 'The signature proves that the note is genuine. It does not name the user.', cookie: 'This comes after the decision. The app already knew by then.' },
        note: 'The <b>NameID</b> names the user. The Issuer says who vouches for it, and the signature proves that. There is no password in any message to the app.' },
      { id: '45b-aud', t: 'Test site', q: 'The company moves from the test site to the real one. Now everybody is refused. <b>Which line of the assertion is wrong?</b>', msgs: saml({ aud: 'https://test.tally.example', end: ['Time check: OK', 'Audience check: FAILED', 'HTTP/1.1 403 Forbidden'] }), want: ['aud'], hint: 'Read the last message first. It names the check that failed. Then find that value in the assertion.',
        near: { asks: 'This one is right: the real site introduces itself. Now compare it with the note that comes back.', time: 'The app says that the time is fine. Which check failed?', sig: 'The app says that the signature is valid. Which check failed?', issuer: 'The identity provider is the right one. For whom did it write the note?' },
        note: 'The note is made out to the test site, so the real one must not accept it. Otherwise any app could use your note to enter another app. Correct the audience at the identity provider.' },
      { id: '45b-time', t: 'Clock', q: 'Dana signs in at 14:10 UTC and is refused at once. <b>Which line shows what is wrong with the app\'s server?</b>', msgs: saml({ clock: '14:21:40', end: ['Audience check: OK', 'Time check: FAILED', 'HTTP/1.1 403 Forbidden'] }), want: ['clock'], hint: 'Compare three times: when the note was made, until when it is valid, and when the app says that it arrived.',
        near: { time: 'This window is normal: a few minutes around 14:10. Who believes that it is over?', asks: 'This only names the app. Look for a time.' },
        note: 'The clock of the app is 11 minutes fast. The note ends at 14:15, so to this server it is already old. Let the server take its time from NTP. Making notes valid for hours would only help a thief.' },
      { id: '45b-scope', t: 'Consent', q: 'Theo gets a mail: "Open your invoice". It leads to the <b>real</b> sign-in page. <b>Which line shows what the app is really after?</b>', want: ['scope'],
        msgs: [
          { a: 'App', b: 'authorization server', n: 'Request in the link', l: ['GET /authorize?', ['type', '  response_type=code'], ['client', '  client_id=invoice-helper'], ['back', '  redirect_uri=https://invoice-helper.example/done'], ['scope', '  scope=mail.read mail.send offline_access'], ['state', '  state=77ab1']] },
          { a: 'Browser', b: 'authorization server', n: 'Theo signs in and agrees', l: ['User: theo.novak@birchline.example', ['mfa', 'MFA: passed'], ['yes', 'Consent: granted by the user']] },
          { a: 'Authorization server', b: 'app', n: 'The tokens', l: [['tok', 'access_token=eyJhbGci...'], 'expires_in=3600', ['ref', 'refresh_token=0.AXkA...']] },
        ], hint: 'To show an invoice, an app needs no rights at all. Where does this one say what it wants?',
        near: { client: 'The name can be anything. The attacker chose it. What does the app ask for?', back: 'This is where the tokens go. It does not say what they are good for.', mfa: 'MFA worked, and it did not help: Theo really was Theo. What did Theo agree to?', yes: 'Theo agreed. But to what?', ref: 'This is what the app got. The question is what it had asked for.', tok: 'This is what the app got. The question is what it had asked for.' },
        note: 'It wants to read mail, <b>send</b> mail, and keep access while Theo is away (<code>offline_access</code>). This is <b>consent phishing</b>. The page is real, so looking at the address does not help.' },
      { id: '45b-oidc', t: 'Two tokens', q: 'The shop offers "Sign in with your company account". <b>Which line proves to the shop who the customer is?</b>', want: ['id'],
        msgs: [
          { a: 'Shop', b: 'authorization server', n: 'Request', l: ['GET /authorize?', '  response_type=code', ['client', '  client_id=birchline-shop'], ['openid', '  scope=openid email']] },
          { a: 'Authorization server', b: 'shop', n: 'Token answer', l: ['{', ['at', '  "access_token": "eyJ0eXAi...",'], '  "token_type": "Bearer",', '  "expires_in": 3600,', ['id', '  "id_token": "eyJhbGci..."'], '}'] },
          { a: 'Shop', b: 'user service', n: 'Request with a token', l: ['GET /userinfo', ['use', 'Authorization: Bearer eyJ0eXAi...']] },
        ], hint: 'There are two tokens. One is a key for a service, the other one is a note about a person.',
        near: { at: 'This is a key. It lets the shop <b>use a service</b>, but it is not made to say who somebody is.', use: 'Here the shop uses its key. Which token is about the person?', openid: 'This asks for a proof of identity. Where does it arrive?', client: 'This names the shop, not the customer.' },
        note: 'The <b>ID token</b> comes from OpenID Connect (OIDC), which adds sign-in to OAuth. The access token only says what the app <b>may do</b>.' },
    ],
  },
  sort: {
    title: 'SAML, OAuth, or LDAP?', buckets: ['SAML', 'OAuth', 'LDAP'], items: [
      ['An XML assertion says who the user is', 'SAML', 'XML and assertion are the words to look for.'],
      ['"Allow this app to read your calendar?"', 'OAuth', 'An app asks for permission.'],
      ['A search for CN=Sam Keller,OU=Warehouse', 'LDAP', 'A path in a directory.'],
      ['A printer looks up users on port 636', 'LDAP', 'Port 636 is LDAP protected by TLS.'],
      ['A photo service prints pictures from your cloud storage, without your password', 'OAuth', 'It gets a token with a limited scope.'],
      ['Staff sign in to a payroll website with the company account', 'SAML', 'Web single sign-on for a company.'],
    ],
  },
  askFactor: {
    q: 'A bank asks for a <b>password and a PIN</b>. It calls this multifactor authentication. Is it?',
    o: [
      ['Yes, because there are two secrets', false, 'Count the <b>kinds</b>, not the secrets. If somebody watches you type, how many do they get?'],
      ['Yes, because a PIN is shorter than a password', false, 'The length does not matter. What do both have in common?'],
      ['No, because a PIN must be combined with a card', false, 'A PIN with a card would be two kinds. But that is not the reason why this one fails. What kind is each of the two?'],
      ['No, because both are something you know', true, 'One phishing page collects both. A second factor has to be stolen in <b>another way</b>: something you have, or something you are.'],
    ],
  },
  askPasskey: {
    q: 'A perfect copy of the sign-in page runs at <code>birchl1ne.example</code>. Lena does not notice. Lena uses a <b>passkey</b>. What happens?',
    o: [
      ['The fake page gets a code and uses it at once', false, 'That is how one-time passwords are stolen. Does a passkey send a code that anyone could pass on?'],
      ['The fake page gets a copy of the fingerprint', false, 'The fingerprint only unlocks the key, on the device. It is never sent. What does the browser compare first?'],
      ['Nothing, because the browser has no passkey for that name', true, 'A passkey belongs to one domain. The browser compares the name exactly, also when a person does not. This is called <b>phishing resistant</b>.'],
      ['The sign-in works, but the attacker sees only the public key', false, 'The sign-in does not even start there. To what is the key bound?'],
    ],
  },
  passkey: {
    title: 'A passkey at work', intro: 'The website sends a new random number each time. The device signs it. No secret crosses the network.',
    lanes: ['Website', 'Device'], scen: [
      { name: 'First time', steps: [
        { a: 0, b: 1, l: 'A random number, and my name', t: 'Lena chooses "Create a passkey".', s: 'domain: birchline.example' },
        { a: 1, b: 1, l: 'Makes a pair of keys', t: 'The device makes a new pair <b>only for this domain</b>. The private key stays on the device or in Lena\'s passkey vault.' },
        { a: 1, b: 0, l: 'The public key', t: 'The website stores it. If the website is hacked, thieves find only public keys, which are useless.' },
      ] },
      { name: 'Each sign-in', steps: [
        { a: 0, b: 1, l: 'A new random number', t: 'It is different each time, so an old answer can\'t be used again.' },
        { a: 1, b: 1, l: 'Fingerprint, face, or PIN', t: 'This unlocks the private key <b>on the device</b>. The website never gets the fingerprint.' },
        { a: 1, b: 0, l: 'The signed number', t: 'The website checks the signature with the public key. Lena is in.' },
      ] },
    ],
  },
  askExpire: {
    q: 'A company forces a new password every 30 days. What will many users do, and why is that <b>worse</b>?',
    o: [
      ['They count up: Winter1, Winter2, Winter3', true, 'Whoever steals one can guess the next. So NIST says: ask for a change only when there is a sign that the password was stolen.'],
      ['They choose a longer password each time', false, 'Would you, every 30 days? Think of the way that is least work.'],
      ['They stop using MFA', false, 'MFA is set by the company, not by the user. What happens to the password itself?'],
      ['They sign in less often', false, 'They have to work. How do people remember something that changes all the time?'],
    ],
  },
  audit: {
    id: '45b-audit', title: 'Read the policy report', q: 'Priya audits the accounts. <b>Which ones need action now?</b>', cols: ['Account', 'What the report says'],
    rows: [
      { c: ['<b>lena.ortiz</b>', 'Password is 2 years old, 19 characters, MFA on'], hit: false, why: 'Age alone is no problem. It is long, there is MFA, and no sign that it was stolen.' },
      { c: ['<b>sam.keller</b>', 'Password is 11 days old, found in a public leak'], hit: true, why: 'New, but known to attackers. It must be changed today. This is what compromised credential monitoring is for.' },
      { c: ['<b>warehouse</b>', 'Used by 6 people'], hit: true, why: 'Shared. The log can\'t say who did something, and when one person leaves, five others need a new password.' },
      { c: ['<b>grace.lin</b>', 'Password has no digit, 24 characters, MFA on'], hit: false, why: 'Length counts more than kinds of characters. 24 characters are strong.' },
      { c: ['<b>old-scanner</b>', 'Password never expires, last sign-in 2023'], hit: true, why: 'Nobody uses it, and nobody would notice a thief. Disable it.' },
      { c: ['<b>marcus.admin</b>', 'Administrator, MFA off'], hit: true, why: 'A powerful account with only one factor. This is the most urgent line of all.' },
    ],
    ok: 'A leaked, a shared, a forgotten, and a badly protected account. Old or without a digit is not a reason by itself.', end: 'Account auditing looks for such accounts, and the policy report shows who does not meet the rules.',
  },
  recall: { id: '45b', items: [
    ['Why does an app with single sign-on never see your password?', 'You type it only at the identity provider. The app gets a <b>signed note</b> and checks the signature.'],
    ['SAML, OAuth, LDAP: which question does each one answer?', ['Look at what it is for:', '<b>SAML:</b> who is this user?', '<b>OAuth:</b> what may this app do for the user?', '<b>LDAP:</b> what does the directory say about this user?']],
    ['Single sign-on makes one account more valuable to a thief. Why is it still worth it?', 'You have to protect and switch off only <b>one</b> sign-in, so you can protect it really well. With 14 passwords, the weakest one decides.'],
    ['Why does a one-time password not stop a fake website, but a passkey does?', 'A person types the code, and the fake site passes it on. A passkey is bound to the real domain, so the browser offers nothing.'],
    ['What does NIST say today about complexity and expiration, and what instead?', ['Do not force either of them. Instead:', 'Long passwords, at least 15 characters if there is no MFA', 'Refuse passwords that are known from leaks', 'Change one when there are signs of theft']],
  ] },
};

export default {
  id: '4-5b', minutes: 45,
  summary: 'Sign in once, safely. You read the messages behind a single sign-on, find why it fails, and choose factors and password rules that hold.',
  data,
  widgets: { messages: (el, d) => import('./fig-4-5b.js').then(m => m.messages(el, d)) },
  sections: [
    { id: 'sso', title: 'One sign-in for everything', covers: [0, 1], html: `
<p class="lede">With SSO, you sign in once, and many apps accept it. One place checks who you are: the <b>identity provider</b>. The apps are called <b>service providers</b>.</p>
<div data-w="pflow" data-d="flow"></div>
<div data-w="ask" data-d="askNote"></div>
<h3>SSO or federation?</h3>
${T(['', 'Single sign-on', 'Federation'], [
  ['<b>Idea</b>', 'One sign-in for many apps', 'Two organizations trust each other\'s sign-ins'],
  ['<b>Where</b>', 'It can stay inside one company', 'It crosses the border between companies'],
  ['<b>Example</b>', 'Dana opens mail, files, and expenses', 'Staff of a printing company sign in to Birchline\'s order site with <b>their own</b> company account'],
  ['<b>Gain</b>', 'Fewer passwords', 'No accounts for outsiders. If they lose their job, their company closes the door'],
])}
<div class="callout trap"><b>The price of SSO</b> One stolen session opens everything, and if the identity provider is down, nobody can sign in. So protect it with strong MFA.</div>` },
    { id: 'three', title: 'Three protocols, three questions', covers: [1], html: `
<p class="lede">CompTIA lists SAML, OAuth, and LDAP under SSO, but each one answers a different question.</p>
${T(['', 'SAML', 'OAuth', 'LDAP'], [
  ['<b>Answers</b>', 'Who is this user?', 'What may this app do for the user?', 'What does the directory know about the user?'],
  ['<b>Typical use</b>', 'Company sign-in to web apps', 'One app uses data in another one', 'An app inside the network checks users'],
  ['<b>What travels</b>', 'An XML <b>assertion</b>', 'An <b>access token</b> with a scope', 'Questions and directory entries'],
  ['<b>Look for</b>', '"XML", "assertion"', '"Allow this app to..."', '"CN=", port 389 or 636'],
])}
<div class="callout note"><b>Strictly speaking</b> OAuth is about <b>authorization</b>, not sign-in. OpenID Connect (OIDC) adds the sign-in: it is what stands behind "Sign in with...". <span class="tag">beyond</span></div>
<div data-w="ladder" data-d="oauth"></div>
<div data-w="ask" data-d="askOauth"></div>
<div data-w="ladder" data-d="ldap"></div>
<ul><li><b>Port 389</b> is plain LDAP. A simple bind sends the password in clear text.</li>
<li><b>Port 636</b> is LDAPS, protected with TLS. Port 389 can also switch to TLS (StartTLS).</li>
<li><b>LDAP alone is not true SSO.</b> It gives all apps the same password, but each one asks for it again.</li></ul>
<div data-w="sorter" data-d="sort" data-noacr></div>` },
    { id: 'read', title: 'Read the messages yourself', covers: [0, 1], html: `
<p class="lede">When SSO fails, the messages say why. The app checks three things: signature, audience, and time.</p>
<div data-w="worked" data-d="example"></div>
<div data-w="messages" data-d="trace"></div>` },
    { id: 'mfa', title: 'More than one kind of proof', covers: [2], html: `
<p class="lede">MFA needs two <b>different</b> kinds: something you <b>know</b>, something you <b>have</b>, something you <b>are</b>. Each kind has to be stolen in another way.</p>
<div data-w="ask" data-d="askFactor"></div>
${T(['Method', 'What it is', 'Good', 'How it fails'], [
  ['<b>Hard token</b>', 'A separate device: security key, smart card, or code generator', 'Malware on the phone can\'t reach it', 'Lost or forgotten. Costs money'],
  ['<b>Soft token</b>', 'An app on a phone or PC that shows codes or asks "Is it you?"', 'Cheap, and always with you', 'Only as safe as the phone. Tired users approve a prompt'],
  ['<b>Biometrics</b>', 'Fingerprint, face, iris', 'Nothing to remember', 'You can\'t change your finger after a theft'],
  ['<b>OTP</b>', 'A code that works once', 'A stolen code is soon useless', 'A fake website passes it on within seconds'],
  ['<b>Backup code</b>', 'Printed codes for the day when the phone is lost. Each works once', 'Gets you in without a phone', 'Whoever finds the paper has the factor'],
])}
<h3>Three details</h3>
<ul><li><b>Two kinds of OTP:</b> TOTP changes with the <b>time</b>, usually every 30 seconds. HOTP changes with a <b>counter</b>, at each use. <span class="tag">beyond</span></li>
<li><b>SMS codes</b> can be stolen by moving the phone number to another SIM card (SIM swap). NIST allows them only with another option beside them.</li>
<li><b>Number matching</b> stops push fatigue: the user must type the number from the sign-in screen. <span class="tag">beyond</span></li></ul>
<h3>When biometrics make mistakes <span class="tag">beyond</span></h3>
${T(['Rate', 'What goes wrong', 'Effect'], [
  ['<b>False acceptance (FAR)</b>', 'The wrong person gets in', 'A security problem'],
  ['<b>False rejection (FRR)</b>', 'The right person stays out', 'Annoyed users'],
  ['<b>Crossover (CER)</b>', 'The setting where both are equal', 'To compare products: lower is better'],
])}
<div class="callout trap"><b>From weak to strong</b> Password alone, then SMS code, then app code, then prompt with number matching, then security key or passkey.</div>` },
    { id: 'pass', title: 'Password concepts: from manager to passkey', covers: [3], html: `
<p class="lede">The safest password is one that nobody has to know. There are three steps on the way there.</p>
${T(['Concept', 'What it does', 'Watch out'], [
  ['<b>Password managers</b>', 'Keep a long, random, different password for every site. They fill it in only on the right site', 'One main password opens everything, so protect it with MFA'],
  ['<b>Passwordless</b>', 'Any sign-in without a password: passkey, smart card, Windows Hello', 'The way back in after a loss. If that is a weak email link, so is the whole'],
  ['<b>Passkey</b>', 'One kind of passwordless: a pair of keys for each website', 'Synced passkeys are only as safe as the account that syncs them'],
])}
<div data-w="ladder" data-d="passkey"></div>
<div data-w="ask" data-d="askPasskey"></div>
<ul><li><b>Synced passkey:</b> copied through a cloud account. It survives a lost phone.</li>
<li><b>Device-bound passkey:</b> stays in one device, such as a security key. It can\'t be copied, so register a second one.</li></ul>` },
    { id: 'rules', title: 'Password best practices', covers: [4], html: `
<p class="lede">CompTIA lists classic password rules. Current advice from NIST (SP 800-63B-4, 2025) keeps some and drops others.</p>
${T(['Rule', 'What it means', 'NIST today'], [
  ['<b>Length</b>', 'At least so many characters', '<b>Most important.</b> 15 or more if the password is the only factor, 8 with MFA. Allow at least 64'],
  ['<b>Complexity</b>', 'Capital letters, digits, symbols', '<b>Do not force it.</b> People write P@ssw0rd1'],
  ['<b>Reuse</b>', 'Old password again, or one password for many sites', 'No rule on old ones. Refuse common and leaked passwords'],
  ['<b>Expiration</b>', 'Must change after some days (maximum age)', '<b>Do not force it.</b> Change it after signs of theft'],
  ['<b>Age</b>', 'Minimum age: days to wait before the next change', 'No rule'],
])}
<div data-w="ask" data-d="askExpire"></div>
<div class="callout note"><b>Why a minimum age?</b> A system remembers the last 24 passwords. Without a waiting time, a user changes it 24 times in ten minutes and has the old one back.</div>
<h3>Find the weak ones</h3>
<ul><li><b>Compromised credential monitoring:</b> compares passwords with lists from leaks, and raises an alarm.</li>
<li><b>Account auditing:</b> looks for old, shared, unused, and badly protected accounts.</li>
<li><b>Policy report:</b> shows how many accounts meet the rules, and which ones do not.</li></ul>
<div data-w="triage" data-d="audit"></div>
<div class="callout trap"><b>On the exam</b> Answer the question that is asked. "According to current NIST guidance" means long, no forced change, and a check against leaks.</div>` },
  ],
  traps: [
    'SAML says who the user is. OAuth says what an app may do.',
    'Password plus PIN is one factor used twice, not MFA.',
    'With SSO, the app never gets the password. It gets a signed assertion or a token.',
    'Federation is trust between organizations. SSO can stay inside one.',
    'A new password does not remove an app that a user approved. Revoke the consent and the tokens.',
    'The fingerprint for a passkey stays on the device. The website gets a signature.',
    'A one-time password can be passed on by a fake website. It is not phishing resistant.',
    'NIST no longer asks for complexity rules or regular password changes. CompTIA still lists both.',
  ],
  cards: [
    ['What is single sign-on (SSO)?', 'Sign in once and use many apps.'],
    ['What is federation?', 'Trust between organizations: one accepts the sign-ins of the other.'],
    ['Identity provider or service provider: who checks the password?', 'The identity provider. The service provider is the app that trusts it.'],
    ['What does a SAML assertion contain?', 'Who the user is, for which app, and how long it is valid. It is XML and signed.'],
    ['Which three things does an app check in an assertion?', 'Signature, audience, and time.'],
    ['What is OAuth for?', 'It lets an app use data in another service, with limited rights and without the password.'],
    ['What is a scope in OAuth?', 'What the app asks to do, such as reading the calendar.'],
    ['What is consent phishing?', 'A bad app gets the user to approve access. It then works with tokens, without a password.'],
    ['What is LDAP for?', 'Asking a directory about users and groups, and checking their password.'],
    ['LDAP ports: plain and with TLS?', '389 plain, 636 with TLS (LDAPS).'],
    ['What is a bind in LDAP?', 'Signing in to the directory.'],
    ['Which three kinds of factors are there?', 'Something you know, something you have, something you are.'],
    ['Hard token or soft token: what is a security key?', 'A hard token: a separate device. A soft token is an app.'],
    ['What is a backup code?', 'A printed code that works once, for the day when the phone is lost.'],
    ['What is the special weakness of biometrics?', 'You can\'t change them after they are stolen.'],
    ['TOTP or HOTP: which one changes with the time?', 'TOTP, usually every 30 seconds. HOTP uses a counter.'],
    ['What is a passkey?', 'A pair of keys for one website. The private key stays with the user and signs a random number.'],
    ['Why is a passkey phishing resistant?', 'It is bound to the real domain, so a fake site gets nothing.'],
    ['What does passwordless mean?', 'Any sign-in without a password, such as a passkey, a smart card, or Windows Hello.'],
    ['What is the minimum password age for?', 'It keeps users from changing the password many times to get the old one back.'],
    ['How long should a password be, says NIST?', 'At least 15 characters if it is the only factor, at least 8 with MFA.'],
    ['What is compromised credential monitoring?', 'Comparing passwords with lists from leaks, so that known ones are changed.'],
  ],
  quiz: [
    { q: 'A company wants staff to open a cloud payroll site with their company account. The payroll vendor asks for an XML-based standard that says who the user is. Which one fits?', o: ['LDAP', 'OAuth', 'SAML', 'TOTP'], a: 2, why: 'SAML carries signed XML assertions about the user to a web app. OAuth gives an app rights, and does not say who somebody is.' },
    { q: 'What does this message contain?', x: '<Issuer>login.hill.example</Issuer>\n<NameID>r.stone@hill.example</NameID>\n<Audience>hr.example</Audience>', o: ['A SAML assertion for the site hr.example', 'An OAuth request to read the mail', 'An LDAP search for the user r.stone', 'A certificate for the site hr.example'], a: 0, why: 'Issuer, NameID, and Audience are parts of an assertion. The audience names the app that may accept it.' },
    { q: 'All users can sign in at the identity provider, but one app refuses them with "assertion expired". What should be checked first?', o: ['The passwords of the users', 'The scope that the app asks for', 'The LDAP port of the app', 'The clock of the app\'s server'], a: 3, why: 'An assertion is valid for a few minutes. A server clock that is wrong makes a new one look old. The passwords worked already.' },
    { q: 'A photo service offers to print pictures straight from a user\'s cloud storage, without asking for the password. What makes this possible?', o: ['LDAP over TLS', 'OAuth', 'A backup code', 'A password manager'], a: 1, why: 'OAuth gives the service a token with a limited scope. The user never tells the service a password.' },
    { q: 'Which line should worry an administrator the most?', x: 'A  app=Calendar   scope=calendar.read\nB  app=MapViewer  scope=profile\nC  app=PDF-Free   scope=mail.read\n         mail.send offline_access\nD  app=Notes      scope=notes.read', o: ['Line A', 'Line B', 'Line C', 'Line D'], a: 2, why: 'A PDF tool has no reason to read and send mail, or to keep access while the user is away. This looks like consent phishing.' },
    { q: 'Two universities let researchers use both libraries with the account of their own university. What is this called?', o: ['Federation', 'Passwordless', 'Directory search', 'Account auditing'], a: 0, why: 'Each university trusts the sign-ins of the other. That is trust between organizations.' },
    { q: 'Which two combinations are multifactor authentication?', o: ['Password and PIN', 'Smart card and PIN', 'Fingerprint and face', 'Password and code from a hard token', 'Password and security question'], a: [1, 3], why: 'Have plus know, both times. The others use the same kind twice: two things you know, or two things you are.' },
    { q: 'What happened here?', x: '02:11 push sent  jo.reed  denied\n02:12 push sent  jo.reed  denied\n02:12 push sent  jo.reed  denied\n02:14 push sent  jo.reed  APPROVED\n      from 203.0.113.45', o: ['The user signed in from a new phone', 'The attacker guessed the password by brute force', 'The identity provider was not available', 'The user gave in after many prompts'], a: 3, why: 'This is MFA fatigue. The attacker already had the password. Number matching or a passkey would have stopped it.' },
    { q: 'Staff keep typing passwords and codes into fake websites. Which change helps most?', o: ['Codes by SMS', 'Passkeys', 'Longer passwords', 'A new password every month'], a: 1, why: 'A passkey works only on the real domain, so a fake site gets nothing. Codes and long passwords can be typed into any page.' },
    { q: 'A user has lost the phone with the authenticator app and has to sign in now. What was prepared for this case?', o: ['A minimum password age', 'A soft token', 'A backup code', 'A policy report'], a: 2, why: 'A printed backup code works once, without the phone. The soft token was on the lost phone.' },
    { q: 'A company follows current NIST guidance. Which password rule should it choose?', o: ['At least 15 characters, checked against known leaks', '8 characters with four kinds, changed every 60 days', '12 characters with a symbol, changed every 90 days', '10 characters, no symbols, changed every month'], a: 0, why: 'NIST wants length and a check against leaked passwords. It no longer allows forced complexity or regular changes.' },
    { q: 'The system remembers 24 old passwords. Users still get their old one back by changing it 24 times in a row. Which setting stops this?', o: ['Maximum password age', 'Complexity', 'Account lockout', 'Minimum password age'], a: 3, why: 'A minimum age forces a wait between two changes. A maximum age only says when a change is due.' },
    { q: 'An app on the office network sends this to the domain controller on port 389 without TLS. What is the main risk?', x: 'bind  CN=svc-door,OU=Service,DC=birchline\n      password=********', o: ['The app gets too many rights by the bind', 'The password can be read on the network', 'The assertion can be used a second time', 'The directory entry is deleted'], a: 1, why: 'A simple bind on port 389 sends the password in clear text. LDAPS on port 636 or StartTLS protects it.' },
    { q: 'A website that uses passkeys is hacked, and the list of users is stolen. What can the thieves do with the stored keys?', o: ['Sign in as every user', 'Work out the fingerprints', 'Nothing useful, they are public keys', 'Sign in until the keys expire'], a: 2, why: 'The website stores only public keys. Signing in needs the private key, which stays with the user.' },
  ],
};
