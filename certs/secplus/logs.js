// The practice logs of a made-up company, Birchline Books in Chicago: seven sources around one attack that starts on
// Tuesday, December 8, 2026. Lessons quote names, times and numbers from here, so changing a line can make a lesson wrong.
// All times are UTC, except those of the door system: it writes local time (CST, six hours behind UTC).
// A line that a task needs has an id: ['id', 'text']. The others are plain strings.
const pad = n => String(n).padStart(2, '0');
const t = (min, s = 0, day = 8) => { const m = min % 1440, d = day + Math.floor(min / 1440); return `2026-12-${pad(d)}T${pad(Math.floor(m / 60))}:${pad(m % 60)}:${pad(s)}Z`; };
const at = (h, m) => h * 60 + m;
const sorted = list => list.sort((a, b) => { const k = x => (Array.isArray(x) ? x[1] : x).slice(0, 20); return k(a) < k(b) ? -1 : 1; });

export const HOSTS = [
  ['WS-ACCT-07', '10.20.5.17', 'Laptop of Dana Whitfield, accounts payable'],
  ['WS-SALES-03', '10.20.5.22', 'Laptop of Lena Ortiz, sales'],
  ['WS-HELP-01', '10.20.5.31', 'Laptop of Omar Reyes, help desk'],
  ['FS-01', '10.20.1.21', 'File server'],
  ['BK-01', '10.20.1.10', 'Backup server. It signs in to FS-01 each night as svc-backup'],
];

const mail = (m, s, from, to, subject, x = 'spf=pass links=0') => `${t(m, s)} mailgw action=delivered from=${from} to=${to}@birchline.example subject="${subject}" ${x}`;
const web = (m, s, ip, user, url, code, size) => `${t(m, s)} ${ip} ${user} GET ${url} ${code} ${size}`;
const proc = (m, s, host, user, name, parent, args = '') => `${t(m, s)} ${host} user=${user} started=${name} parent=${parent}${args ? ` args="${args}"` : ''}`;
const dns = (m, s, ip, name, answer) => `${t(m, s)} client=${ip} query=${name} type=A answer=${answer}`;
const auth = (m, s, id, user, from, type, host = 'FS-01') => `${t(m, s)} ${host} event=${id} user=${user} from=${from} logon_type=${type} result=${id === 4625 ? 'failure' : 'success'}`;
const fw = (m, s, src, dst, port, sent, got, action = 'allow') => `${t(m, s)} fw01 action=${action} proto=tcp src=${src} dst=${dst} dport=${port} sent=${sent} received=${got}`;
const door = (day, h, m, way, badge, name) => `${pad(day)} Dec 2026 ${pad(h)}:${pad(m)} CST door=Main reader=${way} badge=${badge} name="${name}"`;

const DANA = '10.20.5.17', LENA = '10.20.5.22', OMAR = '10.20.5.31', FS = '10.20.1.21', BK = '10.20.1.10', BAD = '203.0.113.44';
const SITES = [['news.example', '192.0.2.14'], ['maps.example', '192.0.2.31'], ['mail.birchline.example', '192.0.2.8'], ['shop.birchline.example', '192.0.2.9'], ['parcels.example', '192.0.2.57'], ['updates.example', '192.0.2.70']];

// Everyday lookups at uneven times, and the beacon: one name, once a minute.
const lookups = [], rest = [[DANA, 14, 22], [LENA, 14, 25], [OMAR, 14, 31], [LENA, 14, 38], [DANA, 14, 40], [OMAR, 14, 44], [LENA, 14, 46], [LENA, 14, 51], [OMAR, 14, 52], [DANA, 14, 53], [LENA, 14, 57], [OMAR, 15, 2], [DANA, 15, 3], [LENA, 15, 11]];
rest.forEach(([ip, h, m], i) => lookups.push(dns(at(h, m), (i * 17 + 8) % 60, ip, ...SITES[(i * 5 + 2) % 6])));
lookups.push(dns(at(14, 47), 30, DANA, 'paper-invoices.example', '198.51.100.62'));
for (let i = 0; i < 12; i++) lookups.push([`beacon${i}`, dns(at(14, 49) + i, 5, DANA, 'cdn-sync.example', BAD)]);

