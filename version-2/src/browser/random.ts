export type RNG = () => number;

export function mulberry32(seed: number): RNG {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WeightedOption<T> {
  value: T;
  weight: number;
}

export function pickWeighted<T>(rng: RNG, options: WeightedOption<T>[]): T {
  const total = options.reduce((sum, option) => sum + option.weight, 0);
  let roll = rng() * total;

  for (const option of options) {
    if (roll < option.weight) return option.value;
    roll -= option.weight;
  }

  return options[options.length - 1]!.value;
}

export function pick<T>(rng: RNG, items: T[]): T {
  return items[Math.floor(rng() * items.length)]!;
}

export function randInt(rng: RNG, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}
