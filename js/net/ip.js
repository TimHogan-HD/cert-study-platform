// IPv4 helpers shared by the network engine, shells, and subnetting tools.
export const ip2n = s => s.split('.').reduce((a, o) => (a * 256) + (+o), 0) >>> 0;
export const n2ip = n => [24, 16, 8, 0].map(b => (n >>> b) & 255).join('.');
export const pmask = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
export const mask2ip = p => n2ip(pmask(p));
export const ip2prefix = m => { const n = ip2n(m); let p = 0; while (p < 32 && (n & (0x80000000 >>> p))) p++; return p; };
export const netOf = (ip, p) => (ip2n(ip) & pmask(p)) >>> 0;
export const inNet = (ip, net, p) => netOf(ip, p) === ((ip2n(net) & pmask(p)) >>> 0);
export const isIp = s => /^(\d{1,3})(\.\d{1,3}){3}$/.test(s) && s.split('.').every(o => +o <= 255);
export const isPrivate = ip => inNet(ip, '10.0.0.0', 8) || inNet(ip, '172.16.0.0', 12) || inNet(ip, '192.168.0.0', 16) || inNet(ip, '169.254.0.0', 16) || inNet(ip, '127.0.0.0', 8);
export const isApipa = ip => !!ip && inNet(ip, '169.254.0.0', 16);
export const bcast = (ip, p) => n2ip((netOf(ip, p) | (~pmask(p) >>> 0)) >>> 0);
export const wildcard = p => n2ip((~pmask(p)) >>> 0);
