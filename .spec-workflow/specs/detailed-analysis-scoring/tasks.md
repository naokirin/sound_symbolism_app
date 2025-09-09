# Implementation Tasks

## Task Overview

詳細分析スコアリング機能の実装を以下の原子的タスクに分解します。各タスクは1-3ファイルの変更に留め、独立してテスト・検証可能な単位とします。

## To Do

- [x] 1.1 TypeScript型定義の拡張
  - File: src/analyzer.ts
  - ScoringRule, ExtendedRules, CategoryScore, ScoringResult, ExtendedAnalysisResult型定義
  - 既存AnalysisResult型との後方互換性確保
  - Purpose: スコアリング機能に必要な型安全性を提供
  - _Leverage: 既存のAnalysisResult, Rules型構造_
  - _Requirements: FR-1.1, FR-1.2, FR-1.3_

- [x] 1.2 rules.jsonスコアリングデータ拡張
  - File: public/rules.json
  - hardness, softness, brightness, heaviness, sharpnessカテゴリ追加
  - 各音素の重み付け設定（0.0-1.0）
  - 学術的根拠（source）フィールド追加
  - Purpose: スコア計算に必要な音素-象徴性マッピングデータを提供
  - _Leverage: 既存のrules.json構造_
  - _Requirements: FR-2.1, NFR-2.1_

- [x] 1.3 基本スコア計算エンジン実装
  - File: src/analyzer.ts
  - calculateScoring, calculateCategoryScore, normalizeScore, calculateOverallScore関数実装
  - 音素抽出・正規化・スコア計算ロジック
  - 500ms以内処理完了保証
  - Purpose: テキストから定量的な音響象徴性スコアを算出
  - _Leverage: 既存のanalyzePhonemes, mapping機能_
  - _Requirements: FR-1.1, NFR-1.1_

- [x] 1.4 analyzer.ts統合とanalyzeWord拡張
  - File: src/analyzer.ts
  - analyzeWord関数にincludeScoringパラメータ追加
  - ExtendedAnalysisResult型での結果返却
  - 既存機能との互換性確保
  - Purpose: 既存分析機能にスコアリングを統合
  - _Leverage: 既存のanalyzeWord関数_
  - _Requirements: FR-1.1, FR-1.2_

- [x] 2.1 ScoreDisplayコンポーネント作成
  - File: src/lib/ScoreDisplay.svelte
  - 総合スコアドーナツチャート実装
  - カテゴリ別スコアバーチャート実装
  - レスポンシブデザイン対応
  - Purpose: スコアリング結果を視覚的に表示
  - _Leverage: SVG描画パターン, Svelte reactivity_
  - _Requirements: FR-3.2, FR-3.3, NFR-3.1_

- [x] 2.2 RadarChart.svelte拡張対応
  - File: src/lib/RadarChart.svelte
  - RadarChartDataインターフェース拡張
  - 動的軸数対応とスコアデータ表示
  - 既存5軸表示との互換性確保
  - Purpose: レーダーチャートでスコアリング結果を表示
  - _Leverage: 既存のRadarChart.svelte構造_
  - _Requirements: FR-3.1, NFR-3.1_

- [x] 2.3 メインUI統合とレイアウト調整
  - File: src/App.svelte
  - ScoreDisplayコンポーネント配置
  - スコア表示トグル機能追加
  - レスポンシブレイアウト調整
  - Purpose: スコア機能をメインUIに統合
  - _Leverage: 既存のApp.svelte構造_
  - _Requirements: FR-3.1, FR-3.2, FR-3.3_

- [x] 3.1 ScoreTooltipコンポーネント作成
  - File: src/lib/ScoreTooltip.svelte
  - ホバー時詳細情報表示
  - 寄与音素リスト・学術的根拠表示
  - ポジション調整・アニメーション実装
  - Purpose: スコア計算根拠の透明性確保
  - _Leverage: Svelte transition/animation_
  - _Requirements: FR-1.3, FR-3.4_

- [x] 3.2 インタラクティブ機能とUX向上
  - File: src/lib/ScoreDisplay.svelte, src/lib/RadarChart.svelte
  - クリック詳細表示・音素ハイライト機能
  - カテゴリフィルタリング機能
  - アニメーション効果追加
  - Purpose: ユーザーエクスペリエンス向上
  - _Leverage: Svelte event handling_
  - _Requirements: FR-3.4, NFR-3.1_

- [x] 4.1 パフォーマンス最適化実装
  - File: src/analyzer.ts
  - ルールデータキャッシュ・音素分解メモ化
  - 大量テキスト処理最適化
  - Web Worker導入検討
  - Purpose: 応答性とスケーラビリティ確保
  - _Leverage: ブラウザキャッシュ機能_
  - _Requirements: NFR-1.1, NFR-1.2_

- [x] 4.2 エラーハンドリング・品質向上
  - File: src/analyzer.ts, src/App.svelte
  - 入力検証・ルールファイル検証強化
  - ユーザーフレンドリーエラーメッセージ
  - フォールバック機能実装
  - Purpose: アプリケーション信頼性向上
  - _Leverage: 既存エラーハンドリングパターン_
  - _Requirements: NFR-2.2, NFR-3.1_

## In Progress

## Done

## Notes

### Task Dependencies

- Task 1.1 → Task 1.2 → Task 1.3 → Task 1.4
- Task 1.4 → Task 2.1 → Task 2.3
- Task 2.1 → Task 2.2 → Task 2.3
- Task 2.3 → Task 3.1 → Task 3.2
- Task 3.2 → Task 4.1 → Task 4.2

### Implementation Order

1. **Phase 1** (Core): Task 1.1, Task 1.2, Task 1.3, Task 1.4
2. **Phase 2** (UI): Task 2.1, Task 2.2, Task 2.3
3. **Phase 3** (Enhancement): Task 3.1, Task 3.2
4. **Phase 4** (Optimization): Task 4.1, Task 4.2