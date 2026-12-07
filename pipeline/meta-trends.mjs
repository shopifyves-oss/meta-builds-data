// История на метата (дневни снимки) → "Какво се промени" + Tier list.
// Историята се пази в data/cache/history.json (кешира се между нощните пускания);
// ако липсва, се взима последната публикувана от CDN-а (v1/history.json).
import fs from 'node:fs';
import path from 'node:path';

const TANK = new Set([250, 581, 104, 268, 66, 73]);
const HEALER = new Set([105, 1468, 270, 65, 256, 257, 264]);
export const roleOf = (specId) => (TANK.has(specId) ? 'tank' : HEALER.has(specId) ? 'healer' : 'dps');

export const TRACKED = ['mplus', 'pvp-shuffle'];
const KEEP_DAYS = 21;
const r1 = (x) => Math.round(x * 10) / 10;

// Метрика за силата на спека: M+ → прагът на топ 5% (score); Shuffle → средният рейтинг на топ 50
export function metricOf(mode, m) {
  if (mode === 'mplus') return m.meta.cutoffScore || null;
  const top = (m.players || []).slice(0, 50).map((p) => p.value).filter(Boolean);
  return top.length >= 10 ? Math.round(top.reduce((a, b) => a + b, 0) / top.length) : null;
}

export async function loadHistory(cacheDir) {
  const file = path.join(cacheDir, 'history.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const repo = process.env.GITHUB_REPOSITORY; // owner/repo в GitHub Actions
  const base = process.env.CDN_URL || (repo ? `https://${repo.split('/')[0]}.github.io/${repo.split('/')[1]}/v1` : null);
  if (base) {
    try { const r = await fetch(`${base}/history.json`); if (r.ok) return await r.json(); } catch {}
  }
  return {};
}

export function saveHistory(cacheDir, h) {
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(path.join(cacheDir, 'history.json'), JSON.stringify(h));
}

function snapshot(mode, m) {
  const top = m.builds[0];
  return {
    d: new Date().toISOString().slice(0, 10),
    hero: Object.fromEntries(m.builds.map((b) => [b.heroTree, r1(b.pct)])),
    top: top?.heroTree,
    t: top ? Object.fromEntries(top.talents.map((t) => [`${t.id}:${t.rank}`, r1(t.pct)])) : {},
    v: metricOf(mode, m),
  };
}

// Добавя днешната снимка (заменя, ако вече има за днес) и реже старите
export function record(history, specs) {
  const today = new Date().toISOString().slice(0, 10);
  const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString().slice(0, 10);
  for (const s of Object.values(specs)) for (const mode of TRACKED) {
    const m = s.modes[mode]; if (!m?.builds?.length) continue;
    const list = ((history[s.id] ||= {})[mode] ||= []).filter((x) => x.d !== today && x.d >= cutoff);
    list.push(snapshot(mode, m));
    history[s.id][mode] = list;
  }
  return history;
}

// Сравнение с ~преди седмица (най-близката снимка на 5–10 дни; иначе най-старата поне на 1 ден)
export function changesFor(list, m, talentInfo) {
  if (!list?.length) return null;
  const now = list[list.length - 1];
  const age = (x) => (Date.parse(now.d) - Date.parse(x.d)) / 864e5;
  const older = list.filter((x) => age(x) >= 1);
  if (!older.length) return { since: null };
  const pick = older.filter((x) => age(x) >= 5 && age(x) <= 10).sort((a, b) => Math.abs(age(a) - 7) - Math.abs(age(b) - 7))[0] || older[0];
  const hero = Object.keys({ ...pick.hero, ...now.hero }).map((name) => ({
    name, pct: now.hero[name] || 0, delta: r1((now.hero[name] || 0) - (pick.hero[name] || 0)),
  })).sort((a, b) => b.pct - a.pct);
  const talents = [];
  if (pick.top === now.top) {
    for (const k of new Set([...Object.keys(pick.t), ...Object.keys(now.t)])) {
      const delta = r1((now.t[k] || 0) - (pick.t[k] || 0));
      if (Math.abs(delta) < 8) continue;
      const [id, rank] = k.split(':').map(Number);
      const info = talentInfo(id) || {};
      talents.push({ id, rank, name: info.name || `#${id}`, icon: info.icon, pct: now.t[k] || 0, delta });
    }
  }
  talents.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const score = Math.max(0, ...hero.map((h) => Math.abs(h.delta)), ...talents.map((t) => Math.abs(t.delta)));
  return {
    since: pick.d, days: Math.round(age(pick)),
    topChanged: pick.top !== now.top ? { from: pick.top, to: now.top } : undefined,
    hero, rising: talents.filter((t) => t.delta > 0).slice(0, 6), falling: talents.filter((t) => t.delta < 0).slice(0, 6),
    metric: now.v != null && pick.v != null ? { now: now.v, delta: Math.round(now.v - pick.v) } : undefined,
    score: r1(score),
  };
}

// Tier list по роля: нормализирана стойност между най-слабия и най-силния спек в ролята
export function tierList(specs, mode, history) {
  const rows = [];
  for (const s of Object.values(specs)) {
    const m = s.modes[mode]; if (!m) continue;
    const v = metricOf(mode, m); if (v == null) continue;
    const ch = s.modes[mode].changes?.metric?.delta;
    rows.push({ id: s.id, role: roleOf(s.specId), value: v, delta: ch ?? undefined, sample: m.meta.sampleSize });
  }
  const out = {};
  for (const role of ['tank', 'healer', 'dps']) {
    const rs = rows.filter((r) => r.role === role).sort((a, b) => b.value - a.value);
    if (!rs.length) continue;
    const max = rs[0].value, min = rs[rs.length - 1].value, span = Math.max(1, max - min);
    out[role] = rs.map((r) => { const n = (r.value - min) / span; return { ...r, role: undefined, tier: n >= 0.85 ? 'S' : n >= 0.6 ? 'A' : n >= 0.3 ? 'B' : 'C' }; });
  }
  return out;
}
