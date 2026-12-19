// Readback ve Dictation'ın ortak normalizasyonu (tek kaynak, 07 ve 08 §4).
const NUMBERS: Record<string, string> = {
  zero: '0',
  oh: '0',
  one: '1',
  two: '2',
  three: '3',
  tree: '3',
  four: '4',
  fower: '4',
  five: '5',
  fife: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  niner: '9',
};
const LETTERS: Record<string, string> = {
  alpha: 'a',
  bravo: 'b',
  charlie: 'c',
  delta: 'd',
  echo: 'e',
  foxtrot: 'f',
  golf: 'g',
  hotel: 'h',
  india: 'i',
  juliett: 'j',
  juliet: 'j',
  kilo: 'k',
  lima: 'l',
  mike: 'm',
  november: 'n',
  oscar: 'o',
  papa: 'p',
  quebec: 'q',
  romeo: 'r',
  sierra: 's',
  tango: 't',
  uniform: 'u',
  victor: 'v',
  whiskey: 'w',
  xray: 'x',
  yankee: 'y',
  zulu: 'z',
};
const SIDES: Record<string, string> = { left: 'l', right: 'r', center: 'c', centre: 'c' };
const SYMBOLS: Record<string, string> = { point: '.', decimal: '.' };
// Readback'te yaygın çekim biçimleri: "holding position" = "hold position".
const SYNONYMS: Record<string, string> = { holding: 'hold', holds: 'hold' };

/** Tek karakter, saf sayı veya nokta: konuşulmuş harf/rakam parçası. Yazılmış kod (N7495H, 121.9) birleşmez. */
function isPiece(t: string): boolean {
  return t === '.' || t.length === 1 || /^\d+$/.test(t);
}

/** Metni karşılaştırılabilir belirteçlere çevirir: sayılar, harfler ve kod parçaları birleşir. */
export function normalizeTokens(text: string): string[] {
  // Noktalama ayırıcıdır ('|'); yalnızca sayı içindeki nokta (121.9) korunur.
  const cleaned = text
    .toLowerCase()
    // "take off" ve "takeoff" aynı kabul edilir
    .replace(/\btake[\s-]+off\b/g, 'takeoff')
    .replace(/-/g, '')
    .replace(/[^a-z0-9.\s]/g, ' | ')
    .replace(/\.(?!\d)/g, ' | ');
  const words: string[] = [];
  for (const w of cleaned.split(/\s+/).filter(Boolean)) {
    if (w === '|') {
      words.push('|');
      continue;
    }
    if (w === 'thousand') {
      words.push((words.pop() ?? '') + '000');
      continue;
    }
    words.push(NUMBERS[w] ?? LETTERS[w] ?? SIDES[w] ?? SYMBOLS[w] ?? SYNONYMS[w] ?? w);
  }
  const merged: string[] = [];
  let prevPiece = false;
  for (const t of words) {
    if (t === '|') {
      prevPiece = false;
      continue;
    }
    if (!isPiece(t)) {
      merged.push(t);
      prevPiece = false;
      continue;
    }
    const last = merged.length - 1;
    // Ondalıklı sayıdan sonra gelen harf (ör. "niner November") yeni bir kod başlatır.
    const afterDecimal = prevPiece && merged[last]!.includes('.') && /^[a-z]$/.test(t);
    if (prevPiece && !afterDecimal) merged[last] += t;
    else merged.push(t);
    prevPiece = true;
  }
  // Baştaki sıfırlar önemsiz: "01" ve "1" (pist), "070" ve "70" (heading) aynı kabul edilir.
  return merged.map((t) => t.replace(/(^|[^\d.])0+(?=\d)/g, '$1'));
}

/** `needle` belirteç dizisi `haystack` içinde ardışık olarak geçiyor mu? */
export function containsSequence(haystack: string[], needle: string[]): boolean {
  if (needle.length === 0) return false;
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    if (needle.every((t, j) => haystack[i + j] === t)) return true;
  }
  return false;
}

export interface DiffOp {
  type: 'match' | 'sub' | 'del' | 'ins';
  expected?: string;
  typed?: string;
}

/** Kelime düzeyinde Levenshtein hizalaması. */
export function diffTokens(
  expected: string[],
  typed: string[],
): { ops: DiffOp[]; distance: number } {
  const n = expected.length;
  const m = typed.length;
  const d: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) d[i]![0] = i;
  for (let j = 0; j <= m; j++) d[0]![j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = expected[i - 1] === typed[j - 1] ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
    }
  }
  const ops: DiffOp[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (
      i > 0 &&
      j > 0 &&
      d[i]![j] === d[i - 1]![j - 1]! + (expected[i - 1] === typed[j - 1] ? 0 : 1)
    ) {
      const same = expected[i - 1] === typed[j - 1];
      ops.push({ type: same ? 'match' : 'sub', expected: expected[i - 1], typed: typed[j - 1] });
      i--;
      j--;
    } else if (i > 0 && d[i]![j] === d[i - 1]![j]! + 1) {
      ops.push({ type: 'del', expected: expected[i - 1] });
      i--;
    } else {
      ops.push({ type: 'ins', typed: typed[j - 1] });
      j--;
    }
  }
  return { ops: ops.reverse(), distance: d[n]![m]! };
}
