// Console UI: device tabs over one shared lab network, history, Tab completion,
// Ctrl+C, streamed output with realistic pacing.
import { freshNet } from './net/model.js';
import { makeEngine } from './net/engine.js';
import { cmdCommands, CMD_HELP } from './net/win-cmd.js';
import { makePs } from './net/win-ps.js';
import { makeLinux, LINUX_HELP } from './net/linux.js';
import { makeIos, IOS_HELP, IOS_LAB_HELP } from './net/ios.js';
import { makeFortios } from './net/fortios.js';
import { words } from './net/common.js';

const labs = {};
export function getLab(key, reset) {
  if (!labs[key] || reset) { const net = freshNet(); labs[key] = { net, E: makeEngine(net), shells: {} }; }
  return labs[key];
}

function makeWin(E, startMode, dev) {
  const cmd = cmdCommands(E, dev); const ps = makePs(E, dev, cmd);
  let mode = startMode === 'ps' ? 'ps' : 'cmd', ns = { server: null, type: 'A' };
  const PSBANNER = 'Windows PowerShell\nCopyright (C) Microsoft Corporation. All rights reserved.\n\nInstall the latest PowerShell for new features and improvements! https://aka.ms/PSWindows\n';
  return {
    banner: () => mode === 'ps' ? PSBANNER : 'Microsoft Windows [Version 10.0.26100.2605]\n(c) Microsoft Corporation. All rights reserved.\n',
    prompt: () => mode === 'ps' ? `PS ${ps.where()}> ` : mode === 'ns' ? '> ' : 'C:\\Windows\\system32>',
    label: () => mode === 'ps' ? 'PowerShell' : mode === 'ns' ? 'nslookup' : 'cmd',
    run(line) {
      const t = line.trim();
      if (mode === 'ns') {
        if (!t) return '';
        if (/^exit$/i.test(t)) { mode = 'cmd'; return ''; }
        const s = t.match(/^server\s+(\S+)/i); if (s) { ns.server = s[1]; return cmd.nsHeader(ns.server); }
        const st = t.match(/^set\s+(?:type|q|querytype)=(\w+)/i); if (st) { ns.type = st[1].toUpperCase(); return ''; }
        if (/^set\s/i.test(t)) return '';
        if (/^(help|\?)$/i.test(t)) return 'Commands:   (identifiers are shown in uppercase, [] means optional)\nNAME            - print info about the host/domain NAME using default server\nNAME1 NAME2     - as above, but use NAME2 as server\nserver NAME     - set default server to NAME\nset type=X      - set query type (A, AAAA, MX, NS, PTR, SRV, TXT, CNAME, ANY)\nexit            - exit the program';
        const p = t.split(/\s+/); return cmd.nsQuery(p[0], ns.type, p[1] || ns.server);
      }
      if (mode === 'ps') {
        if (/^exit$/i.test(t)) { mode = 'cmd'; return ''; }
        if (/^(cls|clear|clear-host)$/i.test(t)) return { clear: true };
        if (/^(powershell|pwsh)$/i.test(t)) return PSBANNER;
        if (/^cmd$/i.test(t)) { mode = 'cmd'; return 'Microsoft Windows [Version 10.0.26100.2605]\n(c) Microsoft Corporation. All rights reserved.\n'; }
        if (/^help$/i.test(t)) return PS_HELP;
        return ps.run(t);
      }
      if (!t) return '';
      const w = words(t); const k = w[0].toLowerCase().replace(/\.exe$/, '');
      if (k === 'powershell' || k === 'pwsh') { mode = 'ps'; return PSBANNER; }
      if (k === 'cls') return { clear: true };
      if (k === 'help') return CMD_HELP;
      if (k === 'exit') return { exit: true };
      if (k === 'nslookup' && w.length === 1) { mode = 'ns'; ns = { server: null, type: 'A' }; return cmd.nsHeader(null); }
      if (cmd[k] && typeof cmd[k] === 'function' && !['target', 'nsquery', 'nsheader'].includes(k)) return cmd[k](w.slice(1));
      if (/^(get|set|test|resolve|clear|new|remove|restart|enable|disable|invoke|add|copy|move|rename|start|stop|select|sort|where|foreach|group|measure|format|import|export|out|write)-/i.test(k)) return `\u0001'${w[0]}' is not recognized as an internal or external command,\n\u0001operable program or batch file.\n\u0002(This is cmd. Type powershell first to run cmdlets.)`;
      return `\u0001'${w[0]}' is not recognized as an internal or external command,\n\u0001operable program or batch file.`;
    },
    complete(s) {
      if (mode === 'ps') { const m = s.match(/(\S*)$/); return ps.complete(m[1]).map(x => s.slice(0, s.length - m[1].length) + x); }
      const list = ['ipconfig', 'ipconfig /all', 'ipconfig /renew', 'ipconfig /release', 'ipconfig /flushdns', 'ipconfig /displaydns', 'ping', 'tracert', 'pathping', 'nslookup', 'netstat -ano', 'arp -a', 'route print', 'netsh interface ip show config', 'hostname', 'getmac', 'powershell', 'telnet', 'curl -I'];
      return list.filter(x => x.startsWith(s.toLowerCase()));
    },
  };
}
const PS_HELP = `Cmdlets in this lab (Windows PowerShell 5.1). Pipelines and aliases work.
  Get-NetIPConfiguration (gip) [-Detailed]   Get-NetIPAddress   Get-NetAdapter   Get-NetIPInterface
  Get-NetRoute   Get-NetNeighbor   Get-NetTCPConnection [-State Listen]   Get-NetUDPEndpoint
  Test-NetConnection (tnc) <host> [-Port n | -CommonTCPPort RDP] [-TraceRoute] [-InformationLevel Detailed]
  Test-Connection <host> [-Count n] [-Quiet]   Resolve-DnsName <name> [-Type MX] [-Server ip]
  Get-DnsClientServerAddress   Set-DnsClientServerAddress -InterfaceAlias Ethernet -ServerAddresses ip
  Get-DnsClientCache   Clear-DnsClientCache   Restart-NetAdapter -Name Ethernet   Get-Service   Get-Process
  Invoke-WebRequest (iwr) <url>   Get-Command   Get-Help <cmdlet>   Get-History   Get-Alias
  Files (a few wait in C:\\Lab): Get-ChildItem (dir)  Set-Location (cd)  Get-Content (cat)  Set-Content  Add-Content
            New-Item  Copy-Item  Move-Item  Rename-Item  Remove-Item  Test-Path  Select-String  Export-Csv  Import-Csv
  Programs: Get-Process  Stop-Process  Get-Service  Start-Service  Stop-Service  Restart-Service
  Pipeline: Where-Object (? / where)  Select-Object (select)  Sort-Object  ForEach-Object (%)
            Format-Table (ft)  Format-List (fl)  Measure-Object  Group-Object  Get-Member (gm)
  Native tools also work here: ipconfig, ping, tracert, nslookup, netstat, arp, route print
  Example: Get-NetTCPConnection | Where-Object { $_.State -eq 'Listen' -and $_.LocalPort -lt 1024 } | Sort-Object LocalPort`;

