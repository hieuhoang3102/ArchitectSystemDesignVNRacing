#!/usr/bin/env node
// Sinh dữ liệu Reference (class/struct/interface/enum, Nakama RPC/storage) từ workspace code.
// Chỉ đọc CODE_ROOT, ghi vào src/data/reference/*.json. Chạy lại khi code thay đổi:
//   node scripts/gen-reference.mjs [CODE_ROOT]
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE_ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const CODE_ROOT = process.argv[2] || process.env.CODE_ROOT || 'D:/WS_VNRACING_EID61_DEV/PrototypeRacing';
const OUT_DIR = join(SITE_ROOT, 'src', 'data', 'reference');
const FEATURES_DIR = join(SITE_ROOT, 'src', 'content', 'docs', 'features');

// Plugin do team viết (còn lại trong Plugins/ coi là SDK bên thứ ba).
const INTERNAL_PLUGINS = new Set([
  'ChunkDownloaderCustom', 'SocialAuth', 'SimpleCarPhysics', 'Minimap', 'VNRAssetOrganizer',
  'BlueprintMerge', 'UnrealMCPython', 'NiagaraUIRenderer', 'AsyncTickPhysics', 'MathHelper',
  'CustomBackdrop', 'Vehicle_Rig_Module', 'ClickStudioIAP',
]);
const SKIP_DIRS = new Set(['Intermediate', 'Binaries', 'Saved', 'DerivedDataCache', '.git', 'node_modules', '.vs']);
const MACROS = { UCLASS: 'class', USTRUCT: 'struct', UINTERFACE: 'interface', UENUM: 'enum' };
const META_FLAGS = ['Blueprintable', 'BlueprintType', 'Abstract'];
const MACRO_LINE = /^\s*(UCLASS|USTRUCT|UINTERFACE|UENUM)\s*\(/;

const posix = (p) => p.split(sep).join('/');
const rel = (p) => posix(relative(CODE_ROOT, p));

function walk(dir, ext, out = []) {
  let entries;
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(join(dir, e.name), ext, out); }
    else if (e.name.endsWith(ext)) out.push(join(dir, e.name));
  }
  return out;
}

function readText(p) {
  const buf = readFileSync(p);
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.subarray(2).toString('utf16le');
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) return buf.subarray(3).toString('utf8');
  return buf.toString('utf8');
}

