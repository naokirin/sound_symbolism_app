# レスポンシブレイアウト改善 - 設計書

## アーキテクチャ概要

### 設計方針
- **モバイルファーストアプローチ**: 320pxからの段階的拡張
- **CSS Grid/Flexbox活用**: 柔軟で保守性の高いレイアウト
- **コンポーネント独立性**: 各コンポーネントの自己完結性維持
- **視覚的統一性**: カード型デザインによる一貫したUI

### レスポンシブ戦略
```
320px (モバイル) → 768px (タブレット) → 1024px (PC)
     1列              2列               3列
```

## コンポーネント設計

### 1. RadarChart.svelte の設計変更

#### 現在の問題
- `display: inline-block` による配置の曖昧さ
- 固定サイズ (`{size}px`) による非レスポンシブ対応
- カード型デザインの欠如

#### 設計解決案

##### 1.1 SVG レスポンシブ化
```svelte
<div class="radar-chart-container">
  <svg 
    viewBox="0 0 {size} {size}" 
    preserveAspectRatio="xMidYMid meet"
    class="radar-chart-svg"
  >
    <!-- 既存のSVG内容 -->
  </svg>
</div>
```

##### 1.2 CSS 設計
```css
.radar-chart-container {
  /* カード化 */
  width: 100%;
  max-width: 400px;
  margin: 20px auto;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  
  /* レスポンシブ */
  aspect-ratio: 1 / 1;
  position: relative;
}

.radar-chart-svg {
  width: 100%;
  height: 100%;
  display: block;
}
```

##### 1.3 ブレークポイント対応
```css
/* モバイル: デフォルト */
.radar-chart-container {
  max-width: 100%;
  padding: 16px;
}

/* タブレット */
@media (min-width: 768px) {
  .radar-chart-container {
    max-width: 350px;
    padding: 20px;
  }
}

/* PC */
@media (min-width: 1024px) {
  .radar-chart-container {
    max-width: 400px;
    padding: 24px;
  }
}
```

### 2. ScoreDisplay.svelte の設計調整

#### 現在の問題
- 固定幅 (`{size}px`) による制約
- スマートフォンでの要素はみ出し

#### 設計解決案

##### 2.1 コンテナレスポンシブ化
```css
.score-display {
  width: 100%;
  max-width: 450px;
  margin: 20px auto;
  /* 既存のカードスタイル維持 */
}

.chart-container {
  width: 100%;
  max-width: 250px;
  margin: 0 auto;
  aspect-ratio: 1 / 1;
}
```

##### 2.2 内部レイアウト最適化
```css
.filter-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

@media (min-width: 768px) {
  .filter-buttons {
    justify-content: flex-start;
  }
}
```

### 3. App.svelte レイアウト設計

#### 3.1 CSS Grid レイアウト
```svelte
<main class="app-container">
  <div class="input-section">
    <TextInput on:analyze={handleAnalyze} />
  </div>
  
  <div class="analysis-section">
    <div class="chart-area">
      <RadarChart {...chartProps} />
    </div>
    
    <div class="score-area">
      <ScoreDisplay {...scoreProps} />
    </div>
  </div>
</main>
```

#### 3.2 レスポンシブグリッド
```css
.app-container {
  display: grid;
  gap: 20px;
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* モバイル: 1列 */
.app-container {
  grid-template-columns: 1fr;
  grid-template-areas:
    "input"
    "analysis";
}

.input-section {
  grid-area: input;
}

.analysis-section {
  grid-area: analysis;
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

/* タブレット: 2列 */
@media (min-width: 768px) {
  .analysis-section {
    grid-template-columns: 1fr 1fr;
  }
}

/* PC: レイアウト最適化 */
@media (min-width: 1024px) {
  .app-container {
    grid-template-columns: 1fr 2fr;
    grid-template-areas:
      "input analysis";
  }
  
  .analysis-section {
    grid-template-columns: 1fr 1fr;
  }
}
```

## デザインシステム

### カード型コンポーネント統一仕様
```css
.card-base {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: box-shadow 0.3s ease;
}

.card-base:hover {
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

/* ダークモード対応 */
@media (prefers-color-scheme: dark) {
  .card-base {
    background: #1f2937;
    border: 1px solid #374151;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
  }
}
```

### タイポグラフィスケール
```css
:root {
  /* モバイル */
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
}

@media (min-width: 768px) {
  :root {
    /* タブレット+ */
    --font-size-base: 1.125rem;
    --font-size-lg: 1.25rem;
    --font-size-xl: 1.5rem;
    --font-size-2xl: 1.875rem;
  }
}
```

### スペーシングシステム
```css
:root {
  --spacing-xs: 0.5rem;
  --spacing-sm: 0.75rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-2xl: 3rem;
}
```

## 技術実装詳細

### SVG viewBox 活用戦略
```typescript
// RadarChart.svelte <script>
export let size: number = 300; // viewBox座標系のサイズ
const viewBoxSize = size;

// 座標計算は従来通りsize基準
const center = size / 2;
const maxRadius = center * 0.8;
```

### CSS Custom Properties 活用
```css
.radar-chart-container {
  --chart-padding: 20px;
  --chart-max-width: 400px;
  --chart-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

@media (max-width: 767px) {
  .radar-chart-container {
    --chart-padding: 16px;
    --chart-max-width: 100%;
  }
}
```

## パフォーマンス考慮事項

### CSS 最適化
- `transform` と `opacity` を優先したアニメーション
- `will-change` プロパティの適切な使用
- レイアウトシフトの最小化

### レスポンシブ画像/SVG
```css
.radar-chart-svg {
  /* GPU加速 */
  transform: translateZ(0);
  
  /* スムーズなサイズ変更 */
  transition: none; /* サイズ変更時のちらつき防止 */
}
```

## アクセシビリティ対応

### キーボードナビゲーション
- 既存の `tabindex` 属性維持
- フォーカス表示の拡大（モバイル対応）

### スクリーンリーダー対応
```html
<!-- レスポンシブ情報の追加 -->
<div class="radar-chart-container" 
     role="img" 
     aria-label="レーダーチャート - 音象徴分析結果">
  <svg viewBox="0 0 300 300" 
       aria-describedby="chart-description">
    <!-- SVG内容 -->
  </svg>
  <div id="chart-description" class="sr-only">
    音象徴の各要素をレーダーチャート形式で表示
  </div>
</div>
```

## 互換性・制約事項

### ブラウザサポート
- CSS Grid: IE11+
- CSS Custom Properties: IE11+ (フォールバック有)
- `aspect-ratio`: Chrome 88+, Firefox 89+ (フォールバック有)

### フォールバック戦略
```css
/* aspect-ratio フォールバック */
.radar-chart-container {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 100%; /* 1:1 アスペクト比 */
}

.radar-chart-container svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

/* aspect-ratio サポート時 */
@supports (aspect-ratio: 1) {
  .radar-chart-container {
    height: auto;
    padding-bottom: 0;
    aspect-ratio: 1;
  }
  
  .radar-chart-container svg {
    position: static;
  }
}
```

## テスト戦略

### ビジュアルリグレッションテスト
- 主要ブレークポイント（320px, 768px, 1024px）
- コンポーネント個別テスト
- 統合レイアウトテスト

### 機能テスト
- ホバー/タッチ操作の確認
- ツールチップ表示位置
- アニメーション動作

### パフォーマンステスト
- レンダリング時間測定
- メモリ使用量確認
- リサイズ時の応答性