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

import * as wanakana from 'wanakana';

export interface AnalysisResult {
  summary: string;
  details: Record<string, string[]>;
}

/**
 * ひらがな→ローマ字変換関数
 * @param text - 変換対象のひらがな文字列
 * @returns ローマ字文字列
 */
// 削除: wanakanaライブラリを使用するため、独自のtoRomaji関数は不要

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

  // wanakanaを使ってローマ字に変換
  let romaji = wanakana.toRomaji(text);
  
  // 長音の処理（直前の母音を繰り返す）
  let processedRomaji = '';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === 'ー' && i > 0) {
      const prevCharRomaji = wanakana.toRomaji(text[i-1]);
      const lastVowel = prevCharRomaji.slice(-1);
      if ('aiueo'.includes(lastVowel)) {
        processedRomaji += lastVowel;
      } else {
        processedRomaji += wanakana.toRomaji(text[i]);
      }
    } else {
      processedRomaji += wanakana.toRomaji(text[i]);
    }
  }
  romaji = processedRomaji;

  // 促音の処理（っ -> 後続の子音を重複）
  romaji = romaji.replace(/っ(.)/g, '$1$1');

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

// ひらがな→簡易ローマ字マッピング（既存のanalyzeWordで使用）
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
