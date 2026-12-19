'use strict';
/* COACH — smart food-photo nutrition app.  Single-file Node/Express server. */
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const VERSION = 'v1.5';
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const VISION_DAILY_LIMIT = parseInt(process.env.VISION_DAILY_LIMIT || '200', 10);
const MOCK_VISION = process.env.MOCK_VISION === '1';
const SESSION_DAYS = 60;

/* ------------------------------------------------------------------ store
   One document store, two backends: Postgres when DATABASE_URL is set,
   JSON files in DATA_DIR otherwise. Collections: users, families, profiles,
   meals, sessions, meta.                                                */
async function openStore() {
  if (process.env.DATABASE_URL) return pgStore(process.env.DATABASE_URL);
  return fileStore(DATA_DIR);
}

function pgStore(url) {
  const { Pool } = require('pg');
  const needSsl = /sslmode=require/i.test(url) || process.env.PGSSL === '1';
  const pool = new Pool({ connectionString: url, ssl: needSsl ? { rejectUnauthorized: false } : undefined });
  pool.on('error', (e) => console.error('[pg] idle error', e.message));
  const ready = pool.query(
    'CREATE TABLE IF NOT EXISTS docs (name text NOT NULL, id text NOT NULL, data jsonb NOT NULL, PRIMARY KEY (name, id))'
  ).then(() => pool.query('CREATE INDEX IF NOT EXISTS docs_name_idx ON docs (name)'));
  return {
    kind: 'postgres',
    async get(name, id) {
      await ready;
      const r = await pool.query('SELECT data FROM docs WHERE name=$1 AND id=$2', [name, id]);
      return r.rows[0] ? r.rows[0].data : null;
    },
    async put(name, id, data) {
      await ready;
      await pool.query(
        'INSERT INTO docs (name,id,data) VALUES ($1,$2,$3::jsonb) ON CONFLICT (name,id) DO UPDATE SET data=EXCLUDED.data',
        [name, id, JSON.stringify(data)]
      );
      return data;
    },
    async del(name, id) {
      await ready;
      await pool.query('DELETE FROM docs WHERE name=$1 AND id=$2', [name, id]);
    },
    async find(name, eq, opts = {}) {
      await ready;
      const where = ['name=$1'];
      const vals = [name];
      if (eq && Object.keys(eq).length) { vals.push(JSON.stringify(eq)); where.push('data @> $' + vals.length + '::jsonb'); }
      if (opts.gte) { vals.push(opts.gte.value); where.push("(data->>'" + opts.gte.field + "') >= $" + vals.length); }
      if (opts.lte) { vals.push(opts.lte.value); where.push("(data->>'" + opts.lte.field + "') <= $" + vals.length); }
      let sql = 'SELECT data FROM docs WHERE ' + where.join(' AND ');
      if (opts.orderBy) sql += " ORDER BY (data->>'" + opts.orderBy + "') " + (opts.desc ? 'DESC' : 'ASC');
      if (opts.limit) sql += ' LIMIT ' + parseInt(opts.limit, 10);
      const r = await pool.query(sql, vals);
      return r.rows.map((x) => x.data);
    },
    async count(name, eq) {
      await ready;
      const r = await pool.query('SELECT count(*)::int AS n FROM docs WHERE name=$1 AND data @> $2::jsonb', [name, JSON.stringify(eq || {})]);
      return r.rows[0].n;
    },
    close() { return pool.end(); },
  };
}

function fileStore(dir) {
  const cache = new Map();
  const file = (name) => path.join(dir, name + '.json');
  function load(name) {
    if (cache.has(name)) return cache.get(name);
    let data = {};
    try { data = JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch (e) { data = {}; }
    cache.set(name, data);
    return data;
  }
  function flush(name) {
    fs.mkdirSync(dir, { recursive: true });
    const tmp = file(name) + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(load(name)));
    fs.renameSync(tmp, file(name));
  }
  function match(doc, eq) {
    if (!eq) return true;
    return Object.keys(eq).every((k) => doc[k] === eq[k]);
  }
  return {
    kind: 'file',
    async get(name, id) { const c = load(name); return c[id] || null; },
    async put(name, id, data) { load(name)[id] = data; flush(name); return data; },
    async del(name, id) { const c = load(name); delete c[id]; flush(name); },
    async find(name, eq, opts = {}) {
      let rows = Object.values(load(name)).filter((d) => match(d, eq));
      if (opts.gte) rows = rows.filter((d) => String(d[opts.gte.field]) >= String(opts.gte.value));
      if (opts.lte) rows = rows.filter((d) => String(d[opts.lte.field]) <= String(opts.lte.value));
      if (opts.orderBy) {
        rows.sort((a, b) => String(a[opts.orderBy]).localeCompare(String(b[opts.orderBy])));
        if (opts.desc) rows.reverse();
      }
      if (opts.limit) rows = rows.slice(0, opts.limit);
      return rows;
    },
    async count(name, eq) { return Object.values(load(name)).filter((d) => match(d, eq)).length; },
    close() { return Promise.resolve(); },
  };
}

