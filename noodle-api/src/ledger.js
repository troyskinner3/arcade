// The Ledger: one Durable Object that keeps everything the whole service shares and must count exactly.
// Daily budgets (audio, song links, sign-ups, crash reports, Pro codes handed out), each phone's takes a day, invite codes,
// who joined whose invite, and the pool of Noodle Pro offer codes.
//
// Why one object: Cloudflare KV is "last write wins" and can be up to about 60 s behind in other locations, so two requests at once
// could both be counted first, or be handed the same Pro code. A Durable Object runs one request at a time for its storage: a series
// of reads followed by writes, with no other network call in between, is atomic. So no method here calls anything outside the object.
//
// The Worker talks to it with fetch: POST https://ledger/<op> with a JSON body, and gets JSON back (see OPS). Free plan: SQLite-backed
// objects only (wrangler.toml: migrations new_sqlite_classes), 100,000 requests and 100,000 rows written a day.
// Storage keys: d:<day>:<name> counters {n, bytes}; c:<day>:<who> a phone's takes that day; i:o:<owner hash> {code, joined, reward};
// i:c:<code> owner hash; i:j:<owner hash> who joined (code, at); r:pool the Pro codes not yet handed out; r:g:<code> handed out.

const DAY_KEYS_KEPT = 3; // days of counters kept (older ones are removed when a new day starts)
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class Ledger {
  constructor(ctx, env) {
    this.storage = ctx.storage;
    this.env = env;
  }

  async fetch(req) {
    const op = new URL(req.url).pathname.slice(1);
    if (!OPS.has(op)) return Response.json({ error: 'op' }, { status: 404 });
    let a = {};
    try {
      a = await req.json();
    } catch {}
    return Response.json(await this[op](a || {}));
  }

  // A new day: remove counters older than DAY_KEYS_KEPT days, once.
  async tidy(day) {
    if ((await this.storage.get('day')) === day) return;
    await this.storage.put('day', day);
    const oldest = new Date(Date.parse(day) - (DAY_KEYS_KEPT - 1) * 864e5).toISOString().slice(0, 10);
    for (const prefix of ['d:', 'c:']) {
      const old = [...(await this.storage.list({ prefix })).keys()].filter((k) => k.slice(2, 12) < oldest);
      for (let i = 0; i < old.length; i += 128) await this.storage.delete(old.slice(i, i + 128));
    }
  }

  // One shared counter a day: {ok: false} when adding this would go over maxN uses or maxBytes bytes.
  async budget({ day, name, bytes = 0, maxN = 0, maxBytes = 0 }) {
    await this.tidy(day);
    const k = `d:${day}:${name}`,
      c = (await this.storage.get(k)) || { n: 0, bytes: 0 };
    if ((maxN && c.n >= maxN) || (maxBytes && c.bytes + bytes > maxBytes)) return { ok: false, n: c.n, bytes: c.bytes };
    await this.storage.put(k, { n: c.n + 1, bytes: c.bytes + bytes });
    return { ok: true, n: c.n + 1, bytes: c.bytes + bytes };
  }

  // A phone's takes today (by its hashed install id): a take already counted today is free, a new one counts until max.
  async takeCap({ day, who, take, max }) {
    await this.tidy(day);
    const k = `c:${day}:${who}`,
      seen = (await this.storage.get(k)) || [];
    if (seen.includes(take)) return { ok: true };
    if (seen.length >= max) return { ok: false };
    seen.push(take);
    await this.storage.put(k, seen);
    return { ok: true };
  }

  // This phone's invite: made on first ask. Once enough friends have joined, hands out one Pro code from the pool
  // (at most rewardsPerDay a day). Returns {code, joined, reward}.
  async inviteMine({ oh, day, need, rewardsPerDay }) {
    const k = `i:o:${oh}`;
    let me = await this.storage.get(k);
    if (!me) {
      let code;
      do {
        code = [...crypto.getRandomValues(new Uint8Array(6))].map((x) => CODE_CHARS[x % 32]).join('');
      } while (await this.storage.get(`i:c:${code}`));
      me = { code, joined: [], reward: null };
      await this.storage.put(`i:c:${code}`, oh);
      await this.storage.put(k, me);
    }
    if (!me.reward && me.joined.length >= need) {
      const pool = (await this.storage.get('r:pool')) || [];
      if (pool.length && (await this.budget({ day, name: 'rewards', maxN: rewardsPerDay })).ok) {
        me.reward = pool.shift();
        await this.storage.put('r:pool', pool);
        await this.storage.put(`r:g:${me.reward}`, { at: new Date().toISOString(), to: oh });
        await this.storage.put(k, me);
      }
    }
    return { code: me.code, joined: me.joined.length, reward: me.reward };
  }

  // Who owns a code (hashed install id), and whether this phone has already joined one. Read-only; used before DeviceCheck.
  async inviteLookup({ code, oh }) {
    return { owner: (await this.storage.get(`i:c:${code}`)) || null, joined: !!(await this.storage.get(`i:j:${oh}`)) };
  }

  // A friend's phone joins a code: counted once per phone, ever, and never on its own code.
  async inviteJoin({ code, oh }) {
    const owner = await this.storage.get(`i:c:${code}`);
    if (!owner) return { error: 'no such code' };
    if (owner === oh) return { error: 'own code' };
    if (await this.storage.get(`i:j:${oh}`)) return { ok: true, already: true };
    const k = `i:o:${owner}`,
      me = (await this.storage.get(k)) || { code, joined: [], reward: null };
    if (!me.joined.includes(oh)) me.joined.push(oh);
    await this.storage.put(k, me);
    await this.storage.put(`i:j:${oh}`, { code, at: new Date().toISOString() });
    return { ok: true };
  }

  // The owner adds Pro offer codes to the pool; codes already in it or already handed out are skipped.
  async poolAdd({ codes }) {
    const pool = (await this.storage.get('r:pool')) || [];
    for (const c of codes || []) if (!pool.includes(c) && !(await this.storage.get(`r:g:${c}`))) pool.push(c);
    await this.storage.put('r:pool', pool);
    return { pool: pool.length };
  }

  // For the owner: today's counters and how many codes are left (GET /v1/admin/ledger).
  async summary({ day }) {
    const today = {};
    for (const [k, v] of await this.storage.list({ prefix: `d:${day}:` })) today[k.slice(13)] = v;
    const invites = (await this.storage.list({ prefix: 'i:o:' })).size,
      joined = (await this.storage.list({ prefix: 'i:j:' })).size,
      given = (await this.storage.list({ prefix: 'r:g:' })).size;
    return { day, today, invites, joined, pool: ((await this.storage.get('r:pool')) || []).length, given };
  }

  // One-time move of invites and Pro codes kept in KV before the Ledger existed (POST /v1/admin/ledger-import).
  // The Worker reads KV and sends the records; anything already in the Ledger wins.
  async importLegacy({ owners = [], codes = [], joined = [], pool = [], given = [] }) {
    let n = 0;
    for (const [oh, me] of owners) if (!(await this.storage.get(`i:o:${oh}`))) await this.storage.put(`i:o:${oh}`, me), n++;
    for (const [code, oh] of codes) if (!(await this.storage.get(`i:c:${code}`))) await this.storage.put(`i:c:${code}`, oh), n++;
    for (const [oh, j] of joined) if (!(await this.storage.get(`i:j:${oh}`))) await this.storage.put(`i:j:${oh}`, j), n++;
    for (const c of given) if (!(await this.storage.get(`r:g:${c}`))) await this.storage.put(`r:g:${c}`, { at: 'before the Ledger' }), n++;
    const cur = (await this.storage.get('r:pool')) || [];
    for (const c of pool) if (!cur.includes(c) && !(await this.storage.get(`r:g:${c}`))) cur.push(c);
    await this.storage.put('r:pool', cur);
    return { imported: n, pool: cur.length };
  }
}
const OPS = new Set(['budget', 'takeCap', 'inviteMine', 'inviteLookup', 'inviteJoin', 'poolAdd', 'summary', 'importLegacy']);

// Without a LEDGER binding (local testing, the unit tests) the same class runs in this Worker's memory. In production that would count
// per Worker instance only, so GET /v1/admin/ledger reports which one is in use.
export function memoryLedger() {
  const m = new Map();
  const storage = {
    async get(k) {
      return structuredClone(m.get(k));
    },
    async put(k, v) {
      m.set(k, structuredClone(v));
    },
    async delete(ks) {
      for (const k of [].concat(ks)) m.delete(k);
    },
    async list({ prefix = '' } = {}) {
      return new Map([...m.entries()].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => (a < b ? -1 : 1)));
    },
  };
  const ledger = new Ledger({ storage }, {});
  return { m, idFromName: () => 'memory', get: () => ({ fetch: (u, init) => ledger.fetch(new Request(u, init)) }) };
}
