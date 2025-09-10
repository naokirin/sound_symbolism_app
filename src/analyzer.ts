/**
 * 印象語と5軸スコアのマッピング
 * bright: 明るい-暗い, heavy: 重厚-軽薄, soft: 柔らかい-硬い
 * sharp: 鋭い-鈍い, light: 軽やか-重い
 */
export const impressionAxis: Record<string, Record<string, number>> = {
  // 明るさ軸
  "明るい": { bright: 1, heavy: 0, soft: 0, sharp: 0, light: 1 },
  "暗い": { bright: -1, heavy: 0, soft: 0, sharp: 0, light: -1 },

  // 重厚さ軸
  "重い": { bright: -1, heavy: 1, soft: 0, sharp: 0, light: -1 },
  "軽快": { bright: 1, heavy: -1, soft: 0, sharp: 1, light: 1 },
  "重厚": { bright: 0, heavy: 1, soft: 0, sharp: 0, light: -1 },

  // 質感軸
  "柔らかい": { bright: 0, heavy: 0, soft: 1, sharp: -1, light: 0 },
  "硬い": { bright: 0, heavy: 1, soft: -1, sharp: 1, light: 0 },

  // 鋭さ軸
  "鋭い": { bright: 1, heavy: 0, soft: -1, sharp: 1, light: 1 },
  "鈍い": { bright: -1, heavy: 1, soft: 1, sharp: -1, light: -1 },
  "切れ味": { bright: 1, heavy: 0, soft: -1, sharp: 1, light: 1 },

  // 軽やかさ軸
  "軽やか": { bright: 1, heavy: -1, soft: 0, sharp: 0, light: 1 },
  "薄い": { bright: 0, heavy: -1, soft: 0, sharp: 0, light: 1 },
  "風のような": { bright: 1, heavy: -1, soft: 1, sharp: 0, light: 1 },

  // その他の印象語
  "力強い": { bright: 0, heavy: 1, soft: -1, sharp: 0, light: -1 },
  "優雅": { bright: 1, heavy: 0, soft: 1, sharp: 0, light: 1 },
  "繊細": { bright: 1, heavy: -1, soft: 1, sharp: 1, light: 1 },
  "安定": { bright: 0, heavy: 1, soft: 0, sharp: -1, light: -1 },
  "親しみやすい": { bright: 1, heavy: 0, soft: 1, sharp: 0, light: 0 },
  "穏やか": { bright: 0, heavy: 0, soft: 1, sharp: -1, light: 0 },
  "濁った": { bright: -1, heavy: 1, soft: 0, sharp: -1, light: -1 },
  "ざらついた": { bright: -1, heavy: 1, soft: -1, sharp: 0, light: -1 },
  "明確": { bright: 1, heavy: 0, soft: 0, sharp: 1, light: 1 }
};

/**
 * 印象語から5軸スコアを計算
 * @param details - 分析結果の詳細（印象語の配列）
 * @returns 5軸の印象スコア
 */
export function computeImpressionScores(details: Record<string, string[]>) {
  const axes = { bright: 0, heavy: 0, soft: 0, sharp: 0, light: 0 };
  let totalWords = 0;
  let matchedWords = 0;

  // 各カテゴリの印象語を集計
  for (const words of Object.values(details)) {
    for (const word of words) {
      totalWords++;
      if (impressionAxis[word]) {
        matchedWords++;
        axes.bright += impressionAxis[word].bright || 0;
        axes.heavy += impressionAxis[word].heavy || 0;
        axes.soft += impressionAxis[word].soft || 0;
        axes.sharp += impressionAxis[word].sharp || 0;
        axes.light += impressionAxis[word].light || 0;
      }
    }
  }

  // 信頼度を計算（マッチした印象語の割合）
  const confidence = totalWords > 0 ? matchedWords / totalWords : 0;

  // スコアを正規化（-1.0 〜 1.0の範囲）
  const maxPossibleScore = matchedWords;
  const normalizedAxes = {
    bright: maxPossibleScore > 0 ? axes.bright / maxPossibleScore : 0,
    heavy: maxPossibleScore > 0 ? axes.heavy / maxPossibleScore : 0,
    soft: maxPossibleScore > 0 ? axes.soft / maxPossibleScore : 0,
    sharp: maxPossibleScore > 0 ? axes.sharp / maxPossibleScore : 0,
    light: maxPossibleScore > 0 ? axes.light / maxPossibleScore : 0
  };

  return {
    scores: normalizedAxes,
    rawScores: axes,
    confidence: confidence,
    totalWords: totalWords,
    matchedWords: matchedWords
  };
}

/**
 * 5軸スコアベースで自然言語コメントを生成
 * @param axes - 5軸の印象スコア
 * @returns 自然言語での印象説明
 */