/* --------------------------------------------------------------- helpers */
const norm = (s) => String(s == null ? '' : s)
  .toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^a-z0-9\u0621-\u064A\s]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const today = (tz = 0) => new Date(Date.now() + tz * 3600e3).toISOString().slice(0, 10);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return salt + ':' + hash;
}
function checkPassword(password, stored) {
  try {
    const [salt, hash] = String(stored).split(':');
    const calc = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), calc);
  } catch (e) { return false; }
}
const newId = () => crypto.randomUUID();
const newToken = () => crypto.randomBytes(32).toString('hex');
const round1 = (n) => Math.round(Number(n || 0) * 10) / 10;

function publicUser(u) { return { id: u.id, username: u.username, name: u.name, familyId: u.familyId, role: u.role }; }
function publicProfile(p) {
  return {
    id: p.id, name: p.name, sex: p.sex, age: p.age, heightCm: p.heightCm, weightKg: p.weightKg,
    activity: p.activity, goalKcal: p.goalKcal, isOwner: !!p.isOwner, color: p.color, createdAt: p.createdAt,
  };
}

/* Daily calorie/macro target. Mifflin-St Jeor when we have the numbers. */
const ACTIVITY = { low: 1.2, light: 1.375, medium: 1.55, high: 1.725 };
function goalsFor(p) {
  let kcal = Number(p.goalKcal) || 0;
  if (!kcal && p.weightKg && p.heightCm && p.age) {
    const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'female' ? -161 : 5);
    kcal = bmr * (ACTIVITY[p.activity] || 1.375);
  }
  if (!kcal) kcal = 2000;
  kcal = Math.round(kcal / 10) * 10;
  const protein = Math.round((kcal * 0.25) / 4);
  const carbs = Math.round((kcal * 0.45) / 4);
  const fat = Math.round((kcal * 0.30) / 9);
  return { kcal, protein, carbs, fat, water: 8 };
}

/* ------------------------------------------------------------ food table */
let FOODS = [];
try { FOODS = JSON.parse(fs.readFileSync(path.join(__dirname, 'foods.json'), 'utf8')); } catch (e) { console.error('[foods] load failed:', e.message); }
const FOOD_INDEX = FOODS.map((f) => ({ f, keys: [f.id, ...(f.ar || []), ...(f.en || [])].map(norm) }));

