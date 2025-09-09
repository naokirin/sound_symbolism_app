# Design Document

## Overview

音象徴分析アプリケーションは、既存の分析エンジン（analyzer.ts）とUI（App.svelte）を基盤として、要件定義で定められた5つの主要機能を実現するためのリファクタリング・拡張設計を行います。

現在のシンプルな構造を保ちつつ、レーダーチャート可視化、リアルタイム分析、レスポンシブデザインなどの新機能を段階的に実装します。

## Steering Document Alignment

### Technical Standards (tech.md)
- **Svelte 5.38 + TypeScript**: 既存の技術スタックを継続使用
- **フロントエンドオンリー**: サーバー依存なしの設計を維持
- **モジュラー設計**: analyzer.tsとApp.svelteの分離原則を保持
- **型安全性**: TypeScript strict modeによる堅牢性確保

### Project Structure (structure.md)
- **Single Responsibility**: 各ファイルの責任分界を明確化
- **Import順序**: 外部ライブラリ→内部モジュール→型定義の順守
- **命名規則**: PascalCase（コンポーネント）、camelCase（関数）を継続
- **JSDocコメント**: 新規public関数に必須実装

## Code Reuse Analysis

### Existing Components to Leverage
- **analyzeWord関数**: 構造分析（長さ、繰り返し、語頭/語末）は継続利用
- **Rules インターフェース**: 音象徴ルールの型定義を拡張利用
- **mapping オブジェクト**: ひらがな→ローマ字変換ロジックを活用
- **rules.json**: 既存の音象徴ルールデータベースを拡張

### Integration Points
- **App.svelte**: 既存UIコンポーネントにレーダーチャート機能を統合
- **analyzer.ts**: 音素分析機能を新たに実装し、既存関数と連携
- **public/rules.json**: phoneme セクションを活用した音素レベル分析

## Architecture

```mermaid
graph TD
    A[App.svelte - UI層] --> B[analyzer.ts - ビジネスロジック層]
    B --> C[rules.json - データ層]
    A --> D[RadarChart - 可視化コンポーネント]
    B --> E[音素分析エンジン]
    B --> F[印象スコア計算]
    B --> G[自然言語生成]
    E --> C
    F --> G
```

### Modular Design Principles
- **Single File Responsibility**: 
  - App.svelte: UI制御、イベントハンドリング、レスポンシブ対応
  - analyzer.ts: 音象徴分析ロジック、データ変換
  - RadarChart.svelte: レーダーチャート専用コンポーネント
- **Component Isolation**: レーダーチャートを独立コンポーネント化
- **Service Layer Separation**: UI層（Svelte）とロジック層（TypeScript）の明確分離
- **Utility Modularity**: 音素変換、スコア計算、コメント生成を独立関数化

## Components and Interfaces

### App.svelte（拡張）
- **Purpose:** メインUIコンポーネント、ユーザー入力処理、レスポンシブレイアウト
- **Interfaces:** 
  - handleAnalyze(): 分析実行
  - handleInput(): リアルタイム入力処理
- **Dependencies:** analyzer.ts, RadarChart.svelte
- **Reuses:** 既存の基本構造、onMount、リアクティブ変数

### RadarChart.svelte（新規）
- **Purpose:** レーダーチャート可視化専用コンポーネント
- **Interfaces:** 
  - props: impressionScores（印象スコア）
  - props: axes（軸定義）
- **Dependencies:** なし（純粋なUIコンポーネント）
- **Reuses:** SVG + CSS描画パターン

### analyzer.ts（拡張）
- **Purpose:** 音象徴分析エンジン、音素レベル分析の追加
- **Interfaces:** 
  - analyzeSound(text: string): SoundAnalysisResult（新規）
  - computePhonemeScores(): Record<string, number>（新規）
  - 既存関数は継続利用
- **Dependencies:** rules.json
- **Reuses:** 既存のanalyzeWord、computeImpressionScores、generateImpressionComment

### TextInput.svelte（新規）
- **Purpose:** 入力フィールド、バリデーション、リアルタイム処理
- **Interfaces:** 
  - props: value, placeholder
  - events: input, analyze
- **Dependencies:** なし
- **Reuses:** Svelteのbind:value パターン

## Data Models

### SoundAnalysisResult（拡張）
```typescript
interface SoundAnalysisResult {
  // 既存フィールド
  summary: string;
  details: Record<string, string[]>;
  
  // 新規フィールド
  phonemeAnalysis: {
    consonants: Record<string, string[]>;
    vowels: Record<string, string[]>;
  };
  impressionScores: {
    bright: number;
    heavy: number;
    soft: number;
    sharp: number;
    light: number;
  };
  confidence: number; // 分析信頼度
}
```

### ImpressionAxis（拡張）
```typescript
interface ImpressionAxis {
  bright: number;
  heavy: number;
  soft: number;
  // 新規追加
  sharp: number;  // 鋭い-鈍い
  light: number;  // 軽い-重い（重厚さと区別）
}
```

### ChartConfig（新規）
```typescript
interface ChartConfig {
  size: number;        // チャートサイズ
  axes: string[];      // 軸ラベル配列
  colors: {
    fill: string;
    stroke: string;
    grid: string;
  };
}
```

## Error Handling

### Error Scenarios
1. **空文字列入力**
   - **Handling:** フロントエンド入力バリデーション、分析ボタン無効化
   - **User Impact:** エラーメッセージ「文字列を入力してください」

2. **非対応文字（英数字・記号）混在**
   - **Handling:** 文字フィルタリング、対応文字のみ分析実行
   - **User Impact:** 警告メッセージ「ひらがな・カタカナのみ分析対象です」

3. **rules.json読み込み失敗**
   - **Handling:** デフォルトルールでの代替処理、コンソールエラーログ
   - **User Impact:** 「分析データ読み込み中にエラーが発生しました」

4. **レーダーチャート描画エラー**
   - **Handling:** SVG描画エラーのキャッチ、フォールバック表示
   - **User Impact:** テキストベースの結果表示に切り替え

## Testing Strategy

### Unit Testing
- **analyzer.ts関数**: 
  - analyzeSound(): 各種入力パターンのテスト
  - computePhonemeScores(): スコア計算精度のテスト
  - toRomaji(): ひらがな→ローマ字変換精度のテスト
- **バリデーション関数**: エッジケース（空文字、特殊文字）のテスト

### Integration Testing
- **App.svelte ↔ analyzer.ts**: 入力→分析→結果表示フローのテスト
- **RadarChart.svelte**: 様々なスコアデータでの描画テスト
- **レスポンシブ動作**: 各デバイスサイズでのレイアウト確認

### End-to-End Testing
- **基本分析フロー**: 
  1. テキスト入力 → 分析ボタンクリック → 結果表示確認
  2. レーダーチャート表示 → ホバー動作 → ツールチップ確認
- **エラーハンドリング**: 
  1. 空文字入力 → エラーメッセージ表示確認
  2. 非対応文字入力 → フィルタリング動作確認
- **レスポンシブ**: デスクトップ・タブレット・モバイルでの動作確認