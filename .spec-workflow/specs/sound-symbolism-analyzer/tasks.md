# Implementation Tasks

## Task Overview

設計書に基づき、音象徴分析アプリケーションの実装を以下の原子的タスクに分解します。各タスクは1-3ファイルの変更に留め、独立してテスト・検証可能な単位とします。

## To Do

- [x] 2.1 音素分析エンジン実装
  - File: src/analyzer.ts
  - analyzePhonemes関数の実装
  - ひらがな→ローマ字変換と音素分解
  - rules.jsonのphonemeセクション対応
  - Purpose: 文字列を音素レベルで分析し印象語を抽出
  - _Leverage: 既存のtoRomaji関数、rules.json構造_
  - _Requirements: 2.1, 2.2_

- [x] 2.2 印象スコア計算システム拡張
  - File: src/analyzer.ts
  - 5軸印象システム（bright/heavy/soft/sharp/light）
  - computeImpressionScores関数拡張
  - 信頼度計算機能追加
  - Purpose: 各印象軸のスコアを計算し分析結果を数値化
  - _Leverage: 既存のcomputeImpressionScores関数_
  - _Requirements: 2.3, 2.4_

- [x] 3.1 レーダーチャートコンポーネント作成
  - File: src/lib/RadarChart.svelte
  - SVGベース5軸レーダーチャート実装
  - レスポンシブ対応
  - ホバーツールチップ機能
  - Purpose: 分析結果をレーダーチャートで視覚的に表示
  - _Leverage: Svelte reactivity, SVG描画パターン_
  - _Requirements: 3.1, 3.2, 3.4_

- [x] 1.1 入力コンポーネントとリアルタイム処理
  - File: src/lib/TextInput.svelte
  - TextInput.svelteコンポーネント作成
  - ひらがな・カタカナフィルタリング
  - debounce付きリアルタイム分析
  - Purpose: ユーザー入力を受け付け、リアルタイムで分析を実行
  - _Leverage: Svelteのbind:value パターン_
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 5.1 メインUIコンポーネント統合
  - File: src/App.svelte
  - App.svelte統合とレスポンシブ対応
  - CSS Grid/Flexboxレイアウト実装
  - 3ブレークポイント対応
  - Purpose: 全コンポーネントを統合し、レスポンシブUIを実現
  - _Leverage: 既存のApp.svelte構造_
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 4.1 印象コメント生成機能
  - File: src/analyzer.ts
  - 自然言語コメント生成ロジック実装
  - 特徴的な印象軸の強調説明
  - バランス型印象の説明対応
  - Purpose: 分析結果を自然言語で説明し理解を促進
  - _Leverage: 既存のgenerateImpressionComment関数_
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 1.4 エラーハンドリングとUX改善
  - File: src/App.svelte, src/analyzer.ts
  - 包括的エラーハンドリング実装
  - ユーザーフレンドリーなエラーメッセージ
  - 復旧機能追加
  - Purpose: アプリケーションの信頼性と使いやすさを向上
  - _Leverage: 既存のエラー処理パターン_
  - _Requirements: 1.4_

- [x] 2.5 rules.jsonデータ拡張
  - File: public/rules.json
  - 5軸対応音象徴データ拡張
  - データ検証機能追加
  - フォールバック処理実装
  - Purpose: 音素レベル分析に必要なデータを提供
  - _Leverage: 既存のrules.json構造_
  - _Requirements: 2.1, 2.2_

## In Progress

## Done

## Notes

### Task Dependencies

- Task 2.1 → Task 2.2 → Task 5.1
- Task 3.1 → Task 5.1
- Task 1.1 → Task 5.1
- Task 4.1 → Task 5.1
- Task 2.5（並行実行可能）
- Task 1.4 → Task 5.1

### Implementation Order

1. **Phase 1** (Core): Task 2.1, Task 2.2, Task 2.5
2. **Phase 2** (UI): Task 3.1, Task 1.1, Task 4.1
3. **Phase 3** (Integration): Task 5.1, Task 1.4