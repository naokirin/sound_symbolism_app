// 音象徴分析における各種ラベルの日本語変換
// ScoreDisplayとScoreTooltipで共通利用

// カテゴリ名の日本語変換
export const categoryLabels: Record<string, string> = {
  hardness_softness: "硬さ",
  size: "大きさ",
  brightness: "明るさ",
  heaviness: "重厚さ",
  sharpness: "鋭さ",
};

// 適用ルールの日本語変換
export const ruleLabels: Record<string, string> = {
  "start-consonant": "開始子音",
  "start-vowel": "開始母音",
  "length-short": "短い長さ",
  "length-medium": "中程度長さ",
  "length-long": "長い長さ",
  "repetition-double": "二重繰り返し",
  "repetition-triple": "三重繰り返し",
  "phoneme-consonant": "子音音素",
  "phoneme-vowel": "母音音素",
  "phoneme-special": "特殊音素",
  "ending-n": "「ん」で終了",
  "ending-vowel": "母音で終了",
};

/**
 * カテゴリ名を日本語に変換
 */
export function getCategoryLabel(category: string): string {
  return categoryLabels[category] || category;
}

/**
 * ルール名を日本語に変換
 */
export function getRuleLabel(rule: string): string {
  return ruleLabels[rule] || rule;
}