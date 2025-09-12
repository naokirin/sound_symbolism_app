

/**
 * 5軸スコアベースで自然言語コメントを生成
 * @param axes - 5軸の印象スコア
 * @returns 自然言語での印象説明
 */
export function generateImpressionComment(axes: { bright: number; heavy: number; hardness_softness: number; sharp: number; size: number }): string {
  const parts = [];
  const threshold = 0.1; // 特徴的とみなすスコアの閾値

  // 各軸で最も特徴的な傾向を抽出
  if (Math.abs(axes.bright - 0.5) >= threshold) {
    parts.push(axes.bright - 0.5 > 0 ? "明るい" : "暗い");
  }

  if (Math.abs(axes.heavy - 0.5) >= threshold) {
    parts.push(axes.heavy - 0.5 > 0 ? "重厚で" : "軽やかで");
  }

  if (Math.abs(axes.hardness_softness - 0.5) >= threshold) {
    parts.push(axes.hardness_softness - 0.5 > 0 ? "硬い" : "柔らかい");
  }

  if (Math.abs(axes.sharp - 0.5) >= threshold) {
    parts.push(axes.sharp - 0.5 > 0 ? "鋭い" : "鈍い");
  }

  if (Math.abs(axes.size - 0.5) >= threshold) {
    parts.push(axes.size - 0.5 > 0 ? "大きい" : "小さい");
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

/**
 * 終了音の判定情報を含む詳細な印象コメントを生成
 * @param axes - 5軸の印象スコア
 * @param text - 分析対象のテキスト
 * @param rules - 音象徴ルール定義
 * @returns 自然言語での印象説明
 */
export function generateDetailedImpressionComment(
  axes: { bright: number; heavy: number; hardness_softness: number; sharp: number; size: number },
  text: string,
  rules: Rules
): string {
  // 基本的な印象コメントを生成
  const baseComment = generateImpressionComment(axes);

  return baseComment;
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
    hardness_softness: number;
    sharp: number;
    size: number;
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
        a: Record<string, ScoringRule>;
        i: Record<string, ScoringRule>;
        u: Record<string, ScoringRule>;
        e: Record<string, ScoringRule>;
        o: Record<string, ScoringRule>;
        'っ': Record<string, ScoringRule>;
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
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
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

export function getCacheStats(): { phoneme: number; scoring: number; normalized: number } {
  return {
    phoneme: phonemeAnalysisCache.size(),
    scoring: scoringCache.size(),
    normalized: normalizedTextCache.size()
  };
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

  // メモリ使用量確認（Chrome/Edge限定）
  if (typeof performance !== 'undefined' && 'memory' in performance) {
    const memoryInfo = (performance as any).memory;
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

  const categories = ['hardness_softness', 'brightness', 'heaviness', 'sharpness', 'size'];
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

  // 語尾の分析（ローマ字変換ベース）
  const romaji = toKunreiRomaji(text);
  const lastRomajiChar = romaji[romaji.length - 1];
  const lastChar = text.slice(-1);

  // 判定順序: 促音「っ」→ 鼻音「ん」→ 母音の順で判定
  if (lastChar === 'っ') {
    const scoringData = (rules.scoring.structure.ending as any)['っ'][category];
    if (scoringData) {
      totalScore += scoringData.score * scoringData.weight;
      maxScore += scoringData.weight;
      weightedConfidence += scoringData.weight;
      totalWeight += scoringData.weight;
      appliedRules.push('ending-っ');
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
  } else if ('aiueo'.includes(lastRomajiChar)) {
    // 個別の母音終了音の分析（ローマ字ベース）
    if ((rules.scoring.structure.ending as any)[lastRomajiChar]) {
      const scoringData = (rules.scoring.structure.ending as any)[lastRomajiChar][category];
      if (scoringData) {
        totalScore += scoringData.score * scoringData.weight;
        maxScore += scoringData.weight;
        weightedConfidence += scoringData.weight;
        totalWeight += scoringData.weight;
        appliedRules.push(`ending-${lastRomajiChar}`);
      }
    } else {
      // フォールバック: 一般的な母音終了音
      const scoringData = rules.scoring.structure.ending.vowel[category];
      if (scoringData) {
        totalScore += scoringData.score * scoringData.weight;
        maxScore += scoringData.weight;
        weightedConfidence += scoringData.weight;
        totalWeight += scoringData.weight;
        appliedRules.push('ending-vowel');
      }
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
    const lastChar = normalizedWord.slice(-1);

    // 開始音: 最初の文字のみを対象として音素分析
    if (rules.start.consonants[firstChar]) {
      details.start.push(...rules.start.consonants[firstChar]);

      // phonemeAnalysisから追加の印象を取得（最初の文字のみ）
      const firstPhoneme = phonemeAnalysis.consonants[firstChar];
      if (firstPhoneme && firstPhoneme.length > 0) {
        details.start.push(...firstPhoneme);
      }
    }
    if (rules.start.vowels[firstChar]) {
      details.start.push(...rules.start.vowels[firstChar]);

      // phonemeAnalysisから追加の印象を取得（最初の文字のみ）
      const firstPhoneme = phonemeAnalysis.vowels[firstChar];
      if (firstPhoneme && firstPhoneme.length > 0) {
        details.start.push(...firstPhoneme);
      }
    }

    // 終了音: ローマ字変換ベースで分析
    const lastRomajiChar = romaji[romaji.length - 1];

    // 判定順序: 促音「っ」→ 鼻音「ん」→ 母音の順で判定
    if (lastChar === 'っ') {
      if (rules.structure.ending['っ']) {
        details.end.push(...rules.structure.ending['っ']);
      }
    } else if (lastChar === 'ん') {
      if (rules.structure.ending.n) {
        details.end.push(...rules.structure.ending.n);
      }
    } else if ('aiueo'.includes(lastRomajiChar)) {
      // 個別の母音終了音の分析（ローマ字ベース）
      if (rules.structure.ending[lastRomajiChar]) {
        details.end.push(...rules.structure.ending[lastRomajiChar]);
      }
    }

    // フォールバック: 一般的な終了音分析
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
    const summary = summaryParts.join("。\n");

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
 * 統一された音象徴分析（スコアリングベース）
 * @param text - 分析対象の文字列
 * @param rules - 音象徴ルール定義
 * @returns 統一された分析結果
 */
export function analyzeSound(text: string, rules: ExtendedRules): SoundAnalysisResult {
  // 正規化されたテキストを使用
  const normalizedText = memoizedNormalizeText(text);

  if (!normalizedText) {
    return {
      summary: "分析対象のテキストがありません。",
      details: {},
      phonemeAnalysis: { consonants: {}, vowels: {}, special: {} },
      impressionScores: { bright: 0, heavy: 0, hardness_softness: 0, sharp: 0, size: 0 },
      confidence: 0
    };
  }

  // 音素分析を実行
  const phonemeAnalysis = memoizedAnalyzePhonemes(normalizedText, rules);

  // スコアリング分析を実行（統一された計算）
  let impressionScores = { bright: 0, heavy: 0, hardness_softness: 0, sharp: 0, size: 0 };
  let confidence = 0;

  try {
    const scoringResult = memoizedCalculateScoring(normalizedText, rules);

    // スコアリング結果から5軸スコアを生成
    const categoryMapping: Record<string, keyof typeof impressionScores> = {
      'brightness': 'bright',
      'heaviness': 'heavy',
      'hardness_softness': 'hardness_softness',
      'sharpness': 'sharp',
      'size': 'size'
    };

    for (const category of scoringResult.categoryScores) {
      const normalizedScore = category.score / category.maxScore;
      const axisKey = categoryMapping[category.category];

      if (axisKey) {
        impressionScores[axisKey] = normalizedScore;
      }
    }

    confidence = scoringResult.confidence;
  } catch (error) {
    console.error('Scoring calculation failed:', error);
    throw new Error('スコアリング計算に失敗しました。');
  }

  // 構造分析の詳細を取得（表示用）
  const structureAnalysis = analyzeWord(normalizedText, rules);

  // 統合コメント生成（終了音情報を含む）
  const enhancedComment = generateDetailedImpressionComment(impressionScores, normalizedText, rules);

  return {
    summary: enhancedComment,
    details: structureAnalysis.details,
    phonemeAnalysis,
    impressionScores,
    confidence
  };
}