export function generateImpressionComment(axes: { bright: number; heavy: number; soft: number; sharp: number; light: number }): string {
  const parts = [];
  const threshold = 1; // 特徴的とみなすスコアの閾値

  // 各軸で最も特徴的な傾向を抽出
  if (Math.abs(axes.bright) >= threshold) {
    parts.push(axes.bright > 0 ? "明るく" : "暗く");
  }

  if (Math.abs(axes.heavy) >= threshold) {
    parts.push(axes.heavy > 0 ? "重厚で" : "軽やかで");
  }

  if (Math.abs(axes.soft) >= threshold) {
    parts.push(axes.soft > 0 ? "柔らかい" : "硬い");
  }

  if (Math.abs(axes.sharp) >= threshold) {
    parts.push(axes.sharp > 0 ? "鋭い" : "鈍い");
  }

  if (Math.abs(axes.light) >= threshold) {
    parts.push(axes.light > 0 ? "軽快な" : "重い");
  }

  // コメント生成
  if (parts.length === 0) {
    return "バランスの取れた中性的な印象です";
  } else if (parts.length === 1) {
    return `${parts[0]}印象です`;
  } else {
    const lastPart = parts.pop();
    return `${parts.join("、")}、${lastPart}印象です`;
  }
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

export interface PhonemeAnalysis {
  consonants: Record<string, string[]>;
  vowels: Record<string, string[]>;
  special: Record<string, string[]>;
}

export interface SoundAnalysisResult {
  summary: string;
  details: Record<string, string[]>;
  phonemeAnalysis: PhonemeAnalysis;
  impressionScores: {
    bright: number;
    heavy: number;
    soft: number;
    sharp: number;
    light: number;
  };
  confidence: number;
}

export interface AnalysisResult {
  summary: string;
  details: Record<string, string[]>;
}

// スコアリング関連の型定義
export interface ScoringRule {
  category: string;
  pattern: string;
  score: number;
  weight: number;
  description: string;
}

export interface ExtendedRules extends Rules {
  scoring?: {
    phoneme: {
      consonants: Record<string, Record<string, ScoringRule>>;
      vowels: Record<string, Record<string, ScoringRule>>;
    };
    structure: {
      repetition: {
        double: Record<string, ScoringRule>;
        triple_or_more: Record<string, ScoringRule>;
      };
      ending: {
        vowel: Record<string, ScoringRule>;
        n: Record<string, ScoringRule>;
      };
      length: {
        short: Record<string, ScoringRule>;
        medium: Record<string, ScoringRule>;
        long: Record<string, ScoringRule>;
      };
    };
  };
}

export interface CategoryScore {
  category: string;
  score: number;
  maxScore: number;
  confidence: number;
  appliedRules: string[];
}

export interface ScoringResult {
  totalScore: number;
  maxPossibleScore: number;
  normalizedScore: number;
  categoryScores: CategoryScore[];
  confidence: number;
  breakdown: Record<string, number>;
}

export interface ExtendedAnalysisResult extends AnalysisResult {
  scoring?: ScoringResult;
  confidence?: number;
  metadata?: {
    analysisVersion: string;
    timestamp: string;
    rulesVersion: string;
  };
}

/**
 * ひらがな→訓令式ローマ字変換関数
 * @param text - 変換対象のひらがな・カタカナ文字列
 * @returns 訓令式ローマ字文字列
 */
export function toKunreiRomaji(text: string): string {
  const kunreiMapping: Record<string, string> = {
    // あ行
    "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
    "ア": "a", "イ": "i", "ウ": "u", "エ": "e", "オ": "o",
    
    // か行
    "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko",
    "カ": "ka", "キ": "ki", "ク": "ku", "ケ": "ke", "コ": "ko",
    "が": "ga", "ぎ": "gi", "ぐ": "gu", "げ": "ge", "ご": "go",
    "ガ": "ga", "ギ": "gi", "グ": "gu", "ゲ": "ge", "ゴ": "go",
    
    // さ行 - 訓令式の特徴
    "さ": "sa", "し": "si", "す": "su", "せ": "se", "そ": "so",
    "サ": "sa", "シ": "si", "ス": "su", "セ": "se", "ソ": "so",
    "ざ": "za", "じ": "zi", "ず": "zu", "ぜ": "ze", "ぞ": "zo",
    "ザ": "za", "ジ": "zi", "ズ": "zu", "ゼ": "ze", "ゾ": "zo",
    
    // た行 - 訓令式の特徴
    "た": "ta", "ち": "ti", "つ": "tu", "て": "te", "と": "to",
    "タ": "ta", "チ": "ti", "ツ": "tu", "テ": "te", "ト": "to",
    "だ": "da", "ぢ": "di", "づ": "du", "で": "de", "ど": "do",
    "ダ": "da", "ヂ": "di", "ヅ": "du", "デ": "de", "ド": "do",
    
    // な行
    "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
    "ナ": "na", "ニ": "ni", "ヌ": "nu", "ネ": "ne", "ノ": "no",
    
    // は行 - 訓令式の特徴
    "は": "ha", "ひ": "hi", "ふ": "hu", "へ": "he", "ほ": "ho",
    "ハ": "ha", "ヒ": "hi", "フ": "hu", "ヘ": "he", "ホ": "ho",
    "ば": "ba", "び": "bi", "ぶ": "bu", "べ": "be", "ぼ": "bo",
    "バ": "ba", "ビ": "bi", "ブ": "bu", "ベ": "be", "ボ": "bo",
    "ぱ": "pa", "ぴ": "pi", "ぷ": "pu", "ぺ": "pe", "ぽ": "po",
    "パ": "pa", "ピ": "pi", "プ": "pu", "ペ": "pe", "ポ": "po",
    
    // ま行
    "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
    "マ": "ma", "ミ": "mi", "ム": "mu", "メ": "me", "モ": "mo",
    
    // や行
    "や": "ya", "ゆ": "yu", "よ": "yo",
    "ヤ": "ya", "ユ": "yu", "ヨ": "yo",
    
    // ら行
    "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
    "ラ": "ra", "リ": "ri", "ル": "ru", "レ": "re", "ロ": "ro",
    
    // わ行
    "わ": "wa", "ゐ": "wi", "ゑ": "we", "を": "wo", "ん": "n",
    "ワ": "wa", "ヰ": "wi", "ヱ": "we", "ヲ": "wo", "ン": "n",
    
    // 拗音 - 訓令式の特徴
    "きゃ": "kya", "きゅ": "kyu", "きょ": "kyo",
    "キャ": "kya", "キュ": "kyu", "キョ": "kyo",
    "しゃ": "sya", "しゅ": "syu", "しょ": "syo",
    "シャ": "sya", "シュ": "syu", "ショ": "syo",
    "ちゃ": "tya", "ちゅ": "tyu", "ちょ": "tyo",
    "チャ": "tya", "チュ": "tyu", "チョ": "tyo",
    "にゃ": "nya", "にゅ": "nyu", "にょ": "nyo",
    "ニャ": "nya", "ニュ": "nyu", "ニョ": "nyo",
    "ひゃ": "hya", "ひゅ": "hyu", "ひょ": "hyo",
    "ヒャ": "hya", "ヒュ": "hyu", "ヒョ": "hyo",
    "みゃ": "mya", "みゅ": "myu", "みょ": "myo",
    "ミャ": "mya", "ミュ": "myu", "ミョ": "myo",
    "りゃ": "rya", "りゅ": "ryu", "りょ": "ryo",
    "リャ": "rya", "リュ": "ryu", "リョ": "ryo",
    "ぎゃ": "gya", "ぎゅ": "gyu", "ぎょ": "gyo",
    "ギャ": "gya", "ギュ": "gyu", "ギョ": "gyo",
    "じゃ": "zya", "じゅ": "zyu", "じょ": "zyo",
    "ジャ": "zya", "ジュ": "zyu", "ジョ": "zyo",
    "びゃ": "bya", "びゅ": "byu", "びょ": "byo",
    "ビャ": "bya", "ビュ": "byu", "ビョ": "byo",
    "ぴゃ": "pya", "ぴゅ": "pyu", "ぴょ": "pyo",
    "ピャ": "pya", "ピュ": "pyu", "ピョ": "pyo",
    
    // 小文字（捨て仮名・拗音構成要素）
    "ゃ": "ya", "ゅ": "yu", "ょ": "yo",
    "ャ": "ya", "ュ": "yu", "ョ": "yo",
    "ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o",
    "ァ": "a", "ィ": "i", "ゥ": "u", "ェ": "e", "ォ": "o",
    
    // 特殊文字
    "っ": "tu", "ッ": "tu",
    "ー": "ー"
  };

  let result = "";
  
  for (let i = 0; i < text.length; i++) {
    // 拗音（2文字の組み合わせ）を先にチェック
    if (i < text.length - 1) {
      const twoChar = text.slice(i, i + 2);
      if (kunreiMapping[twoChar]) {
        result += kunreiMapping[twoChar];
        i++; // 次の文字をスキップ
        continue;
      }
    }
    
    // 単一文字をチェック
    const char = text[i];
    if (kunreiMapping[char]) {
      result += kunreiMapping[char];
    } else {
      // 変換できない文字はそのまま
      result += char;
    }
  }
  
  return result;
}

/**
 * 音素分析を実行
 * @param text - 分析対象のひらがな・カタカナ文字列
 * @param rules - 音象徴ルール定義
 * @returns 音素レベルの分析結果
 */
export function analyzePhonemes(text: string, rules: Rules): PhonemeAnalysis {
  const result: PhonemeAnalysis = {
    consonants: {},
    vowels: {},
    special: {}
  };

  // 訓令式ローマ字に変換
  let romaji = toKunreiRomaji(text);

  // 長音の処理（直前の母音を繰り返す）
  let processedRomaji = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === 'ー' && i > 0) {
      const prevCharRomaji = toKunreiRomaji(text[i - 1]);
      const lastVowel = prevCharRomaji.slice(-1);
      if ('aiueo'.includes(lastVowel)) {
        processedRomaji += lastVowel;
      } else {
        processedRomaji += toKunreiRomaji(text[i]);
      }
    } else {
      processedRomaji += toKunreiRomaji(text[i]);
    }
  }
  romaji = processedRomaji;

  // 促音の処理（tu -> 後続の子音を重複）
  romaji = romaji.replace(/tu(.)/g, '$1$1');

  // 特殊文字の分析（元のテキストから）
  for (const char of text) {
    if (rules.phoneme.special[char]) {
      if (!result.special[char]) {
        result.special[char] = [];
      }
      result.special[char].push(...rules.phoneme.special[char]);
    }
  }

  // 音素に分解して分析
  for (const char of romaji) {
    // 子音の分析
    if (rules.phoneme.consonants[char]) {
      if (!result.consonants[char]) {
        result.consonants[char] = [];
      }
      result.consonants[char].push(...rules.phoneme.consonants[char]);
    }
    // 母音の分析
    else if (rules.phoneme.vowels[char]) {
      if (!result.vowels[char]) {
        result.vowels[char] = [];
      }
      result.vowels[char].push(...rules.phoneme.vowels[char]);
    }
  }

  return result;
}

