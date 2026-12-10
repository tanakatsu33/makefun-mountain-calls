// Seeded randomness. Everything that varies between runs — the quest, the shape of every region,
// a slide that veers on the ice — draws from one of these, so a seed always replays the same pass.

/** Mixes any number of integers into one 32-bit seed (so region 3, attempt 2 of seed 7 has its own stream). */
export function mixSeed(...parts) {
  let h = 0x9e3779b9;
  for (const part of parts) {
    h = Math.imul(h ^ (part | 0), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  return h >>> 0;
}

/** A small, fast generator (mulberry32) with the helpers the game needs. */
export function createRandom(seed) {
  let a = seed | 0;
  function float() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    float,
    /** A whole number from lo to hi, both included. */
    int(lo, hi) {
      return lo + Math.floor(float() * (hi - lo + 1));
    },
    /** A whole number in a [lo, hi] pair. */
    range(pair) {
      return pair[0] + Math.floor(float() * (pair[1] - pair[0] + 1));
    },
    chance(p) {
      return float() < p;
    },
    pick(list) {
      return list[Math.floor(float() * list.length)];
    },
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(float() * (i + 1));
        const t = list[i];
        list[i] = list[j];
        list[j] = t;
      }
      return list;
    },
  };
}
