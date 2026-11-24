export type LoremUnit = "paragraphs" | "sentences" | "words";

export const UNIT_ORDER: LoremUnit[] = ["paragraphs", "sentences", "words"];

export const UNITS: Record<LoremUnit, { singular: string; plural: string; defaultCount: number; max: number }> = {
  paragraphs: { singular: "Paragraph", plural: "Paragraphs", defaultCount: 3, max: 50 },
  sentences: { singular: "Sentence", plural: "Sentences", defaultCount: 5, max: 200 },
  words: { singular: "Word", plural: "Words", defaultCount: 50, max: 2000 },
};

const CLASSIC_SENTENCE = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
const CLASSIC_WORDS = ["lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit"];

// prettier-ignore
const WORDS = [
  "a", "ac", "accumsan", "ad", "adipiscing", "aenean", "aliquam", "aliquet", "amet", "ante", "aptent", "arcu", "at",
  "auctor", "augue", "bibendum", "blandit", "commodo", "condimentum", "congue", "consectetur", "consequat", "convallis",
  "cras", "cubilia", "curabitur", "curae", "cursus", "dapibus", "diam", "dictum", "dictumst", "dignissim", "dis", "dolor",
  "donec", "dui", "duis", "efficitur", "egestas", "eget", "eleifend", "elementum", "elit", "enim", "erat", "eros", "est",
  "et", "etiam", "eu", "euismod", "ex", "facilisi", "facilisis", "fames", "faucibus", "felis", "fermentum", "feugiat",
  "finibus", "fringilla", "fusce", "gravida", "habitant", "habitasse", "hac", "hendrerit", "himenaeos", "iaculis", "id",
  "imperdiet", "in", "inceptos", "integer", "interdum", "ipsum", "justo", "lacinia", "lacus", "laoreet", "lectus", "leo",
  "libero", "ligula", "litora", "lobortis", "lorem", "luctus", "maecenas", "magna", "magnis", "malesuada", "massa",
  "mattis", "mauris", "maximus", "metus", "mi", "molestie", "mollis", "montes", "morbi", "mus", "nam", "nascetur",
  "natoque", "nec", "neque", "netus", "nibh", "nisi", "nisl", "non", "nostra", "nulla", "nullam", "nunc", "odio", "orci",
  "ornare", "parturient", "pellentesque", "penatibus", "per", "pharetra", "phasellus", "placerat", "platea", "porta",
  "porttitor", "posuere", "potenti", "praesent", "pretium", "primis", "proin", "pulvinar", "purus", "quam", "quis",
  "quisque", "rhoncus", "ridiculus", "risus", "rutrum", "sagittis", "sapien", "scelerisque", "sed", "sem", "semper",
  "senectus", "sit", "sociosqu", "sodales", "sollicitudin", "suscipit", "suspendisse", "taciti", "tellus", "tempor",
  "tempus", "tincidunt", "torquent", "tortor", "tristique", "turpis", "ullamcorper", "ultrices", "ultricies", "urna",
  "ut", "varius", "vehicula", "vel", "velit", "venenatis", "vestibulum", "vitae", "vivamus", "viverra", "volutpat",
  "vulputate",
];

type Random = () => number;

/** Small seeded PRNG (mulberry32) so the same seed always produces the same text. */
function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}

function randomInt(random: Random, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function randomWords(random: Random, count: number): string[] {
  const words: string[] = [];
  while (words.length < count) {
    const word = WORDS[Math.floor(random() * WORDS.length)];
    if (word !== words[words.length - 1]) words.push(word);
  }
  return words;
}

function randomSentence(random: Random): string {
  const words = randomWords(random, randomInt(random, 6, 14));
  if (words.length >= 9 && random() < 0.5) {
    const commaAt = randomInt(random, 2, words.length - 4);
    words[commaAt] += ",";
  }
  return capitalize(words.join(" ")) + ".";
}

function sentences(random: Random, count: number, startWithLorem: boolean): string[] {
  return Array.from({ length: count }, (_, i) =>
    i === 0 && startWithLorem ? CLASSIC_SENTENCE : randomSentence(random),
  );
}

function words(random: Random, count: number, startWithLorem: boolean): string {
  const opening = startWithLorem ? CLASSIC_WORDS.slice(0, count) : [];
  return capitalize([...opening, ...randomWords(random, count - opening.length)].join(" "));
}

function paragraphs(random: Random, count: number, startWithLorem: boolean): string {
  return Array.from({ length: count }, (_, i) =>
    sentences(random, randomInt(random, 4, 8), startWithLorem && i === 0).join(" "),
  ).join("\n\n");
}

export interface LoremOptions {
  startWithLorem: boolean;
  seed: number;
}

export function generateLorem(unit: LoremUnit, count: number, { startWithLorem, seed }: LoremOptions): string {
  const random = createRandom(seed);
  switch (unit) {
    case "paragraphs":
      return paragraphs(random, count, startWithLorem);
    case "sentences":
      return sentences(random, count, startWithLorem).join(" ");
    case "words":
      return words(random, count, startWithLorem);
  }
}

/** Pulls the first positive integer out of free text like "5" or "12 words". */
export function parseCount(text: string | undefined): number | undefined {
  const match = text?.match(/\d+/);
  const value = match ? parseInt(match[0], 10) : NaN;
  return value > 0 ? value : undefined;
}

export function clampCount(unit: LoremUnit, count: number): number {
  return Math.min(Math.max(count, 1), UNITS[unit].max);
}

export function isLoremUnit(value: unknown): value is LoremUnit {
  return typeof value === "string" && value in UNITS;
}

export function describe(unit: LoremUnit, count: number): string {
  const { singular, plural } = UNITS[unit];
  return `${count} ${count === 1 ? singular : plural}`;
}
