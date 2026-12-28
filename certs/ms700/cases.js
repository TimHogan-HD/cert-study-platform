// Case studies for the practice exam (js/exam.js). A case is { id, title, tabs: [[name, html]], qs: [{ obj, q, o, a, why }] }.
// Append only, like the bank: a saved answer is found by the case's id and the question's position.
import c1 from './cases-1.js';
import c2 from './cases-2.js';

export { SETS } from './bank.js';
export const CASES = [...c1, ...c2];
