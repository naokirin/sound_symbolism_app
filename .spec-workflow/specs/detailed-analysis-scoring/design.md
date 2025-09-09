# 詳細分析スコアリング機能設計書

## アーキテクチャ概要

### 既存システムとの関係
現在のシステムは以下の構造を持つ：
- `analyzer.ts`: 音響象徴性分析のコアロジック
- `RadarChart.svelte`: 5軸レーダーチャート表示（明るさ、鋭さ、軽やかさ、柔らかさ、重厚さ）
- `rules.json`: 音素と象徴性の対応ルール

スコアリング機能は既存システムを拡張し、定量的な評価を追加する。

## データ構造設計

### 1. 拡張Rules型定義
```typescript
export interface ScoringRule {
  phoneme: string;
  category: string;
  symbolism: string;
  weight: number; // 0.0-1.0
  source?: string; // 学術的根拠
}

export interface ExtendedRules extends Rules {
  scoring: {
    categories: Record<string, ScoringRule[]>;
    mappings: Record<string, string>; // 既存mappingとの統合
  };
}
```

### 2. スコア結果型定義
```typescript
export interface CategoryScore {
  score: number; // 0-100点
  normalizedScore: number; // 正規化スコア
  contributingPhonemes: {
    phoneme: string;
    weight: number;
    symbolism: string;
    count: number;
  }[];
  maxPossibleScore: number;
}

export interface ScoringResult {
  overallScore: number; // 総合スコア 0-100
  categoryScores: Record<string, CategoryScore>;
  textLength: number;
  uniquePhonemes: string[];
  confidence: number; // 信頼度 0-1
}

export interface ExtendedAnalysisResult extends AnalysisResult {
  scoring?: ScoringResult;
}
```

### 3. 拡張rules.jsonフォーマット
```json
{
  "phoneme": { /* 既存構造 */ },
  "structure": { /* 既存構造 */ },
  "rhyme": { /* 既存構造 */ },
  "start": { /* 既存構造 */ },
  "scoring": {
    "categories": {
      "hardness": [
        {
          "phoneme": "k",
          "symbolism": "硬い",
          "weight": 0.9,
          "source": "Köhler, W. (1929). Gestalt Psychology"
        },
        {
          "phoneme": "t",
          "symbolism": "硬い", 
          "weight": 0.8
        }
      ],
      "brightness": [
        {
          "phoneme": "i",
          "symbolism": "明るい",
          "weight": 0.9
        }
      ],
      "softness": [
        {
          "phoneme": "m",
          "symbolism": "柔らかい",
          "weight": 0.9
        }
      ]
    }
  }
}
```

## コンポーネント設計

### 1. スコアリングエンジン (analyzer.ts拡張)

#### 1.1 主要関数
```typescript
// スコア計算のメイン関数
export function calculateScoring(text: string, rules: ExtendedRules): ScoringResult

// カテゴリ別スコア計算
function calculateCategoryScore(
  phonemes: string[], 
  category: string, 
  rules: ScoringRule[]
): CategoryScore

// 正規化処理
function normalizeScore(
  rawScore: number, 
  maxPossibleScore: number
): number

// 総合スコア計算
function calculateOverallScore(categoryScores: Record<string, CategoryScore>): number
```

#### 1.2 スコア計算アルゴリズム
```
1. テキストを音素に分解
2. 各カテゴリについて:
   a. マッチする音素と重みを収集
   b. 重み付きスコア合計を計算
   c. 最大可能スコアで正規化 (0-100点)
3. 総合スコア = 各カテゴリスコアの加重平均
4. 信頼度 = マッチした音素数 / 総音素数
```

### 2. UI コンポーネント設計

#### 2.1 ScoreDisplay.svelte (新規)
```typescript
export interface ScoreDisplayProps {
  scoring: ScoringResult;
  showDetails: boolean;
  animated: boolean;
}
```

**機能:**
- 総合スコアのドーナツチャート表示
- カテゴリ別スコアのバーチャート
- 詳細情報のトグル表示

#### 2.2 RadarChart.svelte (拡張)
既存のレーダーチャートを拡張し、スコアリング結果に対応：