// パフォーマンス最適化機能
// キャッシュとメモ化の実装

// LRUキャッシュの実装
class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, V>;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key: K): V | undefined {
    if (this.cache.has(key)) {
      // アクセスされたアイテムを最新に移動
      const value = this.cache.get(key)!;
      this.cache.delete(key);
      this.cache.set(key, value);
      return value;
    }
    return undefined;
  }

  set(key: K, value: V): void {
    if (this.cache.has(key)) {
      // 既存のキーを削除
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // 容量超過時は最も古いアイテムを削除
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// グローバルキャッシュインスタンス
const phonemeAnalysisCache = new LRUCache<string, PhonemeAnalysis>(1000);
const scoringCache = new LRUCache<string, ScoringResult>(500);
const normalizedTextCache = new LRUCache<string, string>(2000);

// テキスト正規化のメモ化
function memoizedNormalizeText(text: string): string {
  const cached = normalizedTextCache.get(text);
  if (cached !== undefined) {
    return cached;
  }

  // テキスト正規化処理
  let normalized = text.trim();

  // 全角英数字を半角に変換
  normalized = normalized.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (char) => {
    return String.fromCharCode(char.charCodeAt(0) - 0xFEE0);
  });

  // 不要な文字を除去（ひらがな、カタカナ、長音、促音、小文字以外）
  normalized = normalized.replace(/[^\u3041-\u3096\u30A1-\u30F6\u30FC\u3063\u3083\u3085\u3087\u308E\u30C1\u30E3\u30E5\u30E7\u30A1\u30A3\u30A5\u30A7\u30A9]/g, '');

  normalizedTextCache.set(text, normalized);
  return normalized;
}

// 音素分析のメモ化版
function memoizedAnalyzePhonemes(text: string, rules: Rules): PhonemeAnalysis {
  const cacheKey = `${text}:${JSON.stringify(rules).slice(0, 100)}`; // ルールの一部をキーに含める
  const cached = phonemeAnalysisCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  const result = analyzePhonemes(text, rules);
  phonemeAnalysisCache.set(cacheKey, result);
  return result;
}

// スコアリング計算のメモ化版
function memoizedCalculateScoring(text: string, rules: ExtendedRules): ScoringResult {
  const cacheKey = `${text}:${JSON.stringify(rules.scoring || {}).slice(0, 100)}`;
  const cached = scoringCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  const result = calculateScoring(text, rules);
  scoringCache.set(cacheKey, result);
  return result;
}

// バッチ処理用の最適化された分析関数
export function analyzeBatch(texts: string[], rules: ExtendedRules, includeScoring: boolean = false): Map<string, AnalysisResult | ExtendedAnalysisResult> {
  const results = new Map<string, AnalysisResult | ExtendedAnalysisResult>();
  const startTime = performance.now();

  // テキストを長さでソートして効率的に処理
  const sortedTexts = [...texts].sort((a, b) => a.length - b.length);

  for (const text of sortedTexts) {
    try {
      const normalizedText = memoizedNormalizeText(text);
      if (!normalizedText) {
        continue; // 空のテキストをスキップ
      }

      const result = analyzeWord(normalizedText, rules, includeScoring);
      results.set(text, result);

      // 500msごとにブレークしてUI応答性を保つ
      if (performance.now() - startTime > 500) {
        // 非同期的に残りを処理
        setTimeout(() => {
          const remainingTexts = sortedTexts.slice(results.size);
          if (remainingTexts.length > 0) {
            analyzeBatch(remainingTexts, rules, includeScoring);
          }
        }, 10);
        break;
      }
    } catch (error) {
      console.warn(`Failed to analyze text: ${text}`, error);
      continue;
    }
  }

  return results;
}

// 大量テキスト処理用のチャンク処理
export function analyzeTextChunks(text: string, rules: ExtendedRules, chunkSize: number = 50): Promise<ExtendedAnalysisResult[]> {
  return new Promise((resolve, reject) => {
    try {
      // テキストをチャンクに分割
      const chunks: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize) {
        chunks.push(text.slice(i, i + chunkSize));
      }

      const results: ExtendedAnalysisResult[] = [];
      let processedChunks = 0;

      const processChunk = (chunkIndex: number) => {
        if (chunkIndex >= chunks.length) {
          resolve(results);
          return;
        }

        try {
          const chunk = chunks[chunkIndex];
          const result = analyzeWord(chunk, rules, true);
          if ('scoring' in result && result.scoring) {
            results.push(result as ExtendedAnalysisResult);
          }

          processedChunks++;

          // 次のチャンクを非同期で処理
          setTimeout(() => processChunk(chunkIndex + 1), 1);
        } catch (error) {
          console.warn(`Failed to process chunk ${chunkIndex}:`, error);
          processedChunks++;
          setTimeout(() => processChunk(chunkIndex + 1), 1);
        }
      };

      processChunk(0);
    } catch (error) {
      reject(error);
    }
  });
}

