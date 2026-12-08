import { useMemo, useState } from 'react';
import types from '../data/reference/types.json';
import nakama from '../data/reference/rpc.json';

type Row = Record<string, any>;
type Col = { key: string; label: string; render?: (r: Row, base: string) => any };
type Filter = { key: string; label: string; options?: string[] };

const SOURCE_LABEL: Record<string, string> = {
  project: 'Dự án',
  'plugin-internal': 'Plugin nội bộ',
  sdk: 'SDK bên thứ ba',
};
const CALLER_LABEL: Record<string, string> = { client: 'Client', ds: 'Dedicated Server', dashboard: 'Dashboard', admin: 'Admin' };

function withBase(base: string, path: string) {
  const prefix = base === '/' ? '' : `/${base.replace(/^\/+|\/+$/g, '')}`;
  return `${prefix}${path}`;
}
const fileCell = (r: Row) => <code>{`${r.file}:${r.line}`}</code>;

const DATASETS: Record<string, { rows: Row[]; cols: Col[]; filters: Filter[]; search: string[]; placeholder: string }> = {
  types: {
    rows: types as Row[],
    placeholder: 'Gõ tên class / struct / interface / enum, module hoặc đường dẫn…',
    search: ['name', 'native.name', 'module', 'file', 'parent'],
    filters: [
      { key: 'kind', label: 'Loại' },
      { key: 'source', label: 'Nguồn' },
      { key: 'module', label: 'Module' },
    ],
    cols: [
      {
        key: 'name', label: 'Tên',
        render: (r) => (
          <>
            <strong>{r.name}</strong>
            {r.native && <> · <code>{r.native.name}</code></>}
            {r.meta && <div className="ref-sub">{r.meta.join(' · ')}</div>}
          </>
        ),
      },
      { key: 'kind', label: 'Loại' },
      {
        key: 'parent', label: 'Kế thừa',
        render: (r) => (
          <>
            {r.parent && <code>{r.parent}</code>}
            {r.interfaces?.map((i: string) => <div key={i}><code>{i}</code></div>)}
          </>
        ),
      },
      { key: 'module', label: 'Module / Plugin', render: (r) => <>{r.module}<div className="ref-sub">{SOURCE_LABEL[r.source]}</div></> },
      { key: 'file', label: 'File', render: fileCell },
      {
        key: 'features', label: 'Tính năng (C4)',
        render: (r, base) => r.features?.map((f: string) => (
          <div key={f}><a href={withBase(base, `/features/${f}/class/`)}>{f}</a></div>
        )),
      },
    ],
  },
  rpcs: {
    rows: nakama.rpcs as Row[],
    placeholder: 'Gõ tên RPC, handler hoặc file Go…',
    search: ['name', 'handler', 'file'],
    filters: [{ key: 'callers', label: 'Bên gọi' }],
    cols: [
      { key: 'name', label: 'RPC', render: (r) => <><strong>{r.name}</strong>{r.debug && <div className="ref-sub">debug</div>}</> },
      { key: 'handler', label: 'Handler', render: (r) => <code>{r.handler}</code> },
      { key: 'file', label: 'File Go', render: fileCell },
      {
        key: 'callers', label: 'Bên gọi',
        render: (r) => r.callers.length
          ? <>{r.callers.map((c: string) => CALLER_LABEL[c] || c).join(', ')}{r.refs.map((p: string) => <div key={p} className="ref-sub">{p.split('/').pop()}</div>)}</>
          : <span className="ref-sub">chưa thấy trong code C++/Dashboard</span>,
      },
    ],
  },
};

function getPath(r: Row, path: string) {
  return path.split('.').reduce((o: any, k) => (o == null ? o : o[k]), r);
}
function values(r: Row, key: string): string[] {
  const v = getPath(r, key);
  return Array.isArray(v) ? v : v == null ? [] : [String(v)];
}

const PAGE = 100;

export default function RefTable({ dataset, base = '/' }: { dataset: keyof typeof DATASETS; base?: string }) {
  const cfg = DATASETS[dataset];
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Record<string, string>>({});
  const [limit, setLimit] = useState(PAGE);

  const options = useMemo(() => Object.fromEntries(cfg.filters.map((f) => {
    const counts = new Map<string, number>();
    for (const r of cfg.rows) for (const v of values(r, f.key)) counts.set(v, (counts.get(v) || 0) + 1);
    return [f.key, [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))];
  })), [cfg]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cfg.rows.filter((r) => {
      for (const [k, v] of Object.entries(sel)) if (v && !values(r, k).includes(v)) return false;
      if (!needle) return true;
      return cfg.search.some((k) => String(getPath(r, k) ?? '').toLowerCase().includes(needle));
    }).sort((a, b) => {
      // Tên trùng khớp chính xác lên đầu.
      if (!needle) return 0;
      const ea = String(a.name).toLowerCase() === needle ? 0 : 1;
      const eb = String(b.name).toLowerCase() === needle ? 0 : 1;
      return ea - eb;
    });
  }, [cfg, q, sel]);

  const label = (key: string, v: string) =>
    key === 'source' ? SOURCE_LABEL[v] || v : key === 'callers' ? CALLER_LABEL[v] || v : v;

  return (
    <div className="ref-table not-content">
      <div className="ref-controls">
        <input
          type="search"
          value={q}
          placeholder={cfg.placeholder}
          aria-label="Tìm trong bảng"
          onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }}
        />
        {cfg.filters.map((f) => (
          <select
            key={f.key}
            aria-label={f.label}
            value={sel[f.key] || ''}
            onChange={(e) => { setSel({ ...sel, [f.key]: e.target.value }); setLimit(PAGE); }}
          >
            <option value="">{f.label}: tất cả</option>
            {options[f.key].map(([v, n]: [string, number]) => <option key={v} value={v}>{label(f.key, v)} ({n})</option>)}
          </select>
        ))}
      </div>
      <p className="ref-count" role="status">{rows.length} / {cfg.rows.length} kết quả</p>
      <div className="ref-scroll">
        <table>
          <thead><tr>{cfg.cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
          <tbody>
            {rows.slice(0, limit).map((r) => (
              <tr key={`${r.name}|${r.file}|${r.line}`}>
                {cfg.cols.map((c) => <td key={c.key}>{c.render ? c.render(r, base) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE * 3)}>Xem thêm ({rows.length - limit} dòng nữa)</button>
      )}
    </div>
  );
}