function searchFoods(q, limit = 20) {
  const n = norm(q);
  if (!n) return FOODS.slice(0, limit);
  const scored = [];
  for (const item of FOOD_INDEX) {
    let best = 0;
    for (const k of item.keys) {
      if (!k) continue;
      if (k === n) best = Math.max(best, 100);
      else if (k.startsWith(n) || n.startsWith(k)) best = Math.max(best, 80);
      else if (k.includes(n)) best = Math.max(best, 60);
      else {
        const parts = n.split(' ').filter(Boolean);
        const hit = parts.filter((p) => p.length > 2 && k.includes(p)).length;
        if (hit) best = Math.max(best, 30 + (hit / parts.length) * 20);
      }
    }
    if (best > 0) scored.push([best, item.f]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  return scored.slice(0, limit).map((x) => x[1]);
}

function matchFood(nameAr, nameEn) {
  const cands = [nameAr, nameEn].filter(Boolean);
  let best = null, bestScore = 0;
  for (const c of cands) {
    const hits = searchFoods(c, 3);
    if (!hits.length) continue;
    const n = norm(c);
    const first = hits[0];
    const keys = [first.id, ...(first.ar || []), ...(first.en || [])].map(norm);
    const exact = keys.some((k) => k === n);
    const starts = keys.some((k) => k && (k.startsWith(n) || n.startsWith(k)));
    const score = exact ? 100 : starts ? 80 : 50;
    if (score > bestScore) { best = first; bestScore = score; }
  }
  return bestScore >= 50 ? best : null;
}

const EMPTY = { kcal: 0, p: 0, c: 0, f: 0, fib: 0, sug: 0, sat: 0, na: 0, k: 0, ca: 0, fe: 0, mg: 0, zn: 0, va: 0, vc: 0, vd: 0, b12: 0 };
function scalePer100(per100, grams) {
  const g = Number(grams) || 0;
  const out = {};
  for (const k of Object.keys(EMPTY)) out[k] = round1((Number(per100[k]) || 0) * g / 100);
  return out;
}
function sumTotals(items) {
  const t = {};
  for (const k of Object.keys(EMPTY)) t[k] = 0;
  for (const it of items) for (const k of Object.keys(EMPTY)) t[k] += Number(it.totals && it.totals[k]) || 0;
  for (const k of Object.keys(t)) t[k] = round1(t[k]);
  return t;
}

/* ----------------------------------------------------------------- vision */
const VISION_PROMPT = `You are a nutrition assistant. Look at the food photo and identify what is on the plate.
Rules:
- Identify each distinct food component (main dish, side, bread, sauce, drink, fruit...). Be specific and use everyday Egyptian/Arabic food names when the dish looks Middle Eastern.
- Estimate the visible portion weight in grams for each component as served.
- Give your own nutrition estimate per 100 g for each component (calories and macros are required, micronutrients optional).
- Return ONLY valid JSON, no markdown, with this exact shape:
{"dish_ar":"اسم الطبق","dish_en":"dish name","confidence":0.0,"items":[{"name_ar":"","name_en":"","grams":0,"confidence":0.0,"per100":{"kcal":0,"p":0,"c":0,"f":0,"fib":0,"sug":0,"sat":0,"na":0,"k":0,"ca":0,"fe":0,"mg":0,"zn":0,"va":0,"vc":0,"vd":0,"b12":0}}]}
- per100 units: kcal, protein/carbs/fat/fiber/sugar/saturated fat in g, sodium/potassium/calcium/iron/magnesium/zinc in mg, vitamin A in µg, vitamin C in mg, vitamin D in µg, vitamin B12 in µg.
- If the image is not food, return {"dish_ar":"","dish_en":"","confidence":0,"items":[]}.`;

/* --------------------------------------------------- vision provider chain
   Free tiers only. Order: Google Gemini, Groq, OpenRouter. A provider that
   reports a quota error is skipped for the rest of the day, and the next one
   takes the request. When every provider is out, the app says "try later"
   instead of spending money.                                          */
const int = (v, d) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; };
const PROVIDERS = [];
(function initProviders() {
  const g = process.env.GEMINI_API_KEY;
  if (g) PROVIDERS.push({ name: 'google', kind: 'gemini', key: g, model: process.env.GEMINI_MODEL || 'gemini-2.5-flash', cap: int(process.env.GEMINI_DAILY_LIMIT, 180) });
  const q = process.env.GROQ_API_KEY;
  if (q) PROVIDERS.push({ name: 'groq', kind: 'openai', key: q, base: process.env.GROQ_BASE || 'https://api.groq.com/openai/v1/chat/completions', model: process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct', cap: int(process.env.GROQ_DAILY_LIMIT, 400) });
  const o = process.env.OPENROUTER_API_KEY;
  if (o) PROVIDERS.push({ name: 'openrouter', kind: 'openai', key: o, base: process.env.OPENROUTER_BASE || 'https://openrouter.ai/api/v1/chat/completions', model: process.env.OPENROUTER_VISION_MODEL || 'google/gemini-2.0-flash-exp:free', cap: int(process.env.OPENROUTER_DAILY_LIMIT, 40) });
})();

async function providerCount(name) {
  const doc = await store.get('meta', 'vision:' + name + ':' + today());
  return (doc && doc.count) || 0;
}
async function providerBump(name) {
  const id = 'vision:' + name + ':' + today();
  const doc = (await store.get('meta', id)) || { count: 0 };
  await store.put('meta', id, { count: doc.count + 1, updatedAt: new Date().toISOString() });
}
async function providerExhausted(name) {
  return !!(await store.get('meta', 'vision-exhausted:' + name + ':' + today()));
}
async function markExhausted(name) {
  await store.put('meta', 'vision-exhausted:' + name + ':' + today(), { at: new Date().toISOString() });
}
/* A 429 is often a per-minute limit, so the provider rests for a few minutes
   instead of being written off for the whole day. */
async function providerCooling(name) {
  const doc = await store.get('meta', 'vision-cool:' + name);
  return !!(doc && doc.until && Date.parse(doc.until) > Date.now());
}
async function markCooling(name, minutes) {
  await store.put('meta', 'vision-cool:' + name, { until: new Date(Date.now() + minutes * 60e3).toISOString() });
}

async function callProvider(p, mime, b64) {
  if (p.kind === 'gemini') {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(p.model) + ':generateContent?key=' + encodeURIComponent(p.key);
    const body = {
      contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mime, data: b64 } }, { text: VISION_PROMPT }] }],
      generationConfig: { temperature: 0.15, maxOutputTokens: 2048, responseMimeType: 'application/json' },
    };
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const text = await res.text();
    if (!res.ok) { const e = new Error('provider_' + res.status); e.status = res.status; e.detail = text.slice(0, 300); throw e; }
    const data = JSON.parse(text);
    const cand = (data.candidates || [])[0] || {};
    return (((cand.content || {}).parts) || []).map((x) => x.text || '').join('');
  }
  const body = {
    model: p.model,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: VISION_PROMPT },
        { type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + b64 } },
      ],
    }],
    temperature: 0.15,
    max_tokens: 2048,
    response_format: { type: 'json_object' },
  };
  const res = await fetch(p.base, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + p.key }, body: JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) { const e = new Error('provider_' + res.status); e.status = res.status; e.detail = text.slice(0, 300); throw e; }
  const data = JSON.parse(text);
  const msg = (((data.choices || [])[0] || {}).message || {});
  return typeof msg.content === 'string' ? msg.content : ((msg.content || []).map((c) => c.text || '').join(''));
}

async function analyzeImage(mime, b64) {
  if (MOCK_VISION) return { parsed: mockAnalysis(), provider: 'mock' };
  if (!PROVIDERS.length) { const e = new Error('no_vision_key'); e.code = 'no_vision_key'; throw e; }
  const tried = [];
  for (const p of PROVIDERS) {
    if (await providerExhausted(p.name)) { tried.push(p.name + ':exhausted'); continue; }
    if (await providerCooling(p.name)) { tried.push(p.name + ':cooling'); continue; }
    const used = await providerCount(p.name);
    if (used >= p.cap) { await markExhausted(p.name); tried.push(p.name + ':cap'); continue; }
    try {
      const text = await callProvider(p, mime, b64);
      const parsed = parseJsonLoose(text);
      if (!parsed) { tried.push(p.name + ':badjson'); continue; }
      await providerBump(p.name);
      return { parsed, provider: p.name };
    } catch (err) {
      if (err.status === 429) { await markCooling(p.name, int(process.env.PROVIDER_COOLDOWN_MINUTES, 10)); tried.push(p.name + ':ratelimit'); }
      else if ([401, 402, 403].includes(err.status)) { await markExhausted(p.name); tried.push(p.name + ':quota'); }
      else tried.push(p.name + ':' + (err.status || err.message));
    }
  }
  const anyQuota = tried.some((x) => x.endsWith(':quota') || x.endsWith(':cap') || x.endsWith(':exhausted') || x.endsWith(':ratelimit') || x.endsWith(':cooling'));
  const e = new Error(anyQuota ? 'quota_daily' : 'analysis_failed');
  e.code = anyQuota ? 'quota_daily' : 'analysis_failed';
  e.detail = tried.join(',');
  throw e;
}