// キャッシュ管理関数
export function clearAnalysisCache(): void {
  phonemeAnalysisCache.clear();
  scoringCache.clear();
  normalizedTextCache.clear();
}

export function getCacheStats(): { phoneme: number; scoring: number; normalized: number } {
  return {
    phoneme: phonemeAnalysisCache.size(),
    scoring: scoringCache.size(),
    normalized: normalizedTextCache.size()
  };
}

// Web Worker用の分析関数（将来の拡張用）
export function createAnalysisWorker(): Worker | null {
  if (typeof Worker === 'undefined') {
    return null; // Web Worker非対応環境
  }

  const workerCode = `
    // Web Worker内での分析処理
    self.onmessage = function(e) {
      const { text, rules, includeScoring } = e.data;
      
      try {
        // 簡単な分析処理（実際の実装では複雑な計算を行う）
        const result = {
          text: text,
          timestamp: Date.now(),
          simplified: true
        };
        
        self.postMessage({ success: true, result });
      } catch (error) {
        self.postMessage({ success: false, error: error.message });
      }
    };
  `;

  const blob = new Blob([workerCode], { type: 'application/javascript' });
  return new Worker(URL.createObjectURL(blob));
}

// パフォーマンス監視
export function measurePerformance<T>(fn: () => T, label: string): T {
  const start = performance.now();
  const result = fn();
  const end = performance.now();

  if (end - start > 100) { // 100ms以上の処理を警告
    console.warn(`Performance warning: ${label} took ${(end - start).toFixed(2)}ms`);
  }

  return result;
}

