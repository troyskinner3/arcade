// Noodle takes service: stores takes that people chose to share so Noodle can learn from them.
// A take = the recording (16 kHz mono WAV) + a JSON record (what Noodle heard, the notes now, edits, context).
// No accounts: each install has a random id that only that phone knows; it can add, update and delete its own takes.
// Nothing here stores IP addresses or anything that identifies a person.
//
//   PUT    /v1/takes/:take/audio            body = WAV bytes; header X-Owner = the install id
//   PUT    /v1/takes/:take/meta             body = JSON (must carry consent: {v, age13: true}); X-Owner
//   DELETE /v1/takes/:take                  delete one take; X-Owner
//   DELETE /v1/installs                     delete everything this install shared; X-Owner
//   Older builds put the install id in the address instead (/v1/takes/:install/:take/..., DELETE /v1/installs/:install): still
//   accepted. Either way takes are stored under the install id's hash (takes/<sha256>/<take>/), so both reach the same takes.
//   PUT    /v1/signups                      body = {email, consent: {v, text}}  optional email list (news), separate from sharing takes
//   DELETE /v1/signups                      body = {email}                      take that email off the list
// Shared takes are kept for 1 year at most (KEEP_DAYS), counted from when the take first arrived; storage removes them on its own.
// (Takes shared before 25 Nov 2026 were stored for 3 years; one edited after its year is up is deleted instead: 410.)
//   PUT    /v1/errors                       body = {msg, stack, build, app, where}  an anonymous error report (no recordings, no song content)
//                                           stored once per distinct error per day, kept 90 days, at most ERRORS_PER_DAY a day
//   POST   /v1/events                       body = {app, build, plan, id, ev: [{e, p, v, d}]}  usage counts (no song content); id = the phone's
//                                           random usage-stats ID (not its takes/links/invites ID), so one phone's path can be followed
//                                           e = an event name from EVENTS, p = a short label (a part type, a sound), v = a number,
//                                           d = days since this phone first opened Noodle. Written to Workers Analytics Engine (binding
//                                           EVENTS, kept 3 months by Cloudflare), never to storage; at most MAX_EVENTS per request.
// Song links (someone chose to share a song by link: anyone with the link can listen and copy it into their own Noodle to remix it):
//   PUT    /v1/songs/:id                    body = the song file (JSON, a Noodle song file with one song), header X-Owner = the sharer's install id
//   PUT    /v1/songs/:id/preview            body = WAV, the start of the song for the listen page (X-Owner)
//   GET    /v1/songs/:id                    the song file (Remix in the app);  GET /v1/songs/:id/preview  the preview
//   DELETE /v1/songs/:id                    X-Owner: only the phone that shared it can delete it
//   POST   /v1/songs/:id/report             someone reports it; after REPORTS_TO_HIDE reports it is no longer served
//   GET    /s/:id                           the listen page (Smart App Banner opens the app when it is installed)
//   GET    /.well-known/apple-app-site-association   lets /s/ links open the iPhone app (APPLE_APP_ID, e.g. TEAMID.io.tuttii.Noodle)
// Song links are kept SONG_DAYS from when they were shared. The sharer's install id is stored only as a hash.
// Invites (Noodle Pro for bringing friends): each phone has an invite code; a friend's phone joins with it after making its first song.
//   GET    /v1/invites/mine                 X-Owner: this phone's code (made on first ask), how many friends joined, and its reward code once earned
//   PUT    /v1/invites/:code/join           X-Owner = the friend's install id: counts once per friend phone, never your own code
//   GET    /i/:code                         the invite page (App Store link, and the code to type in if the link can't open the app)
// With Apple DeviceCheck set up (secrets DC_KEY = the .p8 key's text, DC_KEY_ID; APPLE_APP_ID gives the Team ID; DC_ENV = development for Xcode
// builds), a join must carry a DeviceCheck token (header X-Device) from a real iPhone running Noodle, and each iPhone can join only once ever,
// even after reinstalling (Apple keeps one bit per device for us). Without those secrets, joins count once per install id.
// A reward is one Noodle Pro offer code (App Store Connect → the app → Offer Codes, for the Pro in-app purchase) from a pool the owner
// uploads (PUT /v1/admin/codes, a JSON list); INVITES_FOR_PRO friends earn one; at most REWARDS_PER_DAY are handed out a day.
//   GET    /v1/admin/list?prefix=&cursor=   owner only (Authorization: Bearer ADMIN_KEY)
//   GET    /v1/admin/get?key=               owner only
//   GET    /v1/admin/reports                owner only: reported songs (title, reports, reasons, hidden), newest first; emailed too with REPORT_MAIL
//   DELETE /v1/admin/songs/:id              owner only: take a song down;   PUT /v1/admin/songs/:id/restore  put a hidden one back
//   GET/PUT /v1/admin/stats-exclude          owner only: usage-stats IDs left out of the stats (the owner's own phones), body = [ids]
//   GET    /v1/admin/usage                  owner only: how much is stored, by kind: KV (records) and files (R2, or KV without it)
//   GET    /v1/admin/ledger                 owner only: today's counters, invites and Pro codes left, and the limits in use
//   POST   /v1/admin/ledger-import          owner only, once: copies invites and Pro codes kept in KV (before the Ledger) into it
//   GET    /v1/admin/stats?days=30          owner only: usage counts from Analytics Engine (needs the ANALYTICS_TOKEN secret,
//                                           a Cloudflare token with Account Analytics: Read; CF_ACCOUNT_ID in wrangler.toml)
// Storage: small JSON records in KV (TAKES_KV). Audio, song files and previews in R2 when the FILES bucket is bound (deploys add it
// when the bucket exists), otherwise in KV too. Shared counters, invites and the Pro code pool in the Ledger (src/ledger.js), a
// Durable Object, so they are exact under load. Links use LINK_ORIGIN (e.g. https://tuttii.app) once a custom domain is set.
// Rate limits: Cloudflare's rate limiting bindings (wrangler.toml), per address and per install; in memory where they are missing.
import { Ledger, memoryLedger } from './ledger.js';
export { Ledger };

const ORIGINS = ['noodle://app', 'https://troyskinner3.github.io', 'https://noodle.tuttii.app']; // the web app's homes (GitHub Pages for now)
const KEEP_DAYS = 365,
  ERROR_DAYS = 90;
const MAX_AUDIO = 3 * 1024 * 1024,
  MAX_META = 256 * 1024;
const ID = /^[A-Za-z0-9_-]{22,64}$/,
  TAKE = /^[A-Za-z0-9_-]{6,96}$/;
const INVITE = /^[A-Z2-9]{6}$/,
  INVITES_FOR_PRO = 3;