// Tách danh sách kế thừa theo dấu phẩy ở độ sâu 0 (bỏ qua template <...>).
function splitBases(s) {
  const parts = []; let depth = 0; let cur = '';
  for (const ch of s) {
    if (ch === '<' || ch === '(') depth++;
    else if (ch === '>' || ch === ')') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((b) => b.replace(/\b(public|protected|private|virtual)\b/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
}

function classify(file) {
  const r = rel(file).split('/');
  if (r[0] === 'Plugins') {
    const plugin = r[1];
    return { source: INTERNAL_PLUGINS.has(plugin) ? 'plugin-internal' : 'sdk', module: plugin };
  }
  // Source/<Target>/{Public,Private,Classes}/<Sub>/...
  const target = r[1];
  const i = r.findIndex((x, k) => k >= 2 && ['Public', 'Private', 'Classes'].includes(x));
  const sub = i >= 0 && r.length > i + 2 ? r[i + 1] : null;
  return { source: 'project', module: sub ? `${target}/${sub}` : target };
}

function parseHeader(file) {
  const text = readText(file);
  const lines = text.split(/\r?\n/);
  const found = [];
  let macroCount = 0;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(MACRO_LINE);
    if (!m) continue;
    macroCount++;
    const macro = m[1];
    // Đọc hết đối số macro (có thể nhiều dòng).
    let j = i; let args = ''; let depth = 0; let started = false; let done = false;
    for (; j < lines.length && !done; j++) {
      const ln = j === i ? lines[j].slice(lines[j].indexOf(macro) + macro.length) : lines[j];
      for (const ch of ln) {
        if (ch === '(') { depth++; started = true; if (depth === 1) continue; }
        if (ch === ')') { depth--; if (started && depth === 0) { done = true; break; } }
        if (started) args += ch;
      }
    }
    // Tìm dòng khai báo tiếp theo.
    let decl = ''; let declLine = -1;
    for (let k = j; k < Math.min(lines.length, j + 12); k++) {
      const t = lines[k].replace(/\/\/.*$/, '').trim();
      if (!t || t.startsWith('/*') || t.startsWith('*') || t.startsWith('#')) continue;
      if (/^(class|struct|enum|namespace)\b/.test(t)) {
        declLine = k; decl = t;
        for (let q = k + 1; !/[{;]/.test(decl) && q < Math.min(lines.length, k + 6); q++) decl += ' ' + lines[q].replace(/\/\/.*$/, '').trim();
        decl = decl.replace(/[{;].*$/, '').trim();
        break;
      }
    }
    if (declLine < 0) { found.push({ error: `Không tìm thấy khai báo sau ${macro} tại ${rel(file)}:${i + 1}` }); continue; }
    let name = null; let parent = null; let interfaces = [];
    if (MACROS[macro] === 'enum') {
      const em = decl.match(/^enum\s+(?:class\s+|struct\s+)?(\w+)/) || decl.match(/^namespace\s+(\w+)/);
      if (em) { name = em[1]; const ut = decl.match(/:\s*(\w+)\s*$/); if (ut) parent = ut[1]; }
    } else {
      const cm = decl.match(/^(?:class|struct)\s+(?:alignas\s*\([^)]*\)\s+)?(?:[A-Z0-9_]+_API\s+)?(\w+)(?:\s+final)?\s*(?::\s*(.+))?$/);
      if (cm) {
        name = cm[1];
        if (cm[2]) { const bases = splitBases(cm[2]); parent = bases[0] || null; interfaces = bases.slice(1).filter((b) => /^I[A-Z]\w*$/.test(b)); }
      }
    }
    if (!name) { found.push({ error: `Không đọc được tên: ${rel(file)}:${declLine + 1} → ${decl}` }); continue; }
    const meta = META_FLAGS.filter((f) => new RegExp(`\\b${f}\\b`).test(args));
    const item = { name, kind: MACROS[macro], parent, interfaces, ...classify(file), file: rel(file), line: declLine + 1, meta };
    if (macro === 'UINTERFACE' && name.startsWith('U')) {
      const iName = 'I' + name.slice(1);
      const il = lines.findIndex((l) => new RegExp(`^\\s*class\\s+(?:[A-Z0-9_]+_API\\s+)?${iName}\\b`).test(l));
      if (il >= 0) item.native = { name: iName, line: il + 1 };
    }
    found.push(item);
  }
  return { found, macroCount };
}

// ----------------------------------------------------------------------------- Types
const headerRoots = [join(CODE_ROOT, 'Source'), join(CODE_ROOT, 'Plugins')];
const headers = headerRoots.flatMap((r) => walk(r, '.h'));
const types = []; const errors = []; let macroTotal = 0;
for (const h of headers) {
  const { found, macroCount } = parseHeader(h);
  macroTotal += macroCount;
  for (const f of found) f.error ? errors.push(f.error) : types.push(f);
}

// Map sang trang C4 (Class Diagram) theo tên xuất hiện trong class.md.
const featureDocs = existsSync(FEATURES_DIR)
  ? readdirSync(FEATURES_DIR).filter((f) => existsSync(join(FEATURES_DIR, f, 'class.md')))
    .map((f) => ({ id: f, text: readFileSync(join(FEATURES_DIR, f, 'class.md'), 'utf8') }))
  : [];
for (const t of types) {
  const names = [t.name, t.native?.name].filter(Boolean);
  t.features = featureDocs.filter((d) => names.some((n) => new RegExp(`(?<![\\w])${n}(?![\\w])`).test(d.text))).map((d) => d.id);
}
types.sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file));

// ----------------------------------------------------------------------------- Nakama (Go runtime)
const GO_DIR = join(CODE_ROOT, 'Server', 'Nakama', 'go-runtime');
const goFiles = readdirSync(GO_DIR).filter((f) => f.endsWith('.go') && !f.endsWith('_test.go')).sort();
const rpcs = []; const hooks = []; const storage = []; const notify = []; const consoleRoutes = [];
let rpcSiteLiteral = 0; let rpcSiteLoop = 0;
for (const f of goFiles) {
  const lines = readText(join(GO_DIR, f)).split(/\r?\n/);
  const file = `Server/Nakama/go-runtime/${f}`;
  let inMap = false;
  lines.forEach((ln, i) => {
    const code = ln.replace(/\/\/.*$/, '');
    let m;
    if ((m = code.match(/RegisterRpc\(\s*"([^"]+)"\s*,\s*([\w.]+)/))) { rpcSiteLiteral++; rpcs.push({ name: m[1], handler: m[2], file, line: i + 1 }); }
    else if (/RegisterRpc\(\s*\w+\s*,/.test(code)) rpcSiteLoop++;
    if (/map\[string\]func\(context\.Context, runtime\.Logger/.test(code)) inMap = true;
    else if (inMap) {
      if ((m = code.match(/^\s*"([^"]+)"\s*:\s*(\w+),?\s*$/))) rpcs.push({ name: m[1], handler: m[2], file, line: i + 1 });
      else if (/^\s*}/.test(code)) inMap = false;
    }
    if ((m = code.match(/initializer\.(Register(?:Before|After)\w+|RegisterEvent\w+|RegisterMatch|RegisterConsoleHttp|RegisterMatchmakerMatched|RegisterLeaderboardReset|RegisterTournament\w+|RegisterShutdown)\(\s*([^,)]+)?/))) {
      hooks.push({ kind: m[1], target: (m[2] || '').trim(), file, line: i + 1 });
    }
    if ((m = code.match(/^\s*(\w*Collection)\s*=\s*"([^"]+)"/))) storage.push({ constant: m[1], value: m[2], file, line: i + 1 });
    if ((m = code.match(/^\s*(\w*[Nn]otify\w*)\s*=\s*(\d{3})\b/))) notify.push({ constant: m[1], code: Number(m[2]), file, line: i + 1, note: /reserved/i.test(ln) ? 'reserved' : '' });
    if ((m = code.match(/^\s*\{\s*http\.Method(\w+)\s*,\s*"([^"]+)"\s*,\s*([\w.]+)\s*\}/))) consoleRoutes.push({ method: m[1].toUpperCase(), path: m[2], handler: m[3], file, line: i + 1 });
  });
}
// Hằng tên match / console path để hiển thị target dễ đọc.
const goConsts = {};
for (const f of goFiles) for (const ln of readText(join(GO_DIR, f)).split(/\r?\n/)) {
  const m = ln.match(/^\s*(\w+)\s*=\s*"([^"]+)"/); if (m) goConsts[m[1]] = m[2];
}
for (const h of hooks) {
  if (goConsts[h.target]) h.value = goConsts[h.target];
  if (h.target.startsWith('func(')) h.target = '(hàm inline)';
}
// Console HTTP: trang + các route API, ghép prefix thật thay cho biến `path`.
const consoleHooks = hooks.filter((h) => h.kind === 'RegisterConsoleHttp');
const apiPrefix = goConsts.inboxConsoleAPIPrefix || '';
for (const r of consoleRoutes) r.path = apiPrefix + r.path;
if (goConsts.inboxConsolePagePath && consoleHooks.length) {
  const h = consoleHooks[0];
  consoleRoutes.unshift({ method: 'GET', path: goConsts.inboxConsolePagePath, handler: 'api.servePage', file: h.file, line: h.line });
}
hooks.splice(0, hooks.length, ...hooks.filter((h) => h.kind !== 'RegisterConsoleHttp'));

// Bên gọi RPC: tìm chuỗi tên RPC trong code client/DS/dashboard.
const cppFiles = walk(join(CODE_ROOT, 'Source'), '.cpp').concat(walk(join(CODE_ROOT, 'Source'), '.h'));
const cppText = cppFiles.map((p) => ({ p, t: readText(p) }));
const dashFiles = walk(join(CODE_ROOT, 'Tools', 'DailyRewardDashboard'), '.js').concat(walk(join(CODE_ROOT, 'Tools', 'DailyRewardDashboard'), '.html'));
const dashText = dashFiles.map((p) => ({ p, t: readText(p) }));
const DS_FILE = /RacingCarGameMode|MultiplayerWaitingRoomGameMode|DedicatedServer|Server\//i;
for (const r of rpcs) {
  const callers = new Set(); const refs = [];
  for (const { p, t } of cppText) if (t.includes(`"${r.name}"`)) { callers.add(DS_FILE.test(rel(p)) ? 'ds' : 'client'); refs.push(rel(p)); }
  for (const { p, t } of dashText) if (t.includes(r.name)) { callers.add('dashboard'); refs.push(rel(p)); }
  if (r.name.startsWith('inbox_admin_')) callers.add('admin');
  r.callers = [...callers].sort();
  r.refs = [...new Set(refs)].slice(0, 4);
  r.debug = /debug/.test(r.name);
}
rpcs.sort((a, b) => a.name.localeCompare(b.name));

// ----------------------------------------------------------------------------- Self-check
const fail = [...errors];
if (types.length !== macroTotal) fail.push(`Số kiểu (${types.length}) khác số macro (${macroTotal}).`);
// Đếm độc lập bằng regex trên toàn bộ header.
let indep = 0;
for (const h of headers) indep += readText(h).split(/\r?\n/).filter((l) => MACRO_LINE.test(l)).length;
if (indep !== macroTotal) fail.push(`Đếm độc lập ${indep} ≠ ${macroTotal}.`);
for (const t of types) {
  const ln = readText(join(CODE_ROOT, t.file)).split(/\r?\n/)[t.line - 1] || '';
  if (!new RegExp(`\\b${t.name}\\b`).test(ln)) fail.push(`${t.name} không có ở ${t.file}:${t.line}`);
}
const goAll = goFiles.map((f) => readText(join(GO_DIR, f))).join('\n');
const mapEntries = rpcs.length - rpcSiteLiteral;
if (rpcSiteLoop > 0 && mapEntries === 0) fail.push('Có RegisterRpc trong vòng lặp nhưng không đọc được map RPC.');
for (const r of rpcs) {
  const ln = readText(join(CODE_ROOT, r.file)).split(/\r?\n/)[r.line - 1] || '';
  if (!ln.includes(`"${r.name}"`)) fail.push(`RPC ${r.name} không có ở ${r.file}:${r.line}`);
}
const dup = rpcs.map((r) => r.name).filter((n, i, a) => a.indexOf(n) !== i);
if (dup.length) fail.push(`RPC trùng: ${[...new Set(dup)].join(', ')}`);
if (!goAll.includes('RegisterRpc')) fail.push('Không thấy RegisterRpc trong go-runtime.');

if (fail.length) {
  console.error(`gen-reference: ${fail.length} lỗi tự kiểm:`);
  for (const f of fail.slice(0, 50)) console.error('  - ' + f);
  process.exit(1);
}

// ----------------------------------------------------------------------------- Output
let changelist = null;
try {
  const out = execSync('p4 -ztag -F %change% changes -m1 //...#have', { cwd: CODE_ROOT, stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 }).toString().trim();
  if (/^\d+$/.test(out)) changelist = Number(out);
} catch { /* không có p4 thì bỏ qua */ }

const countBy = (arr, k) => arr.reduce((o, x) => ((o[x[k]] = (o[x[k]] || 0) + 1), o), {});
const meta = {
  generatedAt: new Date().toISOString(),
  changelist,
  counts: {
    types: types.length,
    byKind: countBy(types, 'kind'),
    bySource: countBy(types, 'source'),
    rpcs: rpcs.length,
    hooks: hooks.length,
    storage: storage.length,
    notify: notify.length,
    consoleRoutes: consoleRoutes.length,
  },
  modules: Object.entries(countBy(types, 'module')).sort((a, b) => b[1] - a[1]).map(([module, count]) => ({ module, count, source: types.find((t) => t.module === module).source })),
};

mkdirSync(OUT_DIR, { recursive: true });
// Bỏ trường rỗng cho JSON gọn.
const slim = types.map(({ interfaces, meta: m, features, parent, native, ...t }) => ({
  ...t,
  ...(parent ? { parent } : {}),
  ...(interfaces.length ? { interfaces } : {}),
  ...(m.length ? { meta: m } : {}),
  ...(features.length ? { features } : {}),
  ...(native ? { native } : {}),
}));
writeFileSync(join(OUT_DIR, 'types.json'), JSON.stringify(slim));
writeFileSync(join(OUT_DIR, 'rpc.json'), JSON.stringify({ rpcs, hooks, storage, notify, consoleRoutes }, null, 1));
writeFileSync(join(OUT_DIR, 'meta.json'), JSON.stringify(meta, null, 1));

console.log(`gen-reference OK — ${types.length} kiểu`, meta.counts.byKind, meta.counts.bySource);
console.log(`  RPC ${rpcs.length} (literal ${rpcSiteLiteral}, từ map ${mapEntries}), hooks ${hooks.length}, storage ${storage.length}, notify ${notify.length}, console routes ${consoleRoutes.length}`);
console.log(`  map sang C4: ${types.filter((t) => t.features.length).length} kiểu; changelist ${changelist ?? 'n/a'}`);
