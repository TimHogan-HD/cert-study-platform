// The two figures of lesson 1.7 about the eight bits of the last octet: one prefix built up in three steps, then every prefix as a table row.
const BITS = [128, 64, 32, 16, 8, 4, 2, 1];
const sum = n => BITS.slice(0, n).reduce((a, b) => a + b, 0);
// Eight cells: the first n are network bits. text(value, isNetwork) is what a cell shows.
const cells = (n, text) => `<div class="l17-bits">${BITS.map((v, i) => `<span class="${i < n ? 'n' : ''}">${text(v, i < n)}</span>`).join('')}</div>`;

export function prefixsteps(el) {
  const oct = (bits, mask, on) => `<div class="${on ? 'on' : ''}"><b>${bits}</b><span>${mask}</span></div>`;
  const step = (n, head, text, pic) => `<li><i>${n}</i><div><p><b>${head}</b> ${text}</p>${pic}</div></li>`;
  el.innerHTML = `<div class="fig"><div class="bar"><b>From /27 to a mask and a subnet size</b></div><ol class="l17-steps">
${step(1, 'Count the network bits.', '/27 means 27 of them. Three full octets hold 24, so 3 are left for the last octet.',
    `<div class="l17-oct">${oct('8 bits', '255')}${oct('8 bits', '255')}${oct('8 bits', '255')}${oct('3 bits', '?', true)}</div>`)}
${step(2, 'Add up their values.', 'Each bit in an octet has a fixed value. The 3 network bits are the first three from the left.',
    `<div class="l17-bits val" aria-hidden="true">${BITS.map(v => `<span>${v}</span>`).join('')}</div>${cells(3, (v, on) => on ? 1 : 0)}<div class="l17-out">128 + 64 + 32 = <b>224</b>, so the mask is <b>255.255.255.224</b></div>`)}
${step(3, 'Look at the last network bit.', 'Its value is 32. The host bits after it count from 0 to 31, so each subnet has 32 addresses.',
    `<div class="l17-nets">${['.0 to .31', '.32 to .63', '.64 to .95', '.96 to .127'].map(t => `<span>${t}</span>`).join('')}</div><div class="l17-out">and so on, up to .255. This size is the <b>block size</b>.</div>`)}
</ol></div>`;
}

export function prefixtable(el) {
  el.innerHTML = `<div class="fig"><div class="bar"><b>Every prefix in the last octet</b><span class="hintx">Read across: each row is one prefix</span></div><table class="l17-t"><thead><tr><th>Prefix</th><th>Values of the network bits</th><th>Mask ends in</th><th>Block size</th></tr></thead><tbody>
${BITS.map((v, i) => `<tr class="${i === 2 ? 'on' : ''}"><td>/${25 + i}</td><td>${cells(i + 1, (x, on) => on ? x : 0)}</td><td data-l="Mask ends in">${sum(i + 1)}</td><td data-l="Block size">${v}</td></tr>`).join('\n')}
</tbody></table><div class="cap"><b>Mask:</b> add up the blue values in the row.<br><b>Block size:</b> take the last blue value.</div></div>`;
}
