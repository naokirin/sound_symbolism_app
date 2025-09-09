// analyzer.ts 内に追加
export const impressionAxis: Record<string, Record<string, number>> = {
  "明るい": { bright: 1, heavy: 0, soft: 1 },
  "暗い": { bright: 0, heavy: 1, soft: 0 },
  "重い": { bright: 0, heavy: 1, soft: 0 },
  "軽快": { bright: 1, heavy: 0, soft: 1 },
  "柔らかい": { bright: 0, heavy: 0, soft: 1 },
  "硬い": { bright: 0, heavy: 1, soft: 0 },
  "力強い": { bright: 0, heavy: 1, soft: 0 },
  "優雅": { bright: 1, heavy: 0, soft: 1 },
  "繊細": { bright: 1, heavy: 0, soft: 1 },
  "安定": { bright: 0, heavy: 1, soft: 1 },
  // 必要に応じて追加
};

export function computeImpressionScores(details: Record<string, string[]>) {
  const axes = { bright: 0, heavy: 0, soft: 0 };
  for (const words of Object.values(details)) {
    for (const word of words) {
      if (impressionAxis[word]) {
        axes.bright += impressionAxis[word].bright;
        axes.heavy += impressionAxis[word].heavy;
        axes.soft += impressionAxis[word].soft;
      }
    }
  }
  return axes;
}

// 総合コメントを印象軸ベースで生成
export function generateImpressionComment(axes: { bright: number; heavy: number; soft: number }): string {
  const parts = [];
  if (axes.bright > axes.heavy && axes.bright > axes.soft) parts.push("明るい印象です");
  if (axes.heavy > axes.bright && axes.heavy > axes.soft) parts.push("重厚な印象です");
  if (axes.soft > axes.bright && axes.soft > axes.heavy) parts.push("柔らかい印象です");
  if (parts.length === 0) parts.push("バランスの取れた印象です");
  return parts.join("。");
}

export interface Rules {
  phoneme: {
    consonants: Record<string, string[]>;
    vowels: Record<string, string[]>;
    special: Record<string, string[]>;
  };
  structure: {
    repetition: Record<string, string[]>;
    ending: Record<string, string[]>;
    length: Record<string, string[]>;
  };
  rhyme: Record<string, string[]>;
  start: {
    consonants: Record<string, string[]>;
    vowels: Record<string, string[]>;
  };
}

export interface AnalysisResult {
  summary: string;
  details: Record<string, string[]>;
}

// ひらがな→簡易ローマ字マッピング
const mapping: Record<string, string> = {
  "あ": "a","い": "i","う": "u","え": "e","お": "o",
  "か": "k","き": "k","く": "k","け": "k","こ": "k",
  "さ": "s","し": "s","す": "s","せ": "s","そ": "s",
  "た": "t","ち": "t","つ": "t","て": "t","と": "t",
  "な": "n","に": "n","ぬ": "n","ね": "n","の": "n",
  "は": "h","ひ": "h","ふ": "h","へ": "h","ほ": "h",
  "ま": "m","み": "m","む": "m","め": "m","も": "m",
  "ら": "r","り": "r","る": "r","れ": "r","ろ": "r",
  "わ": "w","を": "w",
  "や": "y","ゆ": "y","よ": "y",
  "ん": "n","っ": "っ","ー": "ー"
};

export function analyzeWord(word: string, rules: Rules): AnalysisResult {
  const details: Record<string, string[]> = {
    start: [],
    end: [],
    length: [],
    repetition: []
  };

  const startChar = word[0];
  const endChar = word[word.length - 1];
  const startSymbol = mapping[startChar];
  const endSymbol = mapping[endChar];

  // 開始音
  if (rules.start.consonants[startSymbol]) details.start.push(...rules.start.consonants[startSymbol]);
  if (rules.start.vowels[startSymbol]) details.start.push(...rules.start.vowels[startSymbol]);

  // 終了音
  if (rules.structure.ending[endSymbol]) details.end.push(...rules.structure.ending[endSymbol]);

  // 長さ
  if (word.length <= 2) details.length.push(...rules.structure.length.short);
  else if (word.length <= 4) details.length.push(...rules.structure.length.medium);
  else details.length.push(...rules.structure.length.long);

  // 繰り返し
  const unique = new Set(word.split(""));
  if (unique.size <= word.length / 2) details.repetition.push(...rules.structure.repetition.double);

  // 総合コメント生成
  const summaryParts: string[] = [];
  for (const [category, words] of Object.entries(details)) {
    if (words.length > 0) {
      const sample = words.slice(0, 2).join("、");
      summaryParts.push(`${category}は${sample}の印象があります`);
    }
  }
  const summary = summaryParts.join("。");

  return { summary, details };
}