```typescript
export interface RadarChartData {
  bright: number;
  heavy: number; 
  soft: number;
  sharp: number;
  light: number;
  // 新規追加
  hardness?: number;
  size?: number;
  speed?: number;
  temperature?: number;
}
```

#### 2.3 ScoreTooltip.svelte (新規)
**機能:**
- ホバー時の詳細情報表示
- 寄与音素のリスト
- 計算根拠の説明
- 学術的根拠の表示

### 3. レイアウト設計

#### 3.1 詳細分析画面の構成
```
┌─────────────────────────────────────┐
│ 総合分析結果 (既存)                   │
├─────────────────────────────────────┤
│ スコアリング結果 (新規)               │
│ ┌─────────────┬─────────────────────┐ │
│ │ 総合スコア   │ レーダーチャート     │ │
│ │ (ドーナツ)   │ (拡張版)           │ │
│ └─────────────┴─────────────────────┘ │
│ ┌─────────────────────────────────┐   │
│ │ カテゴリ別スコア (バーチャート)   │   │
│ └─────────────────────────────────┘   │
├─────────────────────────────────────┤
│ 詳細分析 (既存)                      │
└─────────────────────────────────────┘
```

## API設計

### 1. analyzer.ts関数拡張

#### 1.1 analyzeWord関数の拡張
```typescript
export function analyzeWord(
  word: string, 
  rules: ExtendedRules,
  includeScoring: boolean = false
): ExtendedAnalysisResult
```

#### 1.2 新規スコアリング関数
```typescript
export function analyzeScoring(
  text: string,
  rules: ExtendedRules
): ScoringResult

export function getScoreExplanation(
  result: ScoringResult,
  category?: string
): string[]
```

### 2. ルール管理API

#### 2.1 ルール読み込み
```typescript
export async function loadExtendedRules(): Promise<ExtendedRules>

export function validateRules(rules: ExtendedRules): boolean
```

## パフォーマンス設計

### 1. 最適化戦略
- **ルールキャッシュ**: 初回読み込み時にルールをメモリキャッシュ
- **音素分解キャッシュ**: 同一テキストの音素分解結果をキャッシュ
- **段階的計算**: 長文の場合はチャンクに分割して処理

### 2. Web Worker活用
長文処理時のUIブロッキングを防ぐため、必要に応じてWeb Workerを使用：

```typescript
// scoring-worker.ts
self.onmessage = function(e) {
  const { text, rules } = e.data;
  const result = calculateScoring(text, rules);
  self.postMessage(result);
};
```

## エラーハンドリング設計

### 1. ルール検証
- 重み値の範囲チェック (0.0-1.0)
- 必須フィールドの存在確認
- カテゴリの重複チェック

### 2. 計算エラー対応
- 音素分解失敗時のフォールバック
- 0除算エラーの防止
- 信頼度による結果の品質表示

## セキュリティ考慮事項

### 1. 入力検証
- テキスト長制限 (DoS攻撃防止)
- 特殊文字のサニタイジング
- ルールファイルの改ざんチェック

### 2. クライアントサイド処理
- すべての計算をクライアントサイドで実行
- 外部API呼び出しなし
- ユーザーデータの外部送信なし

## 実装フェーズ計画

### Phase 1: コア機能
1. ExtendedRules型定義とScoringResult型定義
2. 基本的なスコア計算ロジック実装
3. rules.jsonの拡張

### Phase 2: UI実装
1. ScoreDisplay.svelteコンポーネント作成
2. RadarChart.svelteの拡張
3. 基本的な表示機能

### Phase 3: 詳細機能
1. ScoreTooltip.svelteによる詳細表示
2. アニメーション効果
3. インタラクティブ機能

### Phase 4: 最適化・品質向上
1. パフォーマンス最適化
2. エラーハンドリング強化
3. テストケース追加

## 技術的制約・考慮事項

### 1. 既存コードとの互換性
- 既存のAnalysisResult型との後方互換性維持
- RadarChart.svelteの既存APIを変更しない
- 段階的な機能追加による影響最小化

### 2. ブラウザ対応
- モダンブラウザでの動作確認
- JavaScript ES2020+ 機能の使用
- レスポンシブデザイン対応

### 3. 保守性
- TypeScriptによる型安全性
- コンポーネント分割による関心の分離
- 設定可能なスコアリングルール