async function quotaSummary() {
  const providers = [];
  let used = 0, total = 0;
  for (const p of PROVIDERS) {
    const u = await providerCount(p.name);
    providers.push({ name: p.name, used: u, cap: p.cap });
    used += u; total += p.cap;
  }
  const limit = int(process.env.VISION_DAILY_LIMIT, total || 0);
  return { used, limit, providers };
}

function parseJsonLoose(text) {
  if (!text) return null;
  const cleaned = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return JSON.parse(cleaned); } catch (e) {}
  const a = cleaned.indexOf('{'), b = cleaned.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(cleaned.slice(a, b + 1)); } catch (e) {} }
  return null;
}

function mockAnalysis() {
  return {
    dish_ar: 'طبق دجاج مشوي مع أرز وسلطة',
    dish_en: 'Grilled chicken with rice and salad',
    confidence: 0.86,
    items: [
      { name_ar: 'فراخ مشوية', name_en: 'grilled chicken', grams: 150, confidence: 0.9, per100: { kcal: 165, p: 31, c: 0, f: 3.6, fib: 0, sug: 0, sat: 1, na: 74, k: 256, ca: 15, fe: 1, mg: 29, zn: 1, va: 6, vc: 0, vd: 0.1, b12: 0.3 } },
      { name_ar: 'أرز أبيض مطبوخ', name_en: 'white rice cooked', grams: 200, confidence: 0.85, per100: { kcal: 130, p: 2.7, c: 28, f: 0.3, fib: 0.4, sug: 0.1, sat: 0.1, na: 1, k: 35, ca: 10, fe: 0.2, mg: 12, zn: 0.5, va: 0, vc: 0, vd: 0, b12: 0 } },
      { name_ar: 'سلطة خضراء', name_en: 'green salad', grams: 120, confidence: 0.7, per100: { kcal: 25, p: 1.2, c: 4, f: 0.4, fib: 1.6, sug: 1.8, sat: 0.1, na: 15, k: 220, ca: 30, fe: 0.8, mg: 12, zn: 0.2, va: 120, vc: 12, vd: 0, b12: 0 } },
    ],
  };
}

function enrichItems(rawItems) {
  const items = [];
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 12) : [];
  for (const raw of list) {
    const nameAr = String(raw.name_ar || raw.name || '').trim().slice(0, 80);
    const nameEn = String(raw.name_en || '').trim().slice(0, 80);
    if (!nameAr && !nameEn) continue;
    const grams = Math.max(1, Math.min(3000, Math.round(Number(raw.grams) || 100)));
    const dbFood = matchFood(nameAr, nameEn);
    const aiPer100 = {};
    for (const k of Object.keys(EMPTY)) aiPer100[k] = Math.max(0, Number((raw.per100 || {})[k]) || 0);
    const per100 = dbFood ? Object.assign({}, EMPTY, dbFood.per100) : aiPer100;
    items.push({
      foodId: dbFood ? dbFood.id : null,
      name: nameAr || nameEn,
      nameEn: nameEn || nameAr,
      grams,
      source: dbFood ? 'db' : 'ai',
      confidence: Number(raw.confidence) || 0,
      per100,
      totals: scalePer100(per100, grams),
    });
  }
  return items;
}

/* ------------------------------------------------------- Open Food Facts
   Free and unlimited (no key). Used for barcodes and branded-product search,
   so there is always a free path even when the AI quota is used up.      */
const OFF_UA = 'COACH/1.0 (personal nutrition app)';
const offCache = new Map();
const OFF_FIELDS = 'code,product_name,product_name_ar,product_name_en,brands,nutriments,quantity,serving_size,image_front_small_url';

