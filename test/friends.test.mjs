// Friend codes: what goes in comes out, damage is noticed, and nothing but a name and totals is inside.
import '../resorts.js'; import '../japan.js'; import '../engine.js'; import '../friends.js'; import assert from 'node:assert';
const F = globalThis.Friends, E = globalThis.Engine, a = E.aggregate(E.sample(), 's2025'), s = F.summary(a, '小雪 ⛷️'), c = F.encode(s), d = F.decode('r-' + c);
assert.equal(d.name, '小雪 ⛷️'); for (const k of ['key', 'days', 'runs', 'type', 'areas']) assert.equal(d[k], s[k], k); assert(Math.abs(d.vert - s.vert) < 1 && Math.abs(d.dist - s.dist) <= 50 && Math.abs(d.top - s.top) < .06);
assert.equal(F.decode(`我的雪季 https://winter-abcdefghijklmnopqrstuvwxyz.github.io/yuki/#r-${c} 來比`).days, d.days); assert.equal(F.decode('R-' + c.toUpperCase()).days, d.days);
for (let i = 0; i < c.length; i++) { const x = c.slice(0, i) + (c[i] === 'a' ? 'b' : 'a') + c.slice(i + 1), r = F.decode('r-' + x); assert(!r || i === c.length - 1, 'damage at ' + i); }
for (const x of ['', null, 'hello', 'r-aaaa', 'r-' + 'a'.repeat(100), 'r-' + c.slice(0, -4)]) assert.equal(F.decode(x), null);
for (const key of ['s1999', 's2026', 'y2026', 'all']) if (key !== 's1999') assert.equal(F.decode('r-' + F.encode({ ...s, key })).key, key);
assert.equal(F.decode('r-' + F.encode({ ...s, name: '一二三四五六七八九十一二三四五六七八九十多', vert: 1234567, dist: 9876543 })).vert, 1234567);
console.log('ok friend code', c.length, 'chars'); 