const EVENTS = new Set([
  'first_open',
  'first_take',
  'first_song',
  'first_export',
  'first_share',
  'open',
  'take',
  'song_parts',
  'export',
  'share_link',
  'part_used',
  'session',
  'pro_sheet',
  'pro_try',
  'pro_buy',
  'pro_result',
  'restore',
  'finish_song',
  'daw',
]);
const STATS_ID = /^[A-Za-z0-9_-]{16,40}$/,
  MAX_EVENTS = 50,
  LABEL = /^[A-Za-z0-9 _.+\-]{0,40}$/;
const SONG = /^[A-Za-z0-9_-]{10,32}$/,
  SONG_DAYS = 2 * 365,
  MAX_SONG = 8 * 1024 * 1024,
  MAX_PREVIEW = 1536 * 1024,
  REPORTS_TO_HIDE = 1; // hidden on the first report while the owner looks (owner, Nov 2026: Apple asks reports be acted on within 24 h)
// Daily budgets for the whole service (all phones together): the real cap on what a day can cost, since Cloudflare's spending limit
// doesn't cover storage. Each can be set with a Worker variable of the same name (Settings → Variables), without a code change.
// Defaults: small while files are in KV (free plan, 1 GB); about 10 times the expected launch day once files are on R2.
// New song links count their file plus room for the preview (a 30 s preview is about 1.3 MB); takes count their audio.
const MB = 1024 * 1024;
const LIMITS = {
  AUDIO_MB_PER_DAY: [150, 15000],
  SONG_MB_PER_DAY: [150, 3000],
  SONGS_PER_DAY: [250, 2500],
  SIGNUPS_PER_DAY: [400, 5000],
  TAKES_PER_INSTALL_PER_DAY: [300, 300],
  REWARDS_PER_DAY: [25, 25],
  ERRORS_PER_DAY: [150, 500],
};
function limits(env) {
  const out = {},
    r2 = !!env.FILES;
  for (const [k, [kv, onR2]] of Object.entries(LIMITS)) {
    const v = Number(env[k]);
    out[k] = Number.isFinite(v) && v > 0 ? v : r2 ? onR2 : kv;
  }
  return out;
}
const sha = async (t) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Rate limits a minute (per Cloudflare location, approximate). Many phones can share one address (mobile networks, a school), so the
// per-address limits are generous and the per-install limit is the tight one. Keys are hashed: no address or install id is sent as is.
// The binding limits live in wrangler.toml ([[ratelimits]]); RATE here is the same numbers for the in-memory fallback.
const RATE = { RL_ADDR_WRITE: 300, RL_ADDR_READ: 1200, RL_INSTALL_WRITE: 60 },
  hitMaps = new WeakMap(); // the in-memory fallback, one per store (like the Ledger), so tests don't share counts
async function allowed(env, binding, key) {
  const k = (await sha(binding + '|' + key)).slice(0, 32);
  if (env[binding]) {
    try {
      return (await env[binding].limit({ key: k })).success;
    } catch {
      return true; // the limiter itself failing never blocks people
    }
  }
  const sk = env.TAKES || env.TAKES_KV || env;
  if (!hitMaps.has(sk)) hitMaps.set(sk, new Map());
  const hits = hitMaps.get(sk),
    win = Math.floor(Date.now() / 60000),
    mk = k + '|' + win,
    n = (hits.get(mk) || 0) + 1;
  hits.set(mk, n);
  if (hits.size > 5000) for (const x of hits.keys()) if (!x.endsWith('|' + win)) hits.delete(x);
  return n <= RATE[binding];
}
async function tooFast(req, env, write, install) {
  const ip = req.headers.get('CF-Connecting-IP') || '';
  if (ip && !(await allowed(env, write ? 'RL_ADDR_WRITE' : 'RL_ADDR_READ', ip))) return true;
  return !!(write && install && !(await allowed(env, 'RL_INSTALL_WRITE', install)));
}
// The Ledger (src/ledger.js): one Durable Object for everything shared that must count exactly.
// Without the binding (local testing, unit tests): one in-memory Ledger per store, so each test starts empty.
const memLedgers = new WeakMap();
function memFor(env) {
  const k = env.TAKES || env.TAKES_KV || env;
  if (!memLedgers.has(k)) memLedgers.set(k, memoryLedger());
  return memLedgers.get(k);
}
async function ledger(env, op, args) {
  const ns = env.LEDGER || memFor(env),
    stub = ns.get(ns.idFromName('main'));
  const r = await stub.fetch('https://ledger/' + op, { method: 'POST', body: JSON.stringify(args) });
  if (!r.ok) throw new Error('ledger ' + op + ' ' + r.status);
  return r.json();
}
const today = () => new Date().toISOString().slice(0, 10);
async function dayBudget(env, name, bytes, maxN, maxBytes) {
  return (await ledger(env, 'budget', { day: today(), name, bytes, maxN, maxBytes })).ok;
}
function cors(req) {
  const o = req.headers.get('Origin') || '';
  const ok = ORIGINS.includes(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : ORIGINS[1],
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Owner',
    'Access-Control-Max-Age': '86400',
  };
}
const NOSNIFF = { 'X-Content-Type-Options': 'nosniff' }; // browsers use the stated type only (a "WAV" is never run as a page)
const json = (req, status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...NOSNIFF, ...cors(req) } });

