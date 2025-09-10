# Implementation Tasks

## Task Overview

設計書に基づき、レスポンシブレイアウト改善の実装を以下の原子的タスクに分解します。各タスクは1-3ファイルの変更に留め、独立してテスト・検証可能な単位とします。

## To Do

- [ ] 1.1 App.svelte レイアウト基盤構築
  - File: src/App.svelte
  - CSS Grid レイアウトを実装
  - ブレークポイント別グリッド設定（768px, 1024px）
  - カード化用CSS基底クラス定義
  - Purpose: モバイル・タブレット・PCで適切なレスポンシブレイアウトを実現
  - _Leverage: 既存のApp.svelte構造_
  - _Requirements: 1.1, 1.2_

- [ ] 2.1 RadarChart カード化実装
  - File: src/lib/RadarChart.svelte
  - .radar-chart-container スタイル変更
  - カード型デザイン適用（背景・影・境界）
  - display: inline-block から block への変更
  - Purpose: ScoreDisplayと同等の視覚的一貫性と独立性を確保
  - _Leverage: 既存のSvelteコンポーネント構造_
  - _Requirements: 2.1, 2.2_

- [ ] 2.2 RadarChart SVG レスポンシブ化
  - File: src/lib/RadarChart.svelte
  - SVG に viewBox 属性追加
  - preserveAspectRatio 設定
  - aspect-ratio プロパティで正方形維持
  - Purpose: 親コンテナサイズに応じた自動拡縮とアスペクト比維持
  - _Leverage: SVG viewBox機能_
  - _Requirements: 2.3, 2.4_

- [ ] 2.3 RadarChart ブレークポイント対応
  - File: src/lib/RadarChart.svelte
  - モバイル用スタイル調整（padding、max-width）
  - タブレット用スタイル設定
  - PC用スタイル最適化
  - Purpose: 320px～1024px+の各デバイスで最適な表示を実現
  - _Leverage: CSSメディアクエリ_
  - _Requirements: 2.4_

- [ ] 3.1 ScoreDisplay 幅制御改善
  - File: src/lib/ScoreDisplay.svelte
  - 固定幅 {size}px を 100% に変更
  - max-width による上限制御
  - ドーナツチャートのレスポンシブ化
  - Purpose: スマートフォンで横スクロールが発生しない親コンテナ適応
  - _Leverage: 既存のScoreDisplayコンポーネント_
  - _Requirements: 3.1, 3.2_

- [ ] 3.2 ScoreDisplay 内部レイアウト最適化
  - File: src/lib/ScoreDisplay.svelte
  - フィルターボタンのレスポンシブ配置
  - breakdown-grid の列数制御
  - スマートフォンでの縦積みレイアウト
  - Purpose: 画面幅に応じた読みやすいレイアウトを実現
  - _Leverage: CSS Flexbox/Grid_
  - _Requirements: 3.3, 3.4_

- [ ] 4.1 統合レイアウトテスト
  - File: 全コンポーネント
  - 主要ブレークポイント（320px, 768px, 1024px）での表示確認
  - Chrome DevTools レスポンシブモード検証
  - 横スクロール発生チェック
  - Purpose: 全デバイスでレイアウト崩れがないことを確認
  - _Leverage: ブラウザ開発者ツール_
  - _Requirements: 4.1, 4.2_

- [ ] 4.2 機能動作確認
  - File: 全コンポーネント
  - ホバー・タッチ操作の動作確認
  - ツールチップ表示位置の検証
  - アクセシビリティ機能の維持確認
  - Purpose: 全てのインタラクション機能の正常動作を保証
  - _Leverage: 既存のイベントハンドラー_
  - _Requirements: 4.3, 4.4_

- [ ] 5.1 パフォーマンス・品質確認
  - File: 全ファイル
  - レンダリングパフォーマンス測定
  - Lighthouse アクセシビリティスコア確認
  - ブラウザ互換性チェック
  - Purpose: パフォーマンス劣化なしとアクセシビリティ維持を確認
  - _Leverage: Lighthouse, ブラウザテスト_
  - _Requirements: 5.1_

- [ ] 5.2 ドキュメント更新・コミット
  - File: README.md, CLAUDE.md
  - レスポンシブ対応情報追加
  - 実装記録更新
  - Git コミット（機能ごとに分割）
  - Purpose: 実装内容の記録と適切なバージョン管理
  - _Leverage: 既存のドキュメント構造_
  - _Requirements: 5.2_

## In Progress

## Done

## Notes

### Task Dependencies

- Task 1.1 → Task 2.1, Task 3.1
- Task 2.1 → Task 2.2 → Task 2.3
- Task 3.1 → Task 3.2
- Task 2.3, Task 3.2 → Task 4.1
- Task 4.1 → Task 4.2
- Task 4.2 → Task 5.1
- Task 5.1 → Task 5.2

### Implementation Order

1. **Phase 1** (基盤): Task 1.1
2. **Phase 2** (コンポーネント改善): Task 2.1, Task 2.2, Task 2.3, Task 3.1, Task 3.2
3. **Phase 3** (検証・完了): Task 4.1, Task 4.2, Task 5.1, Task 5.2

### Technical Notes

- モバイルファーストアプローチ採用
- CSS Grid/Flexbox活用による柔軟レイアウト
- SVG viewBox活用によるレスポンシブ対応
- 既存機能への影響最小化（CSS変更中心）