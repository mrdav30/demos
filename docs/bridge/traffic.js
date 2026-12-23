/* Each frame is a completed integer tick. No drawing or wall clock here. */
(function (root) {
  "use strict";
  const length = 6;
  const defaults = { left: 10, right: 1, delay: 0, reserve: false };
  function run({ left, right, delay, reserve }) {
    if (![left, right, delay].every(Number.isInteger) || left < 0 || right < 0 ||
        left > 12 || right > 12 || Math.abs(delay) > 18) throw Error("Invalid scenario");
    // Positive delay means the right bank arrives later. Smaller IDs start on the left.
    const units = Array.from({ length: left + right }, (_, id) => ({
      id, d: id < left ? 1 : -1, at: Math.max(0, id < left ? -delay : delay)
    }));
    const frames = [];
    let pos = units.map(() => -1); // distance along own route, -1 waiting, 6 clear
    let owner = 0;
    for (let tick = 0; tick < 80; tick++) {
      const on = units.filter(u => pos[u.id] >= 0 && pos[u.id] < length);
      const done = pos.filter(p => p === length).length;
      const waiting = units.filter(u => pos[u.id] === -1 && u.at <= tick);
      const eligible = waiting.slice().sort((a, b) => a.at - b.at || a.id - b.id);
      if (reserve && !on.length) owner = eligible[0]?.d || 0;
      const f = { tick, done, pos, owner, state: done === units.length ? 'clear' : 'moving',
        queue: [1, -1].map(d => waiting.filter(u => u.d === d).map(u => u.id)) };
      frames.push(f);
      if (f.state === 'clear') return { units, frames };
      // A convoy moves together. Resolve its leader before followers. The smaller ID
      // wins an equal-distance claim. Entry is checked after current occupants move.
      const next = pos.slice();
      const cell = (u, p) => u.d === 1 ? p : length - 1 - p;
      const occupied = new Set(on.map(u => cell(u, pos[u.id])));
      const movers = on.sort((a,b) => pos[b.id] - pos[a.id] || a.id - b.id);
      for (const ids of f.queue) if (ids.length && (!owner || units[ids[0]].d === owner))
        movers.push(units[ids[0]]);
      for (const u of movers) {
        const p = pos[u.id], dest = cell(u, p + 1);
        if (occupied.has(dest)) continue;
        if (p >= 0) occupied.delete(cell(u, p));
        if (p + 1 < length) occupied.add(dest);
        next[u.id]++;
      }
      if (next.every((p,i) => p === pos[i])) {
        if (!on.length && units.some(u => u.at > tick)) { f.state = 'waiting'; continue; }
        if (!on.length) throw Error("No eligible move on empty bridge");
        f.state = 'stuck';
        return { units, frames };
      }
      pos = next;
    }
    throw Error("Unbounded traffic");
  }
  const api = { length, defaults, run };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Traffic = api;
})(globalThis);
