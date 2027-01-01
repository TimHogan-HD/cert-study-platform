// What the labs of the network lab have in common: the tests that judge a network by what works in it, and small helpers
// for breaking and repairing one. missions.js, wifilabs.js and planlabs.js use it.
import { parseRule } from '../net/acl.js';

export const IOS = ['enable', 'configure terminal'], lc = s => s.toLowerCase();
/* PCs that lost their address, as after a night without a DHCP server. */
export const offline = (net, x, ...pcs) => pcs.forEach(k => { const n = net.devices[k].nics[0]; delete net.devices[x.dns].leases?.[n.mac.toLowerCase().replace(/-/g, ':')]; Object.assign(n, { dhcp: true, ip: null, prefix: 0, gw: null, dns: [], lease: null, disconnected: true }); });
/* A rule of an extended access list, as js/net/acl.js reads it. */
export const allow = (seq, text, act = 'permit') => ({ seq, ...parseRule(act, text.split(' '), true).rule });
export const renew = (...pcs) => pcs.map(k => [k, 'ipconfig /renew']);

/* A test: { t: what has to be true, pc: the computer it is about, ok(sim) } */
export const closed = (k, ip, port, t) => ({ t, pc: k, ok: s => s.tcp(k, ip, port).state !== 'open' });
export const opens = (k, host) => ({ t: `${k} opens http://${host}`, pc: k, ok: s => { const a = s.resolve(k, host).answers?.filter(x => x.type === 'A').pop()?.data; return !!a && /200 OK/.test(s.tcp(k, a, 80, { http: { host, ua: 'curl' } }).page || ''); } });