function mapOffProduct(p) {
  if (!p || (!p.product_name && !p.product_name_ar)) return null;
  const n = p.nutriments || {};
  const num = (k) => { const v = Number(n[k]); return Number.isFinite(v) ? v : 0; };
  let kcal = num('energy-kcal_100g');
  if (!kcal && num('energy_100g')) kcal = num('energy_100g') / 4.184;
  const per100 = {
    kcal: Math.round(kcal), p: round1(num('proteins_100g')), c: round1(num('carbohydrates_100g')), f: round1(num('fat_100g')),
    fib: round1(num('fiber_100g')), sug: round1(num('sugars_100g')), sat: round1(num('saturated-fat_100g')),
    na: Math.round(num('sodium_100g') * 1000), k: Math.round(num('potassium_100g') * 1000),
    ca: Math.round(num('calcium_100g') * 1000), fe: Math.round(num('iron_100g') * 1000),
    mg: Math.round(num('magnesium_100g') * 1000), zn: Math.round(num('zinc_100g') * 1000),
    va: Math.round(num('vitamin-a_100g') * 1e6), vc: Math.round(num('vitamin-c_100g') * 1000),
    vd: round1(num('vitamin-d_100g') * 1e6), b12: round1(num('vitamin-b12_100g') * 1e6),
  };
  const tidy = (t) => String(t || '').replace(/([A-Za-z0-9])([\u0600-\u06FF])/g, '$1 $2').replace(/([\u0600-\u06FF])([A-Za-z0-9])/g, '$1 $2').replace(/\s+/g, ' ').trim();
  return {
    id: 'off:' + (p.code || ''),
    ar: tidy(p.product_name_ar || p.product_name),
    en: tidy(p.product_name_en || p.product_name),
    brand: (function () {
      const raw = Array.isArray(p.brands) ? p.brands : String(p.brands || '').split(',');
      const clean = raw.map((x) => String(x).trim()).filter((x) => x && !/^xx:/i.test(x));
      return Array.from(new Set(clean)).join(', ');
    })(),
    barcode: p.code || '',
    quantity: p.quantity || null,
    image: p.image_front_small_url || null,
    source: 'off',
    per100,
  };
}

async function offFetch(url) {
  const res = await fetch(url, { headers: { 'User-Agent': OFF_UA, Accept: 'application/json' } });
  if (!res.ok) { const e = new Error('off_http_' + res.status); e.status = res.status; throw e; }
  return res.json();
}

async function offSearch(q) {
  const key = 'q:' + q.toLowerCase();
  const hit = offCache.get(key);
  if (hit && Date.now() - hit.t < 10 * 60e3) return hit.v;
  const fields = 'code,product_name,product_name_ar,product_name_en,brands,nutriments,quantity,serving_size,image_front_small_url';
  let products = [];
  try {
    const data = await offFetch('https://search.openfoodfacts.org/search?q=' + encodeURIComponent(q) + '&page_size=12&fields=' + fields);
    products = (data.hits || []).map(mapOffProduct);
  } catch (e) {
    try {
      const data = await offFetch('https://world.openfoodfacts.org/cgi/search.pl?search_terms=' + encodeURIComponent(q) +
        '&search_simple=1&action=process&json=1&page_size=8&fields=' + fields);
      products = (data.products || []).map(mapOffProduct);
    } catch (e2) { products = []; }
  }
  const v = products.filter((x) => x && x.per100.kcal > 0).slice(0, 8);
  offCache.set(key, { t: Date.now(), v });
  return v;
}

async function offBarcode(code) {
  const url = 'https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=' + OFF_FIELDS;
  const data = await offFetch(url);
  if (Number(data.status) !== 1 || !data.product) return null;
  return mapOffProduct(data.product);
}

/* ------------------------------------------------------------------- app */
const app = express();
/* wait for the store before serving any request (serverless boot) */
app.use((req, res, next) => {
  const r = app.locals.ready;
  if (!r) return next();
  r.then(() => next()).catch(next);
});
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

let store;
const fail = (res, status, code, detail) => res.status(status).json({ error: code, detail: detail || undefined });

async function auth(req, res, next) {
  try {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!token) return fail(res, 401, 'unauthorized');
    const s = await store.get('sessions', token);
    if (!s || (s.expiresAt && Date.parse(s.expiresAt) < Date.now())) return fail(res, 401, 'unauthorized');
    const u = await store.get('users', s.userId);
    if (!u) return fail(res, 401, 'unauthorized');
    req.user = u;
    req.token = token;
    next();
  } catch (e) { next(e); }
}

async function newSession(userId) {
  const token = newToken();
  await store.put('sessions', token, { userId, createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5).toISOString() });
  return token;
}

async function familyProfiles(familyId) {
  const rows = await store.find('profiles', { familyId });
  rows.sort((a, b) => (a.isOwner === b.isOwner ? String(a.createdAt).localeCompare(String(b.createdAt)) : a.isOwner ? -1 : 1));
  return rows;
}

async function quotaCheck(kind, limit) {
  const key = kind + ':' + today();
  const cur = (await store.get('meta', key)) || { count: 0 };
  return { used: cur.count, limit, key, allowed: cur.count < limit };
}
async function quotaBump(key) {
  const cur = (await store.get('meta', key)) || { count: 0 };
  await store.put('meta', key, { count: cur.count + 1, updatedAt: new Date().toISOString() });
}

app.get('/health', (req, res) => {
  res.json({ ok: true, app: 'coach', version: VERSION, storage: store ? store.kind : 'starting', vision: MOCK_VISION ? 'mock' : PROVIDERS.map((p) => p.name) });
});

app.get('/api/version', (req, res) => {
  res.json({
    version: VERSION,
    vision: MOCK_VISION ? 'mock' : (PROVIDERS.map((p) => p.name).join(',') || 'none'),
    providers: PROVIDERS.map((p) => ({ name: p.name, model: p.model, cap: p.cap })),
    mock: MOCK_VISION, storage: store.kind, barcode: true, openfoodfacts: true,
  });
});

