// Extra exam-only questions, answer grids and yes or no sets, one file per part of the outline.
// Append only: saved progress refers to each one by its lesson and position (or id), so never reorder, insert or remove.
// Fields of a question are listed in certs/netplus/bank.js. Grids have the shape js/pbq.js draws.
import * as a from './bank-1a.js';
import * as b from './bank-1b.js';
import * as c from './bank-1c.js';
import * as d2 from './bank-2.js';
import * as d3 from './bank-3.js';
import * as d4 from './bank-4.js';

const PARTS = [a, b, c, d2, d3, d4];
export const BANK = Object.assign({}, ...PARTS.map(p => p.default));
export const GRIDS = PARTS.flatMap(p => p.GRIDS);
export const SETS = PARTS.flatMap(p => p.SETS);