// エラーハンドリングと検証機能

// カスタムエラークラス
export class AnalysisError extends Error {
  public code: string;
  public details?: any;

  constructor(message: string, code: string, details?: any) {
    super(message);
    this.name = 'AnalysisError';
    this.code = code;
    this.details = details;
  }
}

// 入力検証関数
export function validateInput(text: string): { isValid: boolean; error?: string } {
  if (!text || typeof text !== 'string') {
    return {
      isValid: false,
      error: '入力テキストが無効です。文字列を入力してください。'
    };
  }

  if (text.trim().length === 0) {
    return {
      isValid: false,
      error: '空のテキストは分析できません。ひらがな・カタカナを入力してください。'
    };
  }

  if (text.length > 100) {
    return {
      isValid: false,
      error: 'テキストが長すぎます。100文字以内で入力してください。'
    };
  }

  // ひらがな・カタカナ・小文字・記号のみ許可（小文字の拗音・捨て仮名を含む）
  const validChars = /^[\u3041-\u3096\u30A1-\u30F6\u30FC\u3063\u3083\u3085\u3087\u308E\u30C1\u30E3\u30E5\u30E7\u30A1\u30A3\u30A5\u30A7\u30A9\s]*$/;
  if (!validChars.test(text)) {
    return {
      isValid: false,
      error: 'ひらがな・カタカナのみ入力可能です。英数字や漢字は使用できません。'
    };
  }

  return { isValid: true };
}

// ルールファイル検証
export function validateRules(rules: any): { isValid: boolean; error?: string } {
  if (!rules || typeof rules !== 'object') {
    return {
      isValid: false,
      error: 'ルールファイルの形式が無効です。'
    };
  }

  // 必須セクションの確認
  const requiredSections = ['phoneme', 'structure', 'rhyme', 'start'];
  for (const section of requiredSections) {
    if (!rules[section]) {
      return {
        isValid: false,
        error: `ルールファイルに必須セクション '${section}' がありません。`
      };
    }
  }

  // phonemeセクションの詳細確認
  if (!rules.phoneme.consonants || !rules.phoneme.vowels) {
    return {
      isValid: false,
      error: 'ルールファイルの音素セクションが不完全です。'
    };
  }

  // スコアリングルールの検証（存在する場合）
  if (rules.scoring) {
    if (!rules.scoring.phoneme || !rules.scoring.structure) {
      return {
        isValid: false,
        error: 'スコアリングルールの構造が無効です。'
      };
    }
  }

  return { isValid: true };
}

// エラーレポート生成
export function generateErrorReport(error: Error, context?: any): string {
  const timestamp = new Date().toISOString();
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown';

  let report = `エラーレポート (${timestamp})\n`;
  report += `エラー名: ${error.name}\n`;
  report += `メッセージ: ${error.message}\n`;

  if (error instanceof AnalysisError) {
    report += `エラーコード: ${error.code}\n`;
    if (error.details) {
      report += `詳細: ${JSON.stringify(error.details, null, 2)}\n`;
    }
  }

  if (error.stack) {
    report += `スタックトレース:\n${error.stack}\n`;
  }

  if (context) {
    report += `コンテキスト: ${JSON.stringify(context, null, 2)}\n`;
  }

  report += `ブラウザ: ${userAgent}\n`;

  return report;
}

// 安全な分析実行関数
export function safeAnalyzeWord(
  word: string,
  rules: Rules | ExtendedRules,
  includeScoring: boolean = false
): { result?: AnalysisResult | ExtendedAnalysisResult; error?: AnalysisError } {
  try {
    // 入力検証
    const inputValidation = validateInput(word);
    if (!inputValidation.isValid) {
      throw new AnalysisError(
        inputValidation.error || '入力が無効です',
        'INVALID_INPUT',
        { input: word }
      );
    }

    // ルール検証
    const rulesValidation = validateRules(rules);
    if (!rulesValidation.isValid) {
      throw new AnalysisError(
        rulesValidation.error || 'ルールが無効です',
        'INVALID_RULES'
      );
    }

    // 分析実行
    const result = analyzeWord(word, rules, includeScoring);
    return { result };

  } catch (error) {
    if (error instanceof AnalysisError) {
      return { error };
    }

    // 予期しないエラーをAnalysisErrorでラップ
    const analysisError = new AnalysisError(
      'システムエラーが発生しました。しばらく時間をおいて再度お試しください。',
      'SYSTEM_ERROR',
      { originalError: error.message }
    );

    return { error: analysisError };
  }
}

// フォールバック分析（エラー時の簡易分析）
export function fallbackAnalysis(text: string): AnalysisResult {
  const normalizedText = text.trim();
  const length = normalizedText.length;

  // 基本的な長さベースの分析
  const lengthAnalysis = length <= 2 ? '短い' : length <= 4 ? '中程度' : '長い';

  // 簡単な音の特徴分析
  const hasHardSounds = /[かきくけこがぎぐげごたちつてとだぢづでどぱぴぷぺぽばびぶべぼ]/.test(normalizedText);
  const hasSoftSounds = /[なにぬねのまみむめもやゆよらりるれろわをん]/.test(normalizedText);
  const hasBrightSounds = /[あいえ]/.test(normalizedText);

  const impressions: string[] = [];
  if (hasHardSounds) impressions.push('硬い');
  if (hasSoftSounds) impressions.push('柔らかい');
  if (hasBrightSounds) impressions.push('明るい');

  const summary = impressions.length > 0
    ? `この言葉は${impressions.join('、')}印象で、${lengthAnalysis}響きを持っています。`
    : `この言葉は${lengthAnalysis}響きを持っています。`;

  return {
    summary,
    details: {
      length: [lengthAnalysis],
      impression: impressions,
      fallback: ['簡易分析モード']
    }
  };
}