/* ------------------------------------------------------------------ auth */
app.post('/api/auth/register', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim();
    const password = String(req.body.password || '');
    const name = String(req.body.name || '').trim() || username;
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username)) return fail(res, 400, 'bad_username');
    if (password.length < 6) return fail(res, 400, 'weak_password');
    const exists = await store.find('users', { usernameLower: username.toLowerCase() }, { limit: 1 });
    if (exists.length) return fail(res, 409, 'username_taken');
    const now = new Date().toISOString();
    const familyId = newId();
    const userId = newId();
    await store.put('families', familyId, { id: familyId, name: 'أسرة ' + name, ownerUserId: userId, createdAt: now });
    const user = { id: userId, username, usernameLower: username.toLowerCase(), passwordHash: hashPassword(password), name, familyId, role: 'owner', createdAt: now };
    await store.put('users', userId, user);
    const profileId = newId();
    await store.put('profiles', profileId, { id: profileId, familyId, name, isOwner: true, sex: 'male', age: null, heightCm: null, weightKg: null, activity: 'light', goalKcal: null, color: '#16865F', createdAt: now });
    const token = await newSession(userId);
    res.json({ token, user: publicUser(user) });
  } catch (e) { next(e); }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const rows = await store.find('users', { usernameLower: username }, { limit: 1 });
    if (!rows.length || !checkPassword(password, rows[0].passwordHash)) return fail(res, 401, 'bad_login');
    const token = await newSession(rows[0].id);
    res.json({ token, user: publicUser(rows[0]) });
  } catch (e) { next(e); }
});

app.post('/api/auth/logout', auth, async (req, res, next) => {
  try { await store.del('sessions', req.token); res.json({ ok: true }); } catch (e) { next(e); }
});

app.get('/api/me', auth, async (req, res, next) => {
  try {
    const family = await store.get('families', req.user.familyId);
    const profiles = await familyProfiles(req.user.familyId);
    res.json({
      user: publicUser(req.user),
      family: family ? { id: family.id, name: family.name } : null,
      profiles: profiles.map(publicProfile),
      goals: Object.fromEntries(profiles.map((p) => [p.id, goalsFor(p)])),
      version: VERSION,
      visionReady: !!GEMINI_API_KEY || MOCK_VISION,
    });
  } catch (e) { next(e); }
});

/* -------------------------------------------------------------- profiles */
app.post('/api/profiles', auth, async (req, res, next) => {
  try {
    const count = await store.count('profiles', { familyId: req.user.familyId });
    if (count >= 10) return fail(res, 400, 'too_many_profiles');
    const name = String(req.body.name || '').trim().slice(0, 40);
    if (!name) return fail(res, 400, 'name_required');
    const p = {
      id: newId(), familyId: req.user.familyId, name, isOwner: false,
      sex: req.body.sex === 'female' ? 'female' : 'male',
      age: Number(req.body.age) || null, heightCm: Number(req.body.heightCm) || null,
      weightKg: Number(req.body.weightKg) || null,
      activity: ACTIVITY[req.body.activity] ? req.body.activity : 'light',
      goalKcal: Number(req.body.goalKcal) || null,
      color: ['#16865F', '#39C978', '#0F766E', '#7C6CF0', '#E4892B', '#D4506E'][count % 6],
      createdAt: new Date().toISOString(),
    };
    await store.put('profiles', p.id, p);
    res.json({ profile: publicProfile(p), goals: goalsFor(p) });
  } catch (e) { next(e); }
});

app.patch('/api/profiles/:id', auth, async (req, res, next) => {
  try {
    const p = await store.get('profiles', req.params.id);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'not_found');
    for (const k of ['name', 'sex', 'age', 'heightCm', 'weightKg', 'activity', 'goalKcal']) {
      if (req.body[k] === undefined) continue;
      if (k === 'name') p.name = String(req.body.name).trim().slice(0, 40) || p.name;
      else if (k === 'sex') p.sex = req.body.sex === 'female' ? 'female' : 'male';
      else if (k === 'activity') p.activity = ACTIVITY[req.body.activity] ? req.body.activity : p.activity;
      else p[k] = Number(req.body[k]) || null;
    }
    await store.put('profiles', p.id, p);
    res.json({ profile: publicProfile(p), goals: goalsFor(p) });
  } catch (e) { next(e); }
});