export const SOURCES = [
  { id: 'mail', t: 'Email', about: 'Email gateway. One line for each message.', by: [['sender', /from=(\S+)/], ['receiver', /to=([\w.-]+)@/]], lines: sorted([
    mail(at(14, 5), 12, 'orders@parcels.example', 'lena.ortiz', 'Your pickup today', 'spf=pass links=1'),
    mail(at(14, 19), 40, 'omar.reyes@birchline.example', 'dana.whitfield', 'Printer on floor 2 is back'),
    mail(at(14, 33), 3, 'press@news.example', 'lena.ortiz', 'Holiday reading list', 'spf=pass links=6'),
    ['mail', mail(at(14, 41), 7, 'billing@paper-invoices.example', 'dana.whitfield', 'Overdue invoice INV-20881', 'spf=none links=1')],
    mail(at(14, 55), 51, 'lena.ortiz@birchline.example', 'dana.whitfield', 'Lunch at 12?'),
    mail(at(15, 20), 18, 'billing@paperworks.example', 'dana.whitfield', 'Invoice PW-3310 for November', 'spf=pass links=0'),
    mail(at(16, 2), 26, 'dana.whitfield@birchline.example', 'omar.reyes', 'My laptop is slow today'),
  ]) },
  { id: 'web', t: 'Web proxy', about: 'Every web request that leaves the office: time, computer, user, address, status code, and size in bytes.', by: [['computer', /Z (\S+)/], ['site', /https?:\/\/([^/ ]+)/]], lines: sorted([
    web(at(14, 22), 9, DANA, 'dana.whitfield', 'https://mail.birchline.example/inbox', 200, 18220),
    web(at(14, 25), 30, LENA, 'lena.ortiz', 'https://parcels.example/track/88120', 200, 7741),
    web(at(14, 31), 44, OMAR, 'omar.reyes', 'https://updates.example/driver/printer.zip', 200, 9120455),
    web(at(14, 38), 2, LENA, 'lena.ortiz', 'https://news.example/books/holiday', 200, 88410),
    web(at(14, 40), 16, DANA, 'dana.whitfield', 'https://maps.example/office', 200, 45002),
    web(at(14, 46), 55, LENA, 'lena.ortiz', 'https://shop.birchline.example/admin/orders', 200, 30127),
    ['page', web(at(14, 47), 30, DANA, 'dana.whitfield', 'http://paper-invoices.example/view?id=20881', 200, 3104)],
    ['zip', web(at(14, 47), 41, DANA, 'dana.whitfield', 'http://paper-invoices.example/doc/INV-20881.zip', 200, 48213)],
    web(at(14, 52), 20, OMAR, 'omar.reyes', 'https://updates.example/list', 304, 0),
    web(at(14, 57), 33, LENA, 'lena.ortiz', 'https://news.example/old-page', 404, 512),
    web(at(15, 3), 8, DANA, 'dana.whitfield', 'https://mail.birchline.example/inbox', 200, 18904),
    web(at(15, 11), 47, LENA, 'lena.ortiz', 'https://parcels.example/track/88121', 200, 7698),
    ['paperworks', web(at(15, 24), 12, DANA, 'dana.whitfield', 'https://paperworks.example/pay/PW-3310.pdf', 200, 101877)],
  ]) },
  { id: 'proc', t: 'Endpoint', about: 'Every program that starts on a computer, and the program that started it (its parent).', by: [['computer', /Z (\S+)/], ['program', /started=(\S+)/]], lines: sorted([
    proc(at(14, 20), 31, 'WS-ACCT-07', 'dana.whitfield', 'outlook.exe', 'explorer.exe'),
    proc(at(14, 23), 5, 'WS-SALES-03', 'lena.ortiz', 'browser.exe', 'explorer.exe'),
    proc(at(14, 30), 58, 'WS-HELP-01', 'omar.reyes', 'powershell.exe', 'explorer.exe', 'Get-Printer'),
    proc(at(14, 33), 12, 'WS-HELP-01', 'omar.reyes', 'printer-setup.exe', 'explorer.exe'),
    proc(at(14, 36), 40, 'WS-ACCT-07', 'dana.whitfield', 'excel.exe', 'explorer.exe', 'payments-november.xlsx'),
    proc(at(14, 47), 29, 'WS-ACCT-07', 'dana.whitfield', 'browser.exe', 'outlook.exe'),
    ['script', proc(at(14, 49), 2, 'WS-ACCT-07', 'dana.whitfield', 'wscript.exe', 'explorer.exe', 'INV-20881.js')],
    ['ps', proc(at(14, 49), 4, 'WS-ACCT-07', 'dana.whitfield', 'powershell.exe', 'wscript.exe', '-WindowStyle Hidden -EncodedCommand ...')],
    proc(at(14, 54), 19, 'WS-SALES-03', 'lena.ortiz', 'excel.exe', 'explorer.exe', 'orders.xlsx'),
    proc(at(15, 25), 2, 'WS-ACCT-07', 'dana.whitfield', 'pdfreader.exe', 'browser.exe', 'PW-3310.pdf'),
  ]) },
  { id: 'dns', t: 'DNS', about: 'Every name that a computer looks up, and the address it gets back.', by: [['name', /query=(\S+)/], ['computer', /client=(\S+)/]], lines: sorted(lookups) },
  { id: 'auth', t: 'Sign-ins', about: 'Windows security log of the file server and of Dana\'s laptop. 4624 is a sign-in, 4625 a failed one. Type 3 is over the network, type 10 is remote desktop.', by: [['event', /event=(\d+)/], ['user', /user=(\S+)/], ['origin', /from=(\S+)/]], lines: sorted([
    ['nightly', auth(at(7, 30), 1, 4624, 'svc-backup', BK, 3)],
    auth(at(14, 24), 11, 4624, 'dana.whitfield', DANA, 3),
    auth(at(14, 26), 48, 4624, 'lena.ortiz', LENA, 3),
    auth(at(14, 44), 20, 4625, 'omar.reyes', OMAR, 3),
    auth(at(14, 44), 31, 4624, 'omar.reyes', OMAR, 3),
    auth(at(15, 30), 52, 4625, 'svc-backup', DANA, 3),
    auth(at(15, 31), 7, 4625, 'svc-backup', DANA, 3),
    auth(at(15, 31), 20, 4625, 'svc-backup', DANA, 3),
    auth(at(15, 31), 36, 4625, 'svc-backup', DANA, 3),
    ['stolen', auth(at(15, 31), 49, 4624, 'svc-backup', DANA, 3)],
    auth(at(20, 12), 5, 4624, 'lena.ortiz', LENA, 3),
    ['rdp', auth(at(28, 5), 12, 4624, 'dana.whitfield', FS, 10, 'WS-ACCT-07')],
    ['cleared', `${t(at(28, 31), 9)} FS-01 event=1102 user=svc-backup The audit log was cleared`],
  ]) },
  { id: 'fw', t: 'Firewall', about: 'Every connection through the edge firewall. "sent" is the number of bytes that left the company.', by: [['source', /src=(\S+)/], ['destination', /dst=(\S+)/], ['action', /action=(\S+)/]], lines: sorted([
    ['cloud', fw(at(7, 45), 10, BK, '192.0.2.80', 443, 5180422113, 90412)],
    fw(at(14, 25), 31, LENA, '192.0.2.57', 443, 2210, 7741),
    fw(at(14, 31), 45, OMAR, '192.0.2.70', 443, 1984, 9120455),
    ['probe', fw(at(14, 35), 2, '198.51.100.23', '192.0.2.9', 3389, 0, 0, 'deny')],
    fw(at(14, 35), 3, '198.51.100.23', '192.0.2.9', 22, 0, 0, 'deny'),
    fw(at(14, 35), 4, '198.51.100.23', '192.0.2.9', 445, 0, 0, 'deny'),
    fw(at(14, 47), 41, DANA, '198.51.100.62', 80, 905, 51317),
    ['small', fw(at(14, 49), 6, DANA, BAD, 443, 1822, 2410)],
    fw(at(14, 50), 6, DANA, BAD, 443, 1822, 640),
    fw(at(14, 51), 6, DANA, BAD, 443, 1822, 640),
    fw(at(14, 57), 34, LENA, '192.0.2.14', 443, 1412, 512),
    fw(at(15, 24), 13, DANA, '192.0.2.61', 443, 2075, 101877),
    ['out', fw(at(28, 22), 40, FS, BAD, 443, 2411724800, 88121)],
  ]) },
  { id: 'door', t: 'Door', about: 'Badge readers at the main door. This system writes local time: CST, six hours behind UTC.', by: [['person', /name="([^"]+)"/], ['reader', /reader=(\S+)/]], lines: [
    door(8, 7, 58, 'IN', 1204, 'Omar Reyes'), door(8, 8, 11, 'IN', 1187, 'Dana Whitfield'), door(8, 8, 19, 'IN', 1165, 'Lena Ortiz'), door(8, 12, 2, 'OUT', 1187, 'Dana Whitfield'), door(8, 12, 3, 'OUT', 1165, 'Lena Ortiz'),
    door(8, 12, 48, 'IN', 1187, 'Dana Whitfield'), door(8, 12, 48, 'IN', 1165, 'Lena Ortiz'), door(8, 16, 37, 'OUT', 1204, 'Omar Reyes'), ['left', door(8, 17, 32, 'OUT', 1187, 'Dana Whitfield')], door(8, 17, 50, 'OUT', 1165, 'Lena Ortiz'),
    door(9, 7, 55, 'IN', 1204, 'Omar Reyes'), ['next', door(9, 8, 9, 'IN', 1187, 'Dana Whitfield')],
  ] },
];