async function readLimited(req, max) {
  const len = +req.headers.get('Content-Length') || 0;
  if (len > max) return null;
  const buf = await req.arrayBuffer();
  return buf.byteLength > max ? null : buf;
}
// Records: Cloudflare KV (TAKES_KV). The same five calls also fit an R2 bucket: the unit tests bind one in memory as TAKES.
function store(env) {
  if (env.TAKES) return env.TAKES;
  const kv = env.TAKES_KV;
  return {
    async put(k, v, o) {
      await kv.put(k, v, {
        ...(o && o.expiresAt ? { expiration: Math.floor(o.expiresAt / 1000) } : {}),
        metadata: { size: typeof v === 'string' ? v.length : v.byteLength, at: Date.now() },
      });
    },
    async get(k) {
      const v = await kv.get(k, { type: 'arrayBuffer' });
      return v === null
        ? null
        : {
            body: v,
            async json() {
              return JSON.parse(new TextDecoder().decode(v));
            },
          };
    },
    async head(k) {
      const r = await kv.getWithMetadata(k, { type: 'stream' });
      if (r.value === null) return null;
      try {
        await r.value.cancel();
      } catch {}
      return { key: k };
    },
    async delete(ks) {
      for (const k of [].concat(ks)) await kv.delete(k);
    },
    async list({ prefix, cursor, limit }) {
      const r = await kv.list({ prefix, cursor, limit: Math.min(limit || 1000, 1000) });
      return {
        objects: r.keys.map((x) => ({ key: x.name, size: x.metadata && x.metadata.size, uploaded: x.metadata && new Date(x.metadata.at) })),
        truncated: !r.list_complete,
        cursor: r.cursor,
      };
    },
  };
}
// Files (take audio, song files, previews): the R2 bucket FILES when it is bound, else the records store. R2 has no per-file expiry:
// lifecycle rules on the bucket delete takes/ after 365 days and songs/ after 730 (the deploy sets them). Files stored in KV before
// R2 was turned on are still read from there, and deleting removes both copies.
const isFile = (k) => /\/(audio\.wav|song\.json|preview\.wav)$/.test(k);
function files(env, B) {
  if (!env.FILES) return B;
  const R = env.FILES;
  return {
    r2: true,
    async put(k, v, o) {
      await R.put(k, v, o && o.httpMetadata ? { httpMetadata: o.httpMetadata } : {});
    },
    async get(k) {
      return (await R.get(k)) || (await B.get(k));
    },
    async head(k) {
      return (await R.head(k)) || (await B.head(k));
    },
    async delete(ks) {
      await R.delete([].concat(ks));
      await B.delete(ks);
    },
    async list(o) {
      return R.list(o);
    },
  };
}
// Only the WAV the app writes: a plain 44-byte header, 16-bit mono PCM, sizes that match the file. Anything else is refused.
function isWav(buf) {
  if (buf.byteLength < 44) return false;
  const b = new Uint8Array(buf, 0, 44),
    d = new DataView(buf, 0, 44),
    s = (i) => String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]);
  return (
    s(0) === 'RIFF' &&
    s(8) === 'WAVE' &&
    s(12) === 'fmt ' &&
    s(36) === 'data' &&
    d.getUint32(16, true) === 16 &&
    d.getUint16(20, true) === 1 &&
    d.getUint16(22, true) === 1 &&
    d.getUint16(34, true) === 16 &&
    d.getUint32(4, true) === buf.byteLength - 8 &&
    d.getUint32(40, true) === buf.byteLength - 44
  );
}
/* Reported songs (owner's list, GET /v1/admin/reports). Email to the owner on every report, when Cloudflare Email Routing is set up for the
   sending domain: a send_email binding REPORT_MAIL in wrangler.toml, and the variables REPORT_FROM (an address on that domain) and REPORT_TO (a
   verified destination). Without them nothing is sent and reports still show in the list and on the usage dashboard. */
const REPORTS = 'reports/',
  REPORT_MAILS_PER_DAY = 30,
  MAX_REPORTS = 10;
