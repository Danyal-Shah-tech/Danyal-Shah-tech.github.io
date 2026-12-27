/** The letter-pattern model from github.com/Danyal-Shah-tech/greeklish-english-classifier, reading in the browser. */

export interface Model {
  bias: number;
  /** For each run of one to four letters: how rare it is, and how strongly it points to Greek (above 0) or English. */
  patterns: Record<string, [rarity: number, weight: number]>;
}

const LINK = /https?:\/\/\S+|www\.\S+|\S+\.(?:com|org|gr|net)\S*|\/?wiki\/\S+/g;

export const clean = (text: string) =>
  text
    .toLowerCase()
    .replace(LINK, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Every run of one to four letters, word by word, with a space at both ends of each word. */
function* runs(text: string) {
  let start = 0;
  for (const word of text.split(' ')) {
    const padded = ` ${word} `;
    for (let size = 1; size <= 4; size++) {
      if (padded.length <= size) {
        yield { pattern: padded, start: start - 1 };
        break;
      }
      for (let i = 0; i + size <= padded.length; i++) yield { pattern: padded.slice(i, i + size), start: start - 1 + i };
    }
    start += word.length + 1;
  }
}

export interface Reading {
  text: string;
  /** From 0, surely English, to 1, surely Greek. */
  greek: number;
  /** One number for each letter of `text`: what it adds, above 0 for Greek and below for English. */
  lean: number[];
}

export function read(message: string, model: Model): Reading | null {
  const text = clean(message);
  if (!/[a-z]/.test(text)) return null;
  const count = new Map<string, number>();
  for (const { pattern } of runs(text)) if (pattern in model.patterns) count.set(pattern, (count.get(pattern) ?? 0) + 1);
  let square = 0;
  const value = new Map<string, number>();
  for (const [pattern, times] of count) {
    const v = (1 + Math.log(times)) * model.patterns[pattern]![0];
    value.set(pattern, v);
    square += v * v;
  }
  const size = Math.sqrt(square) || 1;
  let sum = model.bias;
  for (const [pattern, v] of value) sum += (v / size) * model.patterns[pattern]![1];

  // Share each pattern's pull equally between the letters it covers. The pattern of a lone space belongs to all of them.
  const lean = Array.from(text, () => 0);
  const everywhere = [...text].flatMap((letter, i) => (letter === ' ' ? [] : [i]));
  for (const { pattern, start } of runs(text)) {
    const v = value.get(pattern);
    if (v === undefined) continue;
    const covers = pattern === ' ' ? everywhere : [...pattern].flatMap((letter, i) => (letter === ' ' ? [] : [start + i]));
    const pull = ((v / size) * model.patterns[pattern]![1]) / count.get(pattern)! / covers.length;
    for (const i of covers) lean[i]! += pull;
  }
  return { text, greek: 1 / (1 + Math.exp(-sum)), lean };
}

export function verdict({ greek }: Reading) {
  if (greek >= 0.65) return { answer: 'Greek', sure: greek };
  if (greek <= 0.35) return { answer: 'English', sure: 1 - greek };
  return { answer: 'Could be either', sure: Math.max(greek, 1 - greek) };
}