function shellFor(lab, dev, mode) {
  if (lab.shells[dev]) return lab.shells[dev];
  const E = lab.E, { kind, hostname } = lab.net.devices[dev]; let s;
  if (kind === 'win') s = makeWin(E, mode, dev);
  else if (kind === 'linux') { const l = makeLinux(E, dev); s = { banner: () => 'Welcome to Ubuntu 24.04.1 LTS (GNU/Linux 6.8.0-49-generic x86_64)\n\nLast login: ' + new Date(Date.now() - 36e5).toString().slice(0, 24) + (E.sim ? '' : ' from 10.10.20.115') + '\n', prompt: l.prompt, label: () => 'bash', run: t => { const x = t.trim(); if (x === 'clear') return { clear: true }; if (x === 'help') return LINUX_HELP; if (x === 'exit' || x === 'logout') return { exit: true }; return l.run(t); }, complete: w => { const m = w.match(/^(\S*)$/); return m ? l.complete(m[1]) : []; } }; }
  else if (kind === 'fw') { const f = makeFortios(E, dev); s = { banner: () => `\n${hostname} login: admin\nPassword:\nWelcome!\n`, prompt: f.prompt, label: () => 'FortiOS', run: f.run, complete: f.complete }; }
  else { const i = makeIos(E, dev); s = { banner: () => `\nUser Access Verification\n\n${hostname} console (${kind === 'ios-sw' ? 'C9200L-24P-4G' : 'ISR4331'}). Type enable to reach privileged mode.\n`, prompt: () => i.prompt(), label: () => 'IOS-XE', run: t => { const x = t.trim().toLowerCase(); if (x === 'help') return IOS_HELP + (E.sim && kind === 'ios-rtr' ? IOS_LAB_HELP : ''); if (x === 'clear' || x === 'cls') return { clear: true }; const r = i.run(t); return r && r.exit ? { exit: true } : r; }, complete: w => i.complete(w) }; }
  lab.shells[dev] = s; return s;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const NAMES = { PC1: 'PC1<span class="full"> · Windows 11</span>', LNX1: 'LNX1<span class="full"> · Ubuntu</span>', SW1: 'SW1<span class="full"> · Catalyst 9200</span>', R1: 'R1<span class="full"> · ISR 4331</span>' };

export function mountConsole(el, opt) {
  const lab = opt.lab;
  const devs = opt.devices || ['PC1', 'LNX1', 'SW1', 'R1'];
  let cur = opt.start || devs[0];
  // A page that draws the console again passes screens and hist, to keep what was typed.
  const screens = opt.screens || {}; const hist = opt.hist || {}; let hidx = 0; let busy = false, abort = false;
  el.innerHTML = `<div class="termbox"><div class="termtabs">${devs.map(d => `<button data-d="${d}"><span class="led"></span>${opt.names?.[d] || NAMES[d]}</button>`).join('')}<span class="sp"></span><button class="tool" data-act="clear" title="Clear screen (Ctrl+L)">Clear</button></div><div class="term${opt.tall ? ' tall' : ''}" tabindex="-1"></div>${opt.cmds && opt.cmds.length ? `<div class="chips">${opt.cmds.map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}</div>`;
  const term = el.querySelector('.term');
  const tabs = el.querySelectorAll('.termtabs button[data-d]');
  function screen(d) {
    if (!screens[d]) { const sh = shellFor(lab, d, opt.mode); screens[d] = { html: `<span class="d">${esc(sh.banner())}</span>\n` }; } hist[d] ||= [];
    return screens[d];
  }
  function draw() {
    const sh = shellFor(lab, cur, opt.mode);
    tabs.forEach(b => b.classList.toggle('on', b.dataset.d === cur));
    term.innerHTML = screen(cur).html + `<div class="inl"><span class="pr">${esc(sh.prompt())}</span><input aria-label="Command for ${cur}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>`;
    input().addEventListener('keydown', onKey);
    term.scrollTop = term.scrollHeight;
    refreshLeds();
  }
  const input = () => term.querySelector('.inl input');
  function refreshLeds() {
    const E = lab.E;
    if (E.sim) return tabs.forEach(b => b.querySelector('.led').classList.toggle('off', !E.ifs(b.dataset.d).some(i => i.up && (i.ip || lab.net.devices[b.dataset.d].ports)) && !E.neighbours(b.dataset.d).length));
    tabs.forEach(b => { const d = b.dataset.d; const dv = lab.net.devices[d]; let ok = true; if (dv.nics) ok = !!E.hostSeg(dv.nics[0]) && !!dv.nics[0].ip && !String(dv.nics[0].ip).startsWith('169.254'); if (d === 'R1') ok = !!E.rIfSeg('Gi0/1') && !!E.rIfSeg('Gi0/0.20'); b.querySelector('.led').classList.toggle('off', !ok); });
  }
  function append(html) { screen(cur).html += html; const i = term.querySelector('.inl'); i.insertAdjacentHTML('beforebegin', html); term.scrollTop = term.scrollHeight; }
  function fmt(s) {
    return String(s).split('\n').map(l => l.startsWith('\u0001') ? `<span class="e">${esc(l.slice(1))}</span>` : l.startsWith('\u0002') ? `<span class="d">${esc(l.slice(1))}</span>` : l.startsWith('\u0003') ? `<span class="w">${esc(l.slice(1))}</span>` : esc(l).replace(/\u0001|\u0002|\u0003/g, '')).join('\n');
  }
  async function exec(line) {
    const sh = shellFor(lab, cur, opt.mode); const dev = cur;
    append(`<span class="pr">${esc(sh.prompt())}</span>${line.split(/( \| )/).map(x => `<span class="c">${esc(x)}</span>`).join('')}\n`);
    if (line.trim()) { hist[dev].push(line); hidx = hist[dev].length; }
    let out; try { out = sh.run(line); } catch (e) { out = '\u0001' + (e.message || String(e)); }
    busy = true; abort = false; Object.assign(input(), { disabled: true, value: '' }); term.querySelector('.inl').style.visibility = 'hidden'; // no prompt until the command is done
    const items = Array.isArray(out) ? out : [out];
    for (const it of items) {
      if (abort) { append('^C\n'); break; }
      if (it == null || it === '') continue;
      if (typeof it === 'object' && it.wait) { await sleep(opt.fast ? Math.min(it.wait, 60) : Math.min(it.wait, 1600)); continue; }
      if (typeof it === 'object' && it.clear) { screens[dev].html = ''; draw(); continue; }
      if (typeof it === 'object' && it.exit) { append(`<span class="d">${lab.net.devices[dev].kind === 'win' ? '' : 'Connection closed. '}Session restarted.</span>\n`); continue; }
      if (typeof it === 'object' && it.inline !== undefined) { append(esc(it.inline)); continue; }
      if (typeof it === 'object' && it.mode) { append(fmt(it.out)); continue; }
      append(fmt(it) + '\n');
    }
    busy = false;
    if (cur === dev) { const i = input(); i.disabled = false; draw(); input().focus({ preventScroll: true }); }
    opt.onRun && opt.onRun(dev, line);
  }
  function onKey(e) {
    const i = e.target;
    if (e.key === 'Enter') { e.preventDefault(); if (!busy) exec(i.value); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const h = hist[cur]; if (h.length) { hidx = Math.max(0, hidx - 1); i.value = h[hidx]; } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const h = hist[cur]; hidx = Math.min(h.length, hidx + 1); i.value = h[hidx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault(); const sh = shellFor(lab, cur, opt.mode); const c = sh.complete ? sh.complete(i.value) : [];
      if (c.length === 1) { const pre = i.value.replace(/\S*$/, ''); i.value = c[0].startsWith(i.value.trim()) && !i.value.includes(' ') ? c[0] + ' ' : lab.net.devices[cur].kind.startsWith('ios') ? pre + c[0] + ' ' : c[0] + ' '; }
      else if (c.length > 1) append(`<span class="pr">${esc(sh.prompt())}</span>${esc(i.value)}\n<span class="d">${esc(c.join('   '))}</span>\n`);
    }
    else if (e.key === 'c' && e.ctrlKey) { if (busy) { abort = true; e.preventDefault(); } else if (!window.getSelection().toString()) { append(`<span class="pr">${esc(shellFor(lab, cur, opt.mode).prompt())}</span>${esc(i.value)}^C\n`); i.value = ''; e.preventDefault(); } }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); screens[cur].html = ''; draw(); input().focus(); }
  }
  el.addEventListener('keydown', e => { if (busy && e.key === 'c' && e.ctrlKey) { abort = true; e.preventDefault(); } });
  tabs.forEach(b => b.addEventListener('click', () => { if (busy) return; cur = b.dataset.d; draw(); input().focus({ preventScroll: true }); opt.onSwitch && opt.onSwitch(cur); }));
  el.querySelector('[data-act=clear]').addEventListener('click', () => { if (busy) return; screens[cur].html = ''; draw(); });
  el.querySelectorAll('.chips button').forEach(b => b.addEventListener('click', () => { if (busy) return; exec(b.dataset.c); }));
  term.addEventListener('mouseup', () => { if (!window.getSelection().toString() && !busy) input()?.focus({ preventScroll: true }); });
  draw();
  return { switchTo(d) { if (!busy && devs.includes(d)) { cur = d; draw(); input().focus({ preventScroll: true }); opt.onSwitch && opt.onSwitch(d); } }, run: l => !busy && exec(l), label: () => shellFor(lab, cur, opt.mode).label(), prompt: () => shellFor(lab, cur, opt.mode).prompt(), refresh: () => { if (!busy) draw(); }, reset() { Object.keys(screens).forEach(k => delete screens[k]); draw(); } };
}