// emails a day, counted in memory (best-effort, per worker instance), so many reports can't flood the owner's inbox
const mailDays = new Map();
function mailsToday() {
  const day = new Date().toISOString().slice(0, 10),
    n = (mailDays.get(day) || 0) + 1;
  mailDays.clear();
  mailDays.set(day, n);
  return n;
}
async function reportMail(env, rep, origin) {
  if (!env.REPORT_MAIL || !env.REPORT_FROM || !env.REPORT_TO) return;
  try {
    const { EmailMessage } = await import('cloudflare:email'),
      clean = (x) =>
        String(x)
          .replace(/[\r\n]+/g, ' ')
          .slice(0, 120);
    const subject = `Noodle: song reported${rep.hidden ? ' and hidden' : ''} (${rep.reports}) “${clean(rep.title || 'Untitled')}”`;
    const body = [
      `“${clean(rep.title || 'Untitled')}” has ${rep.reports} report${rep.reports === 1 ? '' : 's'}${rep.hidden ? ' and is no longer shown to anyone' : ''}.`,
      `Reasons: ${rep.reasons.map(clean).join(', ') || 'none given'}`,
      `Listen: ${origin}/s/${rep.id}`,
      '',
      `Take it down: DELETE ${origin}/v1/admin/songs/${rep.id}`,
      `Put it back: PUT ${origin}/v1/admin/songs/${rep.id}/restore`,
      `(both with the admin key)`,
    ].join('\r\n');
    const raw = [
      `From: Noodle <${env.REPORT_FROM}>`,
      `To: ${env.REPORT_TO}`,
      `Subject: ${subject}`,
      `Message-ID: <${crypto.randomUUID()}@${env.REPORT_FROM.split('@')[1]}>`,
      `Date: ${new Date().toUTCString()}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      '',
      body,
    ].join('\r\n');
    await env.REPORT_MAIL.send(new EmailMessage(env.REPORT_FROM, env.REPORT_TO, raw));
  } catch (e) {
    /* email is a convenience: the report is already stored */
  }
}
async function deleteAll(B, F, prefix) {
  return (await deletePrefix(B, prefix)) + (F !== B ? await deletePrefix(F, prefix) : 0);
}
async function deletePrefix(bucket, prefix) {
  let cursor,
    n = 0;
  do {
    const page = await bucket.list({ prefix, cursor, limit: 500 });
    if (page.objects.length) {
      await bucket.delete(page.objects.map((o) => o.key));
      n += page.objects.length;
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return n;
}
// Usage counts for the owner's dashboard, read with Analytics Engine's SQL API. SUM(_sample_interval) counts events even when
// Cloudflare samples at high volume. Four small queries: totals by event and label, events a day, opens by days since first open, app and plan.
async function usageStats(env, daysArg, exclude = []) {
  const days = Math.max(1, Math.min(90, parseInt(daysArg, 10) || 30));
  if (!env.ANALYTICS_TOKEN || !env.CF_ACCOUNT_ID) return { error: 'ANALYTICS_TOKEN or CF_ACCOUNT_ID is not set', days };
  // Left-out phones (the owner's): IDs are checked against STATS_ID, so they are safe to write into the query.
  const out = exclude.filter((x) => STATS_ID.test(x));
  const since =
    `timestamp > NOW() - INTERVAL '${days}' DAY` + (out.length ? ` AND blob6 NOT IN (${out.map((x) => `'${x}'`).join(', ')})` : '');
  const q = async (sql) => {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/analytics_engine/sql`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.ANALYTICS_TOKEN}` },
      body: sql + ' FORMAT JSON',
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`stats query ${r.status}: ${t.slice(0, 200)}`);
    return JSON.parse(t).data || [];
  };
  try {
    const [totals, daily, opens, split, phones] = await Promise.all([
      q(
        `SELECT blob1 AS e, blob2 AS p, SUM(_sample_interval) AS n, SUM(_sample_interval * double1) AS v FROM noodle_events WHERE ${since} GROUP BY e, p ORDER BY n DESC LIMIT 2000`,
      ),
      q(
        `SELECT formatDateTime(toStartOfDay(timestamp), '%Y-%m-%d') AS day, blob1 AS e, SUM(_sample_interval) AS n FROM noodle_events WHERE ${since} GROUP BY day, e ORDER BY day`,
      ),
      q(
        `SELECT double2 AS d, SUM(_sample_interval) AS n FROM noodle_events WHERE ${since} AND blob1 = 'open' AND double2 <= 60 GROUP BY d ORDER BY d`,
      ),
      q(
        `SELECT blob3 AS app, blob5 AS plan, SUM(_sample_interval) AS n FROM noodle_events WHERE ${since} AND blob1 = 'open' GROUP BY app, plan`,
      ),
      // Each phone (by its usage-stats ID): every event it sent, with when it first and last did, for per-phone paths.
      q(
        `SELECT blob6 AS id, blob3 AS app, blob1 AS e, SUM(_sample_interval) AS n, MIN(timestamp) AS first, MAX(timestamp) AS last FROM noodle_events WHERE ${since} AND blob6 != '' GROUP BY id, app, e ORDER BY id LIMIT 20000`,
      ),
    ]);
    const num = (rows, ks) =>
      rows.map((r) => {
        for (const k of ks) r[k] = Number(r[k]) || 0;
        return r;
      });
    return {
      days,
      at: new Date().toISOString(),
      excluded: out.length,
      totals: num(totals, ['n', 'v']),
      daily: num(daily, ['n']),
      opens: num(opens, ['d', 'n']),
      split: num(split, ['n']),
      phones: num(phones, ['n']),
    };
  } catch (e) {
    return { error: String(e.message || e), days };
  }
}

export default {
  async fetch(req, env) {
    try {
      return await handle(req, env);
    } catch (e) {
      return json(req, 507, { error: 'storage unavailable' });
    }
  },
};
async function handle(req, env) {
  {
    const url = new URL(req.url),
      p = url.pathname.split('/').filter(Boolean),
      B = store(env),
      F = files(env, B),
      L = limits(env),
      origin = env.LINK_ORIGIN || url.origin; // song and invite links: the custom domain once it is set
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    if (p[0] === '.well-known' && p[1] === 'apple-app-site-association')
      return new Response(
        JSON.stringify({
          applinks: { details: [{ appIDs: env.APPLE_APP_ID ? [env.APPLE_APP_ID] : [], components: [{ '/': '/s/*' }, { '/': '/i/*' }] }] },
        }),
        { headers: { 'Content-Type': 'application/json' } },
      );
    // writes (and the invite-code call, which makes a record the first time) count as writes; the install is the X-Owner header,
    // or the install id in the address for older builds' takes
    const writes =
      req.method === 'PUT' || req.method === 'DELETE' || req.method === 'POST' || (p[0] === 'v1' && p[1] === 'invites' && p[2] === 'mine');
    const install =
      req.headers.get('X-Owner') || (p[0] === 'v1' && (p[1] === 'takes' || p[1] === 'installs') && ID.test(p[2] || '') ? p[2] : '');
    if (await tooFast(req, env, writes, install)) return json(req, 429, { error: 'slow down' });
    if (p[0] === 's' && p.length === 2 && req.method === 'GET') return listenPage(req, env, B, p[1]);
    if (p[0] === 'i' && p.length === 2 && req.method === 'GET') return invitePage(req, env, p[1]);
    if (p[0] !== 'v1') return json(req, 404, { error: 'not found' });

    if (p[1] === 'invites') {
      const owner = req.headers.get('X-Owner') || '';
      if (!ID.test(owner)) return json(req, 403, { error: 'owner' });
      const oh = await sha(owner);
      if (p[2] === 'mine' && req.method === 'GET') {
        const me = await ledger(env, 'inviteMine', { oh, day: today(), need: INVITES_FOR_PRO, rewardsPerDay: L.REWARDS_PER_DAY });
        return json(req, 200, {
          code: me.code,
          joined: me.joined,
          need: INVITES_FOR_PRO,
          reward: me.reward,
          url: `${origin}/i/${me.code}`,
        });
      }
      if (p.length === 4 && p[3] === 'join' && req.method === 'PUT') {
        const code = String(p[2] || '').toUpperCase();
        if (!INVITE.test(code)) return json(req, 400, { error: 'code' });
        const look = await ledger(env, 'inviteLookup', { code, oh });
        if (!look.owner) return json(req, 404, { error: 'no such code' });
        if (look.owner === oh) return json(req, 409, { error: 'own code' });
        if (look.joined) return json(req, 200, { ok: true, already: true }); // a phone joins once, with one code
        // without DeviceCheck anyone could invent friends and collect Pro codes, so joins wait (503: the app keeps the code and tries later)
        // until DC_KEY is set. INVITES_WITHOUT_DEVICECHECK = 1 is for local testing only.
        if (!env.DC_KEY && env.INVITES_WITHOUT_DEVICECHECK !== '1') return json(req, 503, { error: 'invites are not open yet' });
        if (env.DC_KEY) {
          const dc = await deviceOnce(env, req.headers.get('X-Device') || '');
          if (dc !== 'ok')
            return json(req, dc === 'used' ? 409 : 403, { error: dc === 'used' ? 'this iPhone already joined' : 'device check' });
        }
        const r = await ledger(env, 'inviteJoin', { code, oh }); // checks again: two joins at once still count once
        if (r.error) return json(req, r.error === 'own code' ? 409 : 404, { error: r.error });
        return json(req, 200, r.already ? { ok: true, already: true } : { ok: true });
      }
      return json(req, 404, { error: 'not found' });
    }
    if (p[1] === 'songs' && (p.length === 3 || p.length === 4)) {
      const id = p[2],
        part = p[3] || '';
      if (!SONG.test(id)) return json(req, 400, { error: 'id' });
      const base = `songs/${id}/`,
        metaKey = base + 'meta.json',
        m0 = await B.get(metaKey),
        meta = m0 ? await m0.json() : null;
      const owner = req.headers.get('X-Owner') || '',
        isOwner = async () => meta && ID.test(owner) && meta.owner === (await sha(owner));
      if (req.method === 'GET') {
        if (!meta || meta.reports >= REPORTS_TO_HIDE) return json(req, 404, { error: 'not found' });
        const o = await F.get(base + (part === 'preview' ? 'preview.wav' : 'song.json'));
        if (!o) return json(req, 404, { error: 'not found' });
        return new Response(o.body, {
          headers: {
            'Content-Type': part === 'preview' ? 'audio/wav' : 'application/json',
            'Cache-Control': 'public, max-age=300',
            ...NOSNIFF,
            ...cors(req),
          },
        });
      }
      if (req.method === 'POST' && part === 'report') {
        if (!meta) return json(req, 404, { error: 'not found' });
        if ((meta.reports || 0) >= MAX_REPORTS) return json(req, 200, { ok: true }); // already hidden and on the owner's list: nothing more to store
        meta.reports = (meta.reports || 0) + 1;
        let why = '';
        try {
          const buf = await readLimited(req, 1024);
          why = buf ? String(JSON.parse(new TextDecoder().decode(buf)).reason || '').slice(0, 40) : '';
        } catch {}
        if (why) meta.reasons = (meta.reasons || []).concat([why]).slice(-10); // what reporters chose (no one's identity)
        await B.put(metaKey, JSON.stringify(meta), { expiresAt: Date.parse(meta.at) + SONG_DAYS * 864e5 });
        const now = new Date().toISOString(),
          r0 = await B.get(REPORTS + id),
          rep = r0 ? await r0.json() : { id, first: now }; // the owner's list of reported songs
        Object.assign(rep, {
          title: meta.title || '',
          reports: meta.reports,
          reasons: meta.reasons || [],
          last: now,
          hidden: meta.reports >= REPORTS_TO_HIDE,
        });
        await B.put(REPORTS + id, JSON.stringify(rep), { expiresAt: Date.parse(meta.at) + SONG_DAYS * 864e5 });
        if (!r0 && mailsToday() <= REPORT_MAILS_PER_DAY) await reportMail(env, rep, origin); // the song's first report tells the owner straight away (REPORT_MAIL)
        return json(req, 200, { ok: true });
      }
      if (req.method === 'DELETE' && !part) {
        if (!(await isOwner())) return json(req, 403, { error: 'owner' });
        return json(req, 200, { deleted: await deleteAll(B, F, base) });
      }
      if (req.method !== 'PUT') return json(req, 405, { error: 'method' });
      if (!ID.test(owner)) return json(req, 403, { error: 'owner' });
      if (meta && !(await isOwner())) return json(req, 403, { error: 'owner' });
      if (part === 'preview') {
        if (!meta) return json(req, 409, { error: 'send the song first' });
        const buf = await readLimited(req, MAX_PREVIEW);
        if (!buf) return json(req, 413, { error: 'too large' });
        if (!isWav(buf)) return json(req, 415, { error: 'wav only' });
        await F.put(base + 'preview.wav', buf, {
          expiresAt: Date.parse(meta.at) + SONG_DAYS * 864e5,
          httpMetadata: { contentType: 'audio/wav' },
        });
        return json(req, 200, { ok: true });
      }
      if (part) return json(req, 404, { error: 'not found' });
      const buf = await readLimited(req, MAX_SONG);
      if (!buf) return json(req, 413, { error: 'too large' });
      let f;
      try {
        f = JSON.parse(new TextDecoder().decode(buf));
      } catch {
        return json(req, 400, { error: 'json' });
      }
      if (!f || f.noodle !== 'songs' || !Array.isArray(f.songs) || f.songs.length !== 1 || !f.songs[0].song)
        return json(req, 400, { error: 'song file' });
      if (!meta && !(await dayBudget(env, 'songs', buf.byteLength + MAX_PREVIEW, L.SONGS_PER_DAY, L.SONG_MB_PER_DAY * MB)))
        return json(req, 429, { error: 'daily limit' });
      const at = meta ? meta.at : new Date().toISOString(),
        exp = Date.parse(at) + SONG_DAYS * 864e5;
      await F.put(base + 'song.json', buf, { expiresAt: exp, httpMetadata: { contentType: 'application/json' } });
      await B.put(
        metaKey,
        JSON.stringify({
          owner: await sha(owner),
          title: String(f.songs[0].title || '').slice(0, 80),
          at,
          reports: meta ? meta.reports || 0 : 0,
        }),
        { expiresAt: exp },
      );
      return json(req, 200, { ok: true, url: `${origin}/s/${id}` });
    }

    if (p[1] === 'admin') {
      const auth = req.headers.get('Authorization') || '';
      // compared as hashes, so the time taken doesn't hint at how much of a guess was right
      if (!env.ADMIN_KEY || (await sha(auth)) !== (await sha(`Bearer ${env.ADMIN_KEY}`))) return json(req, 401, { error: 'unauthorized' });
      if (p[2] === 'stats-exclude' && req.method === 'PUT') {
        const buf = await readLimited(req, 16384);
        let ids;
        try {
          ids = JSON.parse(new TextDecoder().decode(buf));
        } catch {
          return json(req, 400, { error: 'json' });
        }
        if (!Array.isArray(ids) || !ids.every((x) => typeof x === 'string' && STATS_ID.test(x))) return json(req, 400, { error: 'ids' });
        await B.put('stats/exclude.json', JSON.stringify([...new Set(ids)]));
        return json(req, 200, { excluded: new Set(ids).size });
      }
      if (p[2] === 'codes' && req.method === 'PUT') {
        // a list of unused Noodle Pro offer codes, added to the pool
        const buf = await readLimited(req, 256 * 1024);
        let codes;
        try {
          codes = JSON.parse(new TextDecoder().decode(buf));
        } catch {
          return json(req, 400, { error: 'json' });
        }
        if (!Array.isArray(codes)) return json(req, 400, { error: 'list' });
        const ok = codes.filter((c) => typeof c === 'string' && /^[A-Z0-9]{6,32}$/.test(c)); // never a code already handed out (the Ledger checks)
        return json(req, 200, await ledger(env, 'poolAdd', { codes: ok }));
      }
      if (p[2] === 'ledger-import' && req.method === 'POST') {
        // once, after the Ledger is deployed: invites and Pro codes that were kept in KV before it
        const all = async (prefix) => {
            const out = [];
            let cursor;
            do {
              const page = await B.list({ prefix, cursor, limit: 1000 });
              for (const o of page.objects) {
                const r = await B.get(o.key);
                if (r) out.push([o.key.slice(prefix.length).replace(/\.json$/, ''), await r.json()]);
              }
              cursor = page.truncated ? page.cursor : undefined;
            } while (cursor);
            return out;
          },
          pc = await B.get('rewards/pool.json');
        return json(
          req,
          200,
          await ledger(env, 'importLegacy', {
            owners: await all('invites/owners/'),
            codes: (await all('invites/codes/')).map(([c, v]) => [c, v.owner]),
            joined: await all('invites/joined/'),
            given: (await all('rewards/given/')).map(([c]) => c),
            pool: pc ? await pc.json() : [],
          }),
        );
      }
      if (p[2] === 'songs' && SONG.test(p[3] || '')) {
        // the owner deals with a reported song: take it down, or put it back
        const base = `songs/${p[3]}/`;
        if (req.method === 'DELETE') {
          const n = await deleteAll(B, F, base);
          await B.delete(REPORTS + p[3]);
          return json(req, 200, { deleted: n });
        }
        if (req.method === 'PUT' && p[4] === 'restore') {
          const m = await B.get(base + 'meta.json');
          if (!m) return json(req, 404, { error: 'not found' });
          const mt = await m.json();
          mt.reports = 0;
          delete mt.reasons;
          await B.put(base + 'meta.json', JSON.stringify(mt), { expiresAt: Date.parse(mt.at) + SONG_DAYS * 864e5 });
          await B.delete(REPORTS + p[3]);
          return json(req, 200, { restored: true });
        }
      }
      if (req.method !== 'GET') return json(req, 405, { error: 'method' });
      if (p[2] === 'reports') {
        // every reported song, newest report first
        const page = await B.list({ prefix: REPORTS, limit: 1000 }),
          out = [];
        for (const o of page.objects) {
          const r = await B.get(o.key);
          if (r) out.push(await r.json());
        }
        return json(
          req,
          200,
          out.sort((a, b) => (a.last < b.last ? 1 : -1)),
        );
      }
      if (p[2] === 'list') {
        // records; with files=1, the files store (R2) instead
        const page = await (url.searchParams.get('files') === '1' ? F : B).list({
          prefix: url.searchParams.get('prefix') || 'takes/',
          cursor: url.searchParams.get('cursor') || undefined,
          limit: 1000,
        });
        return json(req, 200, {
          keys: page.objects.map((o) => ({ key: o.key, size: o.size, uploaded: o.uploaded })),
          cursor: page.truncated ? page.cursor : null,
        });
      }
      if (p[2] === 'usage') {
        // how much is stored, by kind. mb/of: the KV store (1 GB included on both plans; the health check watches it).
        // files: the R2 bucket once it is used (no 1 GB limit; about $0.015 a GB a month). Reads every key's size: for the owner only.
        const measure = async (st) => {
          const by = {};
          let cursor,
            total = 0,
            keys = 0;
          do {
            const page = await st.list({ cursor, limit: 1000 });
            for (const o of page.objects) {
              const k = o.key.split('/')[0],
                z = o.size || 0;
              by[k] = by[k] || { keys: 0, mb: 0 };
              by[k].keys++;
              by[k].mb += z / MB;
              total += z;
              keys++;
            }
            cursor = page.truncated ? page.cursor : undefined;
          } while (cursor);
          for (const v of Object.values(by)) v.mb = Math.round(v.mb * 10) / 10;
          return { keys, mb: Math.round((total / MB) * 10) / 10, by };
        };
        const kv = await measure(B);
        return json(req, 200, { ...kv, of: 1024, files: F === B ? { in: 'kv' } : { in: 'r2', ...(await measure(F)) } });
      }
      if (p[2] === 'ledger') {
        return json(req, 200, {
          ledger: env.LEDGER ? 'durable-object' : 'memory (no LEDGER binding: counts are per Worker instance)',
          files: F === B ? 'kv' : 'r2',
          rateLimits: ['RL_ADDR_WRITE', 'RL_ADDR_READ', 'RL_INSTALL_WRITE'].map((b) => `${b}: ${env[b] ? 'binding' : 'memory'}`),
          limits: L,
          ...(await ledger(env, 'summary', { day: today() })),
        });
      }
      if (p[2] === 'stats-exclude') {
        const o = await B.get('stats/exclude.json');
        return json(req, 200, o ? await o.json() : []);
      }
      if (p[2] === 'stats') {
        const o = await B.get('stats/exclude.json');
        return json(req, 200, await usageStats(env, url.searchParams.get('days'), o ? await o.json() : []));
      }
      if (p[2] === 'get') {
        const key = url.searchParams.get('key') || '';
        if (!/^(takes|signups|errors|songs|invites|rewards)\//.test(key)) return json(req, 400, { error: 'key' });
        const o = await (isFile(key) ? F : B).get(key);
        if (!o) return json(req, 404, { error: 'not found' });
        return new Response(o.body, { headers: { 'Content-Type': key.endsWith('.json') ? 'application/json' : 'audio/wav', ...NOSNIFF } });
      }
      return json(req, 404, { error: 'not found' });
    }

    if (p[1] === 'signups' && p.length === 2 && (req.method === 'PUT' || req.method === 'DELETE')) {
      const buf = await readLimited(req, 4096);
      if (!buf) return json(req, 413, { error: 'too large' });
      let m;
      try {
        m = JSON.parse(new TextDecoder().decode(buf));
      } catch {
        return json(req, 400, { error: 'json' });
      }
      const email = String((m && m.email) || '')
        .trim()
        .toLowerCase();
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(req, 400, { error: 'email' });
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email)))]
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('');
      if (req.method === 'DELETE') {
        await B.delete('signups/' + h + '.json');
        return json(req, 200, { ok: true });
      }
      // the person must have agreed to the wording shown to them; it is stored with the address
      if (!m.consent || !m.consent.v || typeof m.consent.text !== 'string' || !m.consent.text.trim())
        return json(req, 403, { error: 'consent' });
      if (await B.head('signups/' + h + '.json')) return json(req, 200, { ok: true });
      if (!(await dayBudget(env, 'signups', 0, L.SIGNUPS_PER_DAY, 0))) return json(req, 429, { error: 'daily limit' });
      await B.put(
        'signups/' + h + '.json',
        JSON.stringify({
          email,
          at: new Date().toISOString(),
          source: 'noodle',
          consent: { v: m.consent.v, text: m.consent.text.slice(0, 300) },
        }),
        { httpMetadata: { contentType: 'application/json' } },
      );
      return json(req, 200, { ok: true });
    }
    if (p[1] === 'events' && p.length === 2 && req.method === 'POST') {
      const buf = await readLimited(req, 16384);
      if (!buf) return json(req, 413, { error: 'too large' });
      let m;
      try {
        m = JSON.parse(new TextDecoder().decode(buf));
      } catch {
        return json(req, 400, { error: 'json' });
      }
      const ev = m && Array.isArray(m.ev) ? m.ev.slice(0, MAX_EVENTS) : null;
      if (!ev) return json(req, 400, { error: 'ev' });
      const str = (v, n) => String(v == null ? '' : v).slice(0, n),
        num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
      const app = m.app === 'ios' ? 'ios' : 'web',
        build = str(m.build, 40),
        plan = m.plan === 'pro' ? 'pro' : 'free',
        sid = typeof m.id === 'string' && STATS_ID.test(m.id) ? m.id : '';
      let n = 0;
      for (const x of ev) {
        if (!x || !EVENTS.has(x.e)) continue;
        const label = str(x.p, 40);
        if (!LABEL.test(label)) continue;
        if (env.EVENTS)
          env.EVENTS.writeDataPoint({
            indexes: [x.e],
            blobs: [x.e, label, app, build, plan, sid],
            doubles: [num(x.v), Math.max(0, Math.min(3650, Math.floor(num(x.d))))],
          });
        n++;
      }
      return json(req, 200, { ok: true, n });
    }
    if (p[1] === 'errors' && p.length === 2 && req.method === 'PUT') {
      const buf = await readLimited(req, 8192);
      if (!buf) return json(req, 413, { error: 'too large' });
      let m;
      try {
        m = JSON.parse(new TextDecoder().decode(buf));
      } catch {
        return json(req, 400, { error: 'json' });
      }
      const str = (v, n) => String(v == null ? '' : v).slice(0, n);
      const rec = {
        msg: str(m && m.msg, 400),
        stack: str(m && m.stack, 2000),
        build: str(m && m.build, 40),
        app: str(m && m.app, 10),
        where: str(m && m.where, 40),
      };
      if (!rec.msg) return json(req, 400, { error: 'msg' });
      // one record per distinct error (message and first stack lines) per day: repeats cost no storage writes
      const day = new Date().toISOString().slice(0, 10),
        sig = rec.msg + '|' + rec.stack.split('\n').slice(0, 3).join('|') + '|' + rec.build;
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sig)))]
        .slice(0, 12)
        .map((x) => x.toString(16).padStart(2, '0'))
        .join('');
      const key = `errors/${day}/${h}.json`;
      if (await B.head(key)) return json(req, 200, { ok: true });
      if (!(await dayBudget(env, 'errors', 0, L.ERRORS_PER_DAY, 0))) return json(req, 429, { error: 'daily limit' });
      await B.put(key, JSON.stringify({ ...rec, at: new Date().toISOString() }), {
        httpMetadata: { contentType: 'application/json' },
        expiresAt: Date.now() + ERROR_DAYS * 864e5,
      });
      return json(req, 200, { ok: true });
    }
    // Takes. The install id comes in the X-Owner header (current builds) or in the address (older builds); either way the takes are
    // stored under its hash. Takes shared before this change were stored under the install id itself: deleting removes those too.
    const owner = req.headers.get('X-Owner') || '';
    if (p[1] === 'installs' && req.method === 'DELETE' && (p.length === 2 || p.length === 3)) {
      const inst = p.length === 3 ? p[2] : owner;
      if (!ID.test(inst)) return json(req, 400, { error: 'id' });
      const h = await sha(inst);
      const n = (await deleteAll(B, F, `takes/${h}/`)) + (await deleteAll(B, F, `takes/${inst}/`));
      await deletePrefix(B, `quota/${inst}/`); // daily lists kept in KV before the Ledger
      return json(req, 200, { deleted: n });
    }
    if (p[1] === 'takes' && p.length >= 3 && p.length <= 5) {
      // with X-Owner: /v1/takes/:take[/part]; without: /v1/takes/:install/:take[/part]
      const head = !!owner,
        inst = head ? owner : p[2],
        take = head ? p[2] : p[3],
        part = head ? p[3] : p[4];
      if (head ? p.length > 4 : p.length < 4) return json(req, 404, { error: 'not found' });
      if (!ID.test(inst) || !TAKE.test(take || '')) return json(req, 400, { error: 'id' });
      const who = await sha(inst),
        base = `takes/${who}/${take}/`;
      if (req.method === 'DELETE' && !part)
        return json(req, 200, { deleted: (await deleteAll(B, F, base)) + (await deleteAll(B, F, `takes/${inst}/${take}/`)) });
      if (req.method !== 'PUT') return json(req, 405, { error: 'method' });
      if (part === 'meta') {
        const buf = await readLimited(req, MAX_META);
        if (!buf) return json(req, 413, { error: 'too large' });
        let m;
        try {
          m = JSON.parse(new TextDecoder().decode(buf));
        } catch {
          return json(req, 400, { error: 'json' });
        }
        // sharing is opt-in and 13+: the record itself must say so, or it is not stored
        if (!m || typeof m !== 'object' || !m.consent || m.consent.age13 !== true || !m.consent.v)
          return json(req, 403, { error: 'consent' });
        if (!(await ledger(env, 'takeCap', { day: today(), who, take, max: L.TAKES_PER_INSTALL_PER_DAY })).ok)
          return json(req, 429, { error: 'daily limit' });
        const prev = await B.get(base + 'meta.json');
        let first = null;
        try {
          first = prev && (await prev.json()).receivedAt;
        } catch {}
        delete m.ua;
        m.receivedAt = first || new Date().toISOString();
        m.updatedAt = new Date().toISOString();
        const exp = Date.parse(m.receivedAt) + KEEP_DAYS * 864e5; // storage refuses an expiry in the past, and the take's year is up anyway
        if (exp < Date.now() + 864e5) {
          await deleteAll(B, F, base);
          return json(req, 410, { error: 'expired' });
        }
        await B.put(base + 'meta.json', JSON.stringify(m), { httpMetadata: { contentType: 'application/json' }, expiresAt: exp });
        return json(req, 200, { ok: true });
      }
      if (part === 'audio') {
        // the audio is only kept for a take whose record (with consent) is already here
        const rec = await B.get(base + 'meta.json');
        if (!rec) return json(req, 409, { error: 'send meta first' });
        let at = Date.now();
        try {
          at = Date.parse((await rec.json()).receivedAt) || at;
        } catch {}
        if (at + KEEP_DAYS * 864e5 < Date.now() + 864e5) {
          await deleteAll(B, F, base);
          return json(req, 410, { error: 'expired' });
        }
        const buf = await readLimited(req, MAX_AUDIO);
        if (!buf) return json(req, 413, { error: 'too large' });
        if (!isWav(buf)) return json(req, 415, { error: 'wav only' });
        if (!(await dayBudget(env, 'audio', buf.byteLength, 0, L.AUDIO_MB_PER_DAY * MB))) return json(req, 429, { error: 'daily limit' }); // the app keeps the take
        await F.put(base + 'audio.wav', buf, { httpMetadata: { contentType: 'audio/wav' }, expiresAt: at + KEEP_DAYS * 864e5 });
        return json(req, 200, { ok: true });
      }
    }
    return json(req, 404, { error: 'not found' });
  }
}
// Copy on the listen and invite pages follows noodle/BRAND.md (Noodle isn't a humming app: several ways in, touch alongside voice).
// The listen page for a shared song: its name, the start of it to play, and a way to get Noodle. On an iPhone with Noodle installed,
// the link opens the app directly (universal link) or Safari's banner offers Open; the app then offers to remix it.
async function listenPage(req, env, B, id) {
  const page = (title, body, status = 200) =>
    new Response(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>${env.APP_STORE_ID ? `<meta name="apple-itunes-app" content="app-id=${esc(env.APP_STORE_ID)}, app-argument=${esc(new URL(req.url).href)}">` : ''}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="Made with Noodle. Sing, tap, draw, beatbox, hum, swipe and more to get musical ideas out of your head and into the world.">
<style>:root{color-scheme:dark}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#121418;color:#eceef2;font:16px/1.45 -apple-system,system-ui,sans-serif}
main{width:min(420px,100% - 32px);text-align:center}h1{font-size:30px;margin:6px 0 2px}.wm{font:800 22px system-ui;letter-spacing:.02em}.wm b{color:#f1c75b}p{color:#9aa1ad;margin:6px 0 18px}
audio{width:100%;margin:12px 0 20px}a.btn{display:block;padding:14px;border-radius:12px;background:#f1c75b;color:#121418;font-weight:700;text-decoration:none;margin:10px 0}
a.alt{background:#262a31;color:#eceef2}small{display:block;color:#6b7280;margin-top:22px}small button{background:none;border:0;color:#6b7280;text-decoration:underline;font:inherit;cursor:pointer}</style></head>
<body><main><div class="wm">N<b>oo</b>dle</div>${body}</main></body></html>`,
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300', ...NOSNIFF } },
    );
  if (!SONG.test(id)) return page('Not found', '<h1>Song not found</h1><p>This link is not right.</p>', 404);
  const m = await B.get(`songs/${id}/meta.json`),
    meta = m ? await m.json() : null;
  if (!meta || meta.reports >= REPORTS_TO_HIDE)
    return page('Not found', '<h1>Song not found</h1><p>It may have been deleted, or the link has expired.</p>', 404);
  const store = env.APP_STORE_URL || 'https://apps.apple.com/',
    title = meta.title || 'A song made with Noodle';
  return page(
    title,
    `<h1>${esc(title)}</h1><p>Made with Noodle. Open it in Noodle to hear all of it and add your own part.</p>
<audio controls preload="none" src="/v1/songs/${esc(id)}/preview"></audio>
<a class="btn" href="noodleapp://s/${esc(id)}">Remix in Noodle</a><a class="btn alt" href="${esc(store)}">Get Noodle on the App Store</a>
<small>Noodle reimagines making music with your phone: sing, tap, draw, beatbox and more. <button onclick="fetch('/v1/songs/${esc(id)}/report',{method:'POST'}).then(()=>{this.textContent='Reported. Thank you.';this.disabled=true})">Report this song</button></small>`,
  );
}
// The invite page: what Noodle is, the App Store link, and the code to type into Noodle (More → Invite code) if the link didn't open it.
function invitePage(req, env, code) {
  const c = String(code || '').toUpperCase(),
    store = env.APP_STORE_URL || 'https://apps.apple.com/';
  const body = INVITE.test(c)
    ? `<h1>You’re invited to Noodle</h1><p>Make the song in your head. Sing, tap, draw, beatbox and more, right on your phone.</p>
<a class="btn" href="${esc(store)}">Get Noodle on the App Store</a><a class="btn alt" href="noodleapp://i/${c}">I have Noodle: open it</a>
<p>Your invite code: <b style="color:#eceef2;letter-spacing:.12em">${c}</b><br>Type it in Noodle (More → Invite code) after your first song.</p>`
    : '<h1>Invite not found</h1>';
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Noodle invite</title>
${env.APP_STORE_ID ? `<meta name="apple-itunes-app" content="app-id=${esc(env.APP_STORE_ID)}, app-argument=${esc(new URL(req.url).href)}">` : ''}
<style>:root{color-scheme:dark}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#121418;color:#eceef2;font:16px/1.45 -apple-system,system-ui,sans-serif}
main{width:min(420px,100% - 32px);text-align:center}h1{font-size:28px;margin:6px 0 2px}.wm{font:800 22px system-ui}.wm b{color:#f1c75b}p{color:#9aa1ad;margin:8px 0 18px}
a.btn{display:block;padding:14px;border-radius:12px;background:#f1c75b;color:#121418;font-weight:700;text-decoration:none;margin:10px 0}a.alt{background:#262a31;color:#eceef2}</style></head>
<body><main><div class="wm">N<b>oo</b>dle</div>${body}</main></body></html>`,
    { status: INVITE.test(c) ? 200 : 404, headers: { 'Content-Type': 'text/html; charset=utf-8', ...NOSNIFF } },
  );
}
// Apple DeviceCheck: is this a real device running Noodle, and has it joined an invite before? Bit 0 = "joined". Returns 'ok', 'used' or 'bad'.
async function dcJwt(env) {
  const b64u = (b) =>
      btoa(String.fromCharCode(...new Uint8Array(b)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, ''),
    enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const pem = String(env.DC_KEY)
      .replace(/-----[^-]+-----/g, '')
      .replace(/\s+/g, ''),
    der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const head = enc({ alg: 'ES256', kid: env.DC_KEY_ID }),
    body = enc({ iss: String(env.APPLE_APP_ID || '').split('.')[0], iat: Math.floor(Date.now() / 1000) });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head + '.' + body));
  return head + '.' + body + '.' + b64u(sig);
}
async function deviceOnce(env, token) {
  if (!token || token.length > 8000) return 'bad';
  const host = env.DC_ENV === 'development' ? 'https://api.development.devicecheck.apple.com' : 'https://api.devicecheck.apple.com';
  const call = async (path, extra) =>
    fetch(host + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (await dcJwt(env)), 'Content-Type': 'application/json' },
      body: JSON.stringify({ device_token: token, transaction_id: crypto.randomUUID(), timestamp: Date.now(), ...extra }),
    });
  const q = await call('/v1/query_two_bits');
  if (!q.ok) return 'bad'; // a token that isn't from a real device running this app is refused
  const t = await q.text();
  let st = null;
  try {
    st = JSON.parse(t);
  } catch {} // "Failed to find bit state" = never set
  if (st && st.bit0) return 'used';
  const u = await call('/v1/update_two_bits', { bit0: true, bit1: !!(st && st.bit1) });
  return u.ok ? 'ok' : 'bad';
}
