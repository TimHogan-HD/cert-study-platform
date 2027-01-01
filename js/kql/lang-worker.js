// Runs Microsoft's own KQL language engine (vendor/kusto/) away from the page, so that typing never waits for it.
// A classic worker, because those files expect a global scope and importScripts. js/kql/editor.js is the only caller,
// and tools/check.js loads it to prove that the engine accepts every query the course teaches.
//   in:  { tables: { Name: [[column, type], ...] } } once, then { id, q } for mistakes or { id, q, pos } for suggestions
// One question that the engine can't take gets an empty answer, so that the next one still works.
//   out: { id, marks: [{ code, at, end, text }] } or { id, start, items: [{ kind, show, before, after, order }] }
importScripts('../../vendor/kusto/bridge.min.js', '../../vendor/kusto/Kusto.Language.Bridge.min.js');
const { Symbols: S, Editor, GlobalState } = Kusto.Language, list = l => Bridge.toArray(l);
const TYPE = { string: 'String', datetime: 'DateTime', long: 'Long', int: 'Int', real: 'Real', bool: 'Bool', dynamic: 'Dynamic' };
let globals;

onmessage = ({ data: d }) => {
  if (d.tables) {
    const tables = Object.entries(d.tables).map(([n, cols]) => new S.TableSymbol.$ctor4(n, cols.map(([c, t]) => new S.ColumnSymbol(c, S.ScalarTypes[TYPE[t]], null, null, null, null))));
    globals = GlobalState.Default.WithDatabase(new S.DatabaseSymbol.ctor('practice', tables));
    return;
  }
  try { answer(d); } catch { postMessage({ id: d.id, marks: [], start: d.pos, items: [] }); }
};

function answer(d) {
  const code = new Editor.KustoCodeService.$ctor1(d.q, globals);
  if (d.pos === undefined) return postMessage({ id: d.id, marks: list(code.GetDiagnostics(true)).filter(x => x.Severity === 'Error').map(x => ({ code: x.Code, at: x.Start, end: x.Start + x.Length, text: x.Message })) });
  const c = code.GetCompletionItems(d.pos);
  postMessage({ id: d.id, start: c.EditStart, items: list(c.Items).map(i => ({ kind: i.Kind, show: i.DisplayText, before: i.BeforeText || '', after: i.AfterText || '', order: i.OrderText || '' })) });
}