app.delete('/api/profiles/:id', auth, async (req, res, next) => {
  try {
    if (req.user.role !== 'owner') return fail(res, 403, 'owner_only');
    const p = await store.get('profiles', req.params.id);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'not_found');
    if (p.isOwner) return fail(res, 400, 'cannot_delete_owner');
    await store.del('profiles', p.id);
    const meals = await store.find('meals', { profileId: p.id });
    for (const m of meals) await store.del('meals', m.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

/* ----------------------------------------------------------------- foods */
app.get('/api/foods', auth, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const local = searchFoods(q, limit).map((f) => ({ id: f.id, ar: (f.ar || [])[0] || f.id, en: (f.en || [])[0] || f.id, per100: f.per100, source: 'db' }));
    let products = [];
    if (q.length >= 3) {
      try { products = await offSearch(q); } catch (e) { products = []; }
    }
    res.json({ foods: local, products });
  } catch (e) { next(e); }
});

app.get('/api/barcode/:code', auth, async (req, res, next) => {
  try {
    const code = String(req.params.code || '').replace(/\D/g, '');
    if (code.length < 8 || code.length > 14) return fail(res, 400, 'bad_barcode');
    let item = null;
    try { item = await offBarcode(code); }
    catch (e) { return fail(res, 502, 'off_unavailable'); }
    if (!item) return fail(res, 404, 'product_not_found');
    res.json({ item });
  } catch (e) { next(e); }
});

/* --------------------------------------------------------------- analyze */
app.post('/api/analyze', auth, async (req, res, next) => {
  try {
    if (!MOCK_VISION && !PROVIDERS.length) return fail(res, 503, 'no_vision_key');
    const image = String(req.body.image || '');
    const m = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
    if (!m) return fail(res, 400, 'bad_image');
    const bytes = Math.floor(m[2].length * 0.75);
    if (bytes > 8 * 1024 * 1024) return fail(res, 413, 'image_too_big');
    let out;
    try {
      out = await analyzeImage(m[1], m[2]);
    } catch (e) {
      if (e.code === 'quota_daily') return fail(res, 429, 'quota_daily', e.detail);
      if (e.code === 'no_vision_key') return fail(res, 503, 'no_vision_key');
      return fail(res, 502, 'analysis_failed', e.detail);
    }
    const items = enrichItems(out.parsed.items);
    if (!items.length) return fail(res, 422, 'no_food_found');
    res.json({
      dish: { ar: String(out.parsed.dish_ar || '').slice(0, 80), en: String(out.parsed.dish_en || '').slice(0, 80), confidence: Number(out.parsed.confidence) || 0 },
      items,
      totals: sumTotals(items),
      provider: out.provider,
      quota: await quotaSummary(),
    });
  } catch (e) { next(e); }
});

app.get('/api/quota', auth, async (req, res, next) => {
  try { res.json(await quotaSummary()); } catch (e) { next(e); }
});

/* ----------------------------------------------------------------- meals */
function cleanItems(raw) {
  const out = [];
  const list = Array.isArray(raw) ? raw.slice(0, 15) : [];
  for (const it of list) {
    const grams = Math.max(1, Math.min(5000, Math.round(Number(it.grams) || 0)));
    if (!grams) continue;
    const name = String(it.name || '').trim().slice(0, 80);
    if (!name) continue;
    const dbFood = it.foodId ? FOODS.find((f) => f.id === it.foodId) : matchFood(name, String(it.nameEn || ''));
    const per100 = dbFood ? Object.assign({}, EMPTY, dbFood.per100) : Object.assign({}, EMPTY, it.per100 || {});
    out.push({
      foodId: dbFood ? dbFood.id : null,
      name,
      nameEn: String(it.nameEn || (dbFood && (dbFood.en || [])[0]) || name).slice(0, 80),
      grams,
      source: dbFood ? 'db' : 'ai',
      per100,
      totals: scalePer100(per100, grams),
    });
  }
  return out;
}

app.post('/api/meals', auth, async (req, res, next) => {
  try {
    const profileId = String(req.body.profileId || '');
    const p = await store.get('profiles', profileId);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'profile_not_found');
    const items = cleanItems(req.body.items);
    if (!items.length) return fail(res, 400, 'no_items');
    const mealType = ['breakfast', 'lunch', 'dinner', 'snack'].includes(req.body.mealType) ? req.body.mealType : 'lunch';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.date)) ? req.body.date : today();
    const meal = {
      id: newId(), familyId: req.user.familyId, profileId, date, mealType,
      dishName: String(req.body.dishName || '').slice(0, 120) || null,
      items, totals: sumTotals(items), createdBy: req.user.id, createdAt: new Date().toISOString(),
    };
    await store.put('meals', meal.id, meal);
    res.json({ meal });
  } catch (e) { next(e); }
});

app.patch('/api/meals/:id', auth, async (req, res, next) => {
  try {
    const meal = await store.get('meals', req.params.id);
    if (!meal || meal.familyId !== req.user.familyId) return fail(res, 404, 'not_found');
    if (req.body.items) {
      const items = cleanItems(req.body.items);
      if (!items.length) return fail(res, 400, 'no_items');
      meal.items = items;
      meal.totals = sumTotals(items);
    }
    if (['breakfast', 'lunch', 'dinner', 'snack'].includes(req.body.mealType)) meal.mealType = req.body.mealType;
    if (typeof req.body.dishName === 'string') meal.dishName = req.body.dishName.slice(0, 120);
    await store.put('meals', meal.id, meal);
    res.json({ meal });
  } catch (e) { next(e); }
});

app.delete('/api/meals/:id', auth, async (req, res, next) => {
  try {
    const meal = await store.get('meals', req.params.id);
    if (!meal || meal.familyId !== req.user.familyId) return fail(res, 404, 'not_found');
    await store.del('meals', meal.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.get('/api/meals', auth, async (req, res, next) => {
  try {
    const profileId = String(req.query.profileId || '');
    const p = await store.get('profiles', profileId);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'profile_not_found');
    const from = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.from)) ? req.query.from : today();
    const to = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.to)) ? req.query.to : from;
    const rows = await store.find('meals', { profileId }, { gte: { field: 'date', value: from }, lte: { field: 'date', value: to }, orderBy: 'createdAt', desc: true, limit: 200 });
    res.json({ meals: rows });
  } catch (e) { next(e); }
});