// ユーザーフレンドリーなエラーメッセージ変換
export function getUserFriendlyErrorMessage(error: AnalysisError): string {
  const messages: Record<string, string> = {
    'INVALID_INPUT': '入力内容に問題があります。ひらがな・カタカナで入力してください。',
    'INVALID_RULES': 'システムの設定ファイルに問題があります。ページを再読み込みしてください。',
    'SCORING_ERROR': 'スコア計算中にエラーが発生しました。基本分析のみ表示されます。',
    'PERFORMANCE_ERROR': '処理に時間がかかりすぎています。短いテキストで再度お試しください。',
    'CACHE_ERROR': 'キャッシュの問題が発生しました。ページを再読み込みしてください。',
    'SYSTEM_ERROR': 'システムエラーが発生しました。しばらく時間をおいて再度お試しください。'
  };

  return messages[error.code] || error.message || '不明なエラーが発生しました。';
}

// 詳細なログ機能
export function logAnalysisEvent(eventType: string, data?: any): void {
  if (typeof console !== 'undefined') {
    const timestamp = new Date().toISOString();
    const logData = {
      timestamp,
      eventType,
      data,
      cacheStats: getCacheStats()
    };

    console.log(`[Analysis] ${eventType}:`, logData);
  }
}

// システム状態診断
export function systemDiagnostics(): {
  status: 'healthy' | 'warning' | 'error';
  details: Record<string, any>;
} {
  const details: Record<string, any> = {};
  let status: 'healthy' | 'warning' | 'error' = 'healthy';

  // パフォーマンス確認
  const start = performance.now();
  // 軽い計算を実行
  for (let i = 0; i < 1000; i++) {
    Math.random() * Math.random();
  }
  const responseTime = performance.now() - start;
  details.responseTime = `${responseTime.toFixed(2)}ms`;

  if (responseTime > 50) {
    status = 'warning';
    details.performance = 'Slow response detected';
  }

  // メモリ使用量確認
  if (typeof performance !== 'undefined' && performance.memory) {
    const memoryInfo = performance.memory;
    details.memory = {
      used: `${(memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
      total: `${(memoryInfo.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
      limit: `${(memoryInfo.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`
    };

    if (memoryInfo.usedJSHeapSize / memoryInfo.jsHeapSizeLimit > 0.8) {
      status = 'warning';
      details.memoryWarning = 'High memory usage detected';
    }
  }

  // キャッシュ状態確認
  const cacheStats = getCacheStats();
  details.cache = cacheStats;

  if (cacheStats.phoneme > 800 || cacheStats.scoring > 400) {
    details.cacheWarning = 'Cache approaching capacity';
  }

  return { status, details };
}
// スコア計算エンジン
export function calculateScoring(text: string, rules: ExtendedRules): ScoringResult {
  const startTime = performance.now();

  if (!rules.scoring) {
    throw new Error('Scoring rules not found');
  }

  // 正規化されたテキストを使用
  const normalizedText = memoizedNormalizeText(text);
  const phonemeAnalysis = memoizedAnalyzePhonemes(normalizedText, rules);

  const categories = ['hardness', 'softness', 'brightness', 'heaviness', 'sharpness'];
  const categoryScores: CategoryScore[] = [];

  // 各カテゴリのスコア計算
  for (const category of categories) {
    const categoryScore = calculateCategoryScore(normalizedText, phonemeAnalysis, rules, category);
    categoryScores.push(categoryScore);
  }

  // 全体スコア計算
  const totalScore = categoryScores.reduce((sum, cat) => sum + cat.score, 0);
  const maxPossibleScore = categoryScores.reduce((sum, cat) => sum + cat.maxScore, 0);
  const normalizedScore = normalizeScore(totalScore, maxPossibleScore);

  // 信頼度計算（各カテゴリの信頼度の平均）
  const confidence = categoryScores.reduce((sum, cat) => sum + cat.confidence, 0) / categoryScores.length;

  // 詳細内訳
  const breakdown: Record<string, number> = {};
  categoryScores.forEach(cat => {
    breakdown[cat.category] = cat.score / cat.maxScore;
  });

  const endTime = performance.now();
  const processingTime = endTime - startTime;

  // 500ms以内保証のチェック
  if (processingTime > 500) {
    console.warn(`Scoring calculation took ${processingTime}ms, exceeding 500ms target`);
  }

  return {
    totalScore,
    maxPossibleScore,
    normalizedScore,
    categoryScores,
    confidence,
    breakdown
  };
}

export function calculateCategoryScore(
  text: string,
  phonemeAnalysis: PhonemeAnalysis,
  rules: ExtendedRules,
  category: string
): CategoryScore {
  if (!rules.scoring) {
    throw new Error('Scoring rules not found');
  }

  let totalScore = 0;
  let maxScore = 0;
  let weightedConfidence = 0;
  let totalWeight = 0;
  const appliedRules: string[] = [];

  // 子音のスコア計算
  for (const [phoneme, impressions] of Object.entries(phonemeAnalysis.consonants)) {
    const scoringData = rules.scoring.phoneme.consonants[phoneme]?.[category];
    if (scoringData) {
      const count = impressions.length;
      totalScore += scoringData.score * scoringData.weight * count;
      maxScore += scoringData.weight * count;
      weightedConfidence += scoringData.weight * count;
      totalWeight += scoringData.weight * count;
      appliedRules.push(`子音-${phoneme}`);
    }
  }

  // 母音のスコア計算
  for (const [phoneme, impressions] of Object.entries(phonemeAnalysis.vowels)) {
    const scoringData = rules.scoring.phoneme.vowels[phoneme]?.[category];
    if (scoringData) {
      const count = impressions.length;
      totalScore += scoringData.score * scoringData.weight * count;
      maxScore += scoringData.weight * count;
      weightedConfidence += scoringData.weight * count;
      totalWeight += scoringData.weight * count;
      appliedRules.push(`母音-${phoneme}`);
    }
  }

  // 構造的特徴のスコア計算
  const structuralScore = calculateStructuralScore(text, rules, category);
  totalScore += structuralScore.score;
  maxScore += structuralScore.maxScore;
  weightedConfidence += structuralScore.confidence;
  totalWeight += structuralScore.weight;
  appliedRules.push(...structuralScore.appliedRules);

  // 信頼度計算
  const confidence = totalWeight > 0 ? weightedConfidence / totalWeight : 0;

  return {
    category,
    score: totalScore,
    maxScore: Math.max(maxScore, 1), // 0除算防止
    confidence: Math.min(confidence, 1), // 1.0以下に制限
    appliedRules
  };
}

function calculateStructuralScore(
  text: string,
  rules: ExtendedRules,
  category: string
): { score: number; maxScore: number; confidence: number; weight: number; appliedRules: string[] } {
  if (!rules.scoring?.structure) {
    return { score: 0, maxScore: 0, confidence: 0, weight: 0, appliedRules: [] };
  }

  let totalScore = 0;
  let maxScore = 0;
  let weightedConfidence = 0;
  let totalWeight = 0;
  const appliedRules: string[] = [];

  // 繰り返し構造の分析
  const hasDoublePattern = /(.)\1/.test(text);
  const hasTriplePattern = /(.)\1\1/.test(text);

  if (hasTriplePattern) {
    const scoringData = rules.scoring.structure.repetition.triple_or_more[category];
    if (scoringData) {
      totalScore += scoringData.score * scoringData.weight;
      maxScore += scoringData.weight;
      weightedConfidence += scoringData.weight;
      totalWeight += scoringData.weight;
      appliedRules.push('repetition-triple');
    }
  } else if (hasDoublePattern) {
    const scoringData = rules.scoring.structure.repetition.double[category];
    if (scoringData) {
      totalScore += scoringData.score * scoringData.weight;
      maxScore += scoringData.weight;
      weightedConfidence += scoringData.weight;
      totalWeight += scoringData.weight;
      appliedRules.push('repetition-double');
    }
  }

  // 語尾の分析
  const lastChar = text.slice(-1);
  if ('あいうえお'.includes(lastChar)) {
    const scoringData = rules.scoring.structure.ending.vowel[category];
    if (scoringData) {
      totalScore += scoringData.score * scoringData.weight;
      maxScore += scoringData.weight;
      weightedConfidence += scoringData.weight;
      totalWeight += scoringData.weight;
      appliedRules.push('ending-vowel');
    }
  } else if (lastChar === 'ん') {
    const scoringData = rules.scoring.structure.ending.n[category];
    if (scoringData) {
      totalScore += scoringData.score * scoringData.weight;
      maxScore += scoringData.weight;
      weightedConfidence += scoringData.weight;
      totalWeight += scoringData.weight;
      appliedRules.push('ending-n');
    }
  }

  // 長さの分析
  let lengthCategory: 'short' | 'medium' | 'long';
  if (text.length <= 2) {
    lengthCategory = 'short';
  } else if (text.length <= 4) {
    lengthCategory = 'medium';
  } else {
    lengthCategory = 'long';
  }

  const lengthScoringData = rules.scoring.structure.length[lengthCategory]?.[category];
  if (lengthScoringData) {
    totalScore += lengthScoringData.score * lengthScoringData.weight;
    maxScore += lengthScoringData.weight;
    weightedConfidence += lengthScoringData.weight;
    totalWeight += lengthScoringData.weight;
    appliedRules.push(`長さ-${lengthCategory}`);
  }

  const confidence = totalWeight > 0 ? weightedConfidence / totalWeight : 0;

  return {
    score: totalScore,
    maxScore,
    confidence,
    weight: totalWeight,
    appliedRules
  };
}

export function normalizeScore(score: number, maxScore: number): number {
  if (maxScore === 0) return 0;
  return Math.max(0, Math.min(1, score / maxScore));
}

export function calculateOverallScore(categoryScores: CategoryScore[]): number {
  if (categoryScores.length === 0) return 0;

  const weightedSum = categoryScores.reduce((sum, cat) => {
    return sum + (cat.score / cat.maxScore) * cat.confidence;
  }, 0);

  const totalWeight = categoryScores.reduce((sum, cat) => sum + cat.confidence, 0);

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
}

export function analyzeWord(
  word: string,
  rules: Rules | ExtendedRules,
  includeScoring: boolean = false
): AnalysisResult | ExtendedAnalysisResult {
  return measurePerformance(() => {
    // 正規化されたテキストを使用
    const normalizedWord = memoizedNormalizeText(word);

    const details: Record<string, string[]> = {
      start: [],
      end: [],
      length: [],
      repetition: []
    };

    if (!normalizedWord) {
      // 空のテキストの場合はデフォルト結果を返す
      const baseResult: AnalysisResult = {
        summary: "分析対象のテキストがありません。",
        details
      };
      return baseResult;
    }

    // 音素分析を使用して開始音と終了音を取得
    const phonemeAnalysis = memoizedAnalyzePhonemes(normalizedWord, rules);
    
    // 開始音の分析（最初の文字から音素を抽出）
    const romaji = toKunreiRomaji(normalizedWord);
    const firstChar = romaji[0];
    const lastChar = romaji[romaji.length - 1];

    // 開始音: 子音と母音の両方を確認
    if (rules.start.consonants[firstChar]) {
      details.start.push(...rules.start.consonants[firstChar]);
    }
    if (rules.start.vowels[firstChar]) {
      details.start.push(...rules.start.vowels[firstChar]);
    }

    // phonemeAnalysisからも開始音を取得
    for (const [phoneme, impressions] of Object.entries(phonemeAnalysis.consonants)) {
      if (impressions.length > 0 && rules.start.consonants[phoneme]) {
        details.start.push(...rules.start.consonants[phoneme]);
      }
    }
    for (const [phoneme, impressions] of Object.entries(phonemeAnalysis.vowels)) {
      if (impressions.length > 0 && rules.start.vowels[phoneme]) {
        details.start.push(...rules.start.vowels[phoneme]);
      }
    }

    // 終了音: 最後の文字から音素を確認
    if (rules.structure.ending[lastChar]) {
      details.end.push(...rules.structure.ending[lastChar]);
    }

    // 長さ
    if (normalizedWord.length <= 2) details.length.push(...rules.structure.length.short);
    else if (normalizedWord.length <= 4) details.length.push(...rules.structure.length.medium);
    else details.length.push(...rules.structure.length.long);

    // 繰り返し
    const unique = new Set(normalizedWord.split(""));
    if (unique.size <= normalizedWord.length / 2) details.repetition.push(...rules.structure.repetition.double);

    // 重複を除去
    Object.keys(details).forEach(key => {
      details[key] = [...new Set(details[key])];
    });

    // 総合コメント生成
    const summaryParts: string[] = [];
    const categoryLabels: Record<string, string> = {
      start: '開始音',
      end: '終了音',
      length: '長さ',
      repetition: '繰り返し'
    };
    for (const [category, words] of Object.entries(details)) {
      if (words.length > 0) {
        const sample = words.slice(0, 2).join("、");
        const categoryLabel = categoryLabels[category] || category;
        summaryParts.push(`${categoryLabel}は${sample}の印象があります`);
      }
    }
    const summary = summaryParts.join("。");

    const baseResult: AnalysisResult = { summary, details };

    // スコアリング機能が要求され、ExtendedRulesが提供されている場合
    if (includeScoring && 'scoring' in rules && rules.scoring) {
      try {
        const scoringResult = memoizedCalculateScoring(normalizedWord, rules as ExtendedRules);
        const confidence = scoringResult.confidence;

        const extendedResult: ExtendedAnalysisResult = {
          ...baseResult,
          scoring: scoringResult,
          confidence,
          metadata: {
            analysisVersion: '2.0.0',
            timestamp: new Date().toISOString(),
            rulesVersion: '1.0.0'
          }
        };

        return extendedResult;
      } catch (error) {
        console.warn('Scoring calculation failed:', error);
        // スコアリングに失敗した場合は基本結果を返す
        return baseResult;
      }
    }

    return baseResult;
  }, `analyzeWord(${word})`);
}

/**
 * 音素分析と構造分析を統合した包括的な音象徴分析
 * @param text - 分析対象の文字列
 * @param rules - 音象徴ルール定義
 * @returns 包括的な分析結果
 */
export function analyzeSound(text: string, rules: Rules): SoundAnalysisResult {
  // 既存の構造分析を実行
  const structureAnalysis = analyzeWord(text, rules);

  // 音素分析を実行
  const phonemeAnalysis = analyzePhonemes(text, rules);

  // 印象スコアを計算（構造分析結果を使用）
  const baseScoresResult = computeImpressionScores(structureAnalysis.details);

  // 音素分析結果も印象スコアに統合
  const phonemeDetails: Record<string, string[]> = {};
  for (const consonantWords of Object.values(phonemeAnalysis.consonants)) {
    for (const word of consonantWords) {
      if (!phonemeDetails.phonemes) phonemeDetails.phonemes = [];
      phonemeDetails.phonemes.push(word);
    }
  }
  for (const vowelWords of Object.values(phonemeAnalysis.vowels)) {
    for (const word of vowelWords) {
      if (!phonemeDetails.phonemes) phonemeDetails.phonemes = [];
      phonemeDetails.phonemes.push(word);
    }
  }
  for (const specialWords of Object.values(phonemeAnalysis.special)) {
    for (const word of specialWords) {
      if (!phonemeDetails.phonemes) phonemeDetails.phonemes = [];
      phonemeDetails.phonemes.push(word);
    }
  }

  const phonemeScoresResult = computeImpressionScores(phonemeDetails);

  // スコアを統合（5軸対応）
  const impressionScores = {
    bright: baseScoresResult.scores.bright + phonemeScoresResult.scores.bright,
    heavy: baseScoresResult.scores.heavy + phonemeScoresResult.scores.heavy,
    soft: baseScoresResult.scores.soft + phonemeScoresResult.scores.soft,
    sharp: baseScoresResult.scores.sharp + phonemeScoresResult.scores.sharp,
    light: baseScoresResult.scores.light + phonemeScoresResult.scores.light
  };

  // 信頼度を統合（両方の分析の平均）
  const confidence = (baseScoresResult.confidence + phonemeScoresResult.confidence) / 2;

  // 統合コメント生成
  const enhancedComment = generateImpressionComment(impressionScores);

  return {
    summary: enhancedComment,
    details: structureAnalysis.details,
    phonemeAnalysis,
    impressionScores,
    confidence
  };
}