app.post('/api/water', auth, async (req, res, next) => {
  try {
    const profileId = String(req.body.profileId || '');
    const p = await store.get('profiles', profileId);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'profile_not_found');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.date)) ? req.body.date : today();
    const id = profileId + ':' + date;
    const cur = (await store.get('water', id)) || { id, profileId, date, cups: 0 };
    cur.cups = Math.max(0, Math.min(20, Number(req.body.cups != null ? req.body.cups : cur.cups + 1)));
    cur.updatedAt = new Date().toISOString();
    await store.put('water', id, cur);
    res.json({ water: cur });
  } catch (e) { next(e); }
});

app.get('/api/day', auth, async (req, res, next) => {
  try {
    const profileId = String(req.query.profileId || '');
    const p = await store.get('profiles', profileId);
    if (!p || p.familyId !== req.user.familyId) return fail(res, 404, 'profile_not_found');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(req.query.date)) ? req.query.date : today();
    const meals = await store.find('meals', { profileId, date }, { orderBy: 'createdAt', desc: false, limit: 50 });
    const water = (await store.get('water', profileId + ':' + date)) || { cups: 0 };
    const totals = sumTotals(meals);
    res.json({ date, meals, totals, water: water.cups || 0, goals: goalsFor(p) });
  } catch (e) { next(e); }
});

/* ------------------------------------------------------------- assistant */
const ASSISTANT_PROMPT = (lang) => `You are "COACH", a friendly nutrition helper inside a food-tracking app used by an Egyptian family.
Answer in ${lang === 'en' ? 'English' : 'Egyptian Arabic (colloquial, short sentences)'}.
Rules: general nutrition information only, never medical diagnosis or treatment; if the question is medical, say briefly that a doctor should be consulted. Keep answers under 120 words, practical, mention approximate calories when useful.`;

app.post('/api/assistant', auth, async (req, res, next) => {
  try {
    const q = await quotaCheck('assistant', 150);
    if (!q.allowed) return fail(res, 429, 'quota_daily');
    if (!GEMINI_API_KEY) return fail(res, 503, 'no_vision_key');
    const msgs = (Array.isArray(req.body.messages) ? req.body.messages : []).slice(-10)
      .map((m) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: String(m.content || '').slice(0, 2000) }] }))
      .filter((m) => m.parts[0].text);
    if (!msgs.length) return fail(res, 400, 'empty_message');
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(GEMINI_MODEL) + ':generateContent?key=' + encodeURIComponent(GEMINI_API_KEY);
    const body = {
      systemInstruction: { parts: [{ text: ASSISTANT_PROMPT(req.body.lang) }] },
      contents: msgs,
      generationConfig: { temperature: 0.5, maxOutputTokens: 700 },
    };
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const text = await r.text();
    if (!r.ok) { if (r.status === 429) return fail(res, 429, 'quota_daily'); return fail(res, 502, 'assistant_failed', text.slice(0, 200)); }
    await quotaBump(q.key);
    const data = JSON.parse(text);
    const reply = (((((data.candidates || [])[0] || {}).content || {}).parts) || []).map((x) => x.text || '').join('').trim();
    res.json({ reply: reply || '', quota: { used: q.used + 1, limit: q.limit } });
  } catch (e) { next(e); }
});

/* ---------------------------------------------------------------- static */
const CLIENT = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'application/javascript; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/icon.svg': ['icon.svg', 'image/svg+xml'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
  '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json'],
  '/sw.js': ['sw.js', 'application/javascript; charset=utf-8'],
  '/splash.mp4': ['splash.mp4', 'video/mp4'],
  '/icon-180.png': ['icon-180.png', 'image/png'],
};
app.get(Object.keys(CLIENT), (req, res) => {
  const [file, type] = CLIENT[req.path];
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', file === 'index.html' ? 'no-cache' : 'public, max-age=3600');
  res.sendFile(path.join(__dirname, file));
});
app.get(/.*/, (req, res) => {
  res.status(404);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end('not found');
});

app.use((err, req, res, next) => {
  console.error('[error]', req.method, req.path, err && err.message);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'server_error' });
});

async function openStoreWithRetry() {
  let lastErr;
  for (let i = 1; i <= 4; i++) {
    try {
      const st = await openStore();
      await st.put('meta', 'boot', { at: new Date().toISOString() });
      return st;
    } catch (e) {
      lastErr = e;
      console.error('[db] attempt ' + i + ' failed: ' + e.message);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
  throw lastErr;
}

const ready = openStoreWithRetry().then((st) => {
  store = st;
  console.log('COACH ' + VERSION + ' ready - storage=' + store.kind + ' vision=' + (MOCK_VISION ? 'mock' : GEMINI_API_KEY ? GEMINI_MODEL : 'missing-key'));
  return store;
});
app.locals.ready = ready;

if (!process.env.VERCEL) {
  ready.then(() => {
    app.listen(PORT, () => {
      console.log('COACH ' + VERSION + ' on :' + PORT + ' - storage=' + store.kind + ' vision=' + (MOCK_VISION ? 'mock' : GEMINI_API_KEY ? GEMINI_MODEL : 'missing-key'));
    });
  }).catch((e) => { console.error('boot failed', e); process.exit(1); });
}

module.exports = app;
