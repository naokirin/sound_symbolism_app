<script lang="ts">
  import { onMount } from "svelte";
  import { fade, scale } from "svelte/transition";
  import type { ScoringResult, CategoryScore } from "../analyzer";
  import ScoreTooltip from "./ScoreTooltip.svelte";
  import {
    categoryLabels,
    ruleLabels,
    getCategoryLabel,
    getRuleLabel,
  } from "./labels";

  export let scoringResult: ScoringResult;
  export let size: number = 300;
  export let showDetails: boolean = true;

  let hoveredCategory: string | null = null;
  let selectedCategory: string | null = null;
  let mouseX = 0;
  let mouseY = 0;
  let containerElement: HTMLElement;
  let containerRect: DOMRect | null = null;
  let categoryFilter: string | null = null;

  // カテゴリごとの色設定
  const categoryColors: Record<string, string> = {
    hardness_softness: "#e74c3c",
    size: "#3498db",
    brightness: "#f1c40f",
    heaviness: "#9b59b6",
    sharpness: "#e67e22",
  };

  // ドーナツチャート用の計算
  const center = size / 2;
  const radius = center * 0.7;
  const strokeWidth = 20;

  // 総合スコアの円周計算
  $: circumference = 2 * Math.PI * radius;
  $: scoreOffset = circumference * (1 - scoringResult.normalizedScore);

  // カテゴリ別スコアのソート（スコアの高い順）
  $: sortedCategories = [...scoringResult.categoryScores].sort(
    (a, b) => b.score / b.maxScore - a.score / a.maxScore,
  );

  // ラベル変換は共通ユーティリティ（labels.ts）から import

  function formatScore(score: number): string {
    return (score * 100).toFixed(1);
  }

  function formatConfidence(confidence: number): string {
    return (confidence * 100).toFixed(0);
  }

  // ルールの種別を判定して詳細分析のタグ色と合わせる
  function getRuleType(rule: string): string {
    if (rule === "子音-n") {
      return "special";
    }
    if (rule.includes("子音")) {
      return "consonant";
    } else if (rule.includes("母音")) {
      return "vowel";
    } else if (rule.includes("special")) {
      return "special";
    }
    return "structure"; // デフォルト
  }

  // マウス位置とコンテナサイズの更新
  onMount(() => {
    updateContainerRect();
    window.addEventListener("resize", updateContainerRect);
    return () => {
      window.removeEventListener("resize", updateContainerRect);
    };
  });

  function updateContainerRect() {
    if (containerElement) {
      containerRect = containerElement.getBoundingClientRect();
    }
  }

  function handleMouseMove(event: MouseEvent) {
    // ビューポート座標をそのまま使用（ツールチップはbodyに対して絶対配置）
    mouseX = event.clientX;
    mouseY = event.clientY;

    // コンテナの相対座標も保持（必要に応じて）
    if (containerRect) {
      // containerX = event.clientX - containerRect.left;
      // containerY = event.clientY - containerRect.top;
    }
  }

  function handleCategoryClick(category: string) {
    if (selectedCategory === category) {
      selectedCategory = null;
    } else {
      selectedCategory = category;
    }
  }

  function handleCategoryFilter(category: string) {
    if (categoryFilter === category) {
      categoryFilter = null;
    } else {
      categoryFilter = category;
    }
  }

  // フィルタリングされたカテゴリ
  $: filteredCategories = categoryFilter
    ? sortedCategories.filter((cat) => cat.category === categoryFilter)
    : sortedCategories;

  // ツールチップに表示するカテゴリ
  $: tooltipCategory = hoveredCategory
    ? scoringResult.categoryScores.find(
        (cat) => cat.category === hoveredCategory,
      )
    : null;
</script>

<div
  class="score-display"
  bind:this={containerElement}
  on:mousemove={handleMouseMove}
  on:mouseleave={() => {
    hoveredCategory = null;
  }}
  role="region"
  aria-label="スコア分析結果"
>
  <!-- 総合スコア表示 -->
  {#if !showDetails}
    <div class="overall-score">
      <div class="chart-container">
        <svg
          viewBox="0 0 {size} {size}"
          preserveAspectRatio="xMidYMid meet"
          class="donut-chart"
        >
          <!-- 背景円 -->
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#ecf0f1"
            stroke-width={strokeWidth}
          />

          <!-- スコア円 -->
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#2ecc71"
            stroke-width={strokeWidth}
            stroke-dasharray={circumference}
            stroke-dashoffset={scoreOffset}
            stroke-linecap="round"
            transform="rotate(-90 {center} {center})"
            class="score-circle"
          />

          <!-- 中央のスコア表示 -->
          <text
            x={center}
            y={center - 10}
            text-anchor="middle"
            class="score-text"
          >
            {formatScore(scoringResult.normalizedScore)}%
          </text>

          <text
            x={center}
            y={center + 15}
            text-anchor="middle"
            class="score-label"
          >
            総合スコア
          </text>

          <text
            x={center}
            y={center + 35}
            text-anchor="middle"
            class="confidence-text"
          >
            信頼度: {formatConfidence(scoringResult.confidence)}%
          </text>
        </svg>
      </div>
    </div>
  {/if}

  {#if showDetails}
    <!-- カテゴリフィルター -->
    <div class="category-filters" data-show-details="true">
      <h3>カテゴリフィルター</h3>
      <div class="filter-buttons">
        <button
          class="filter-button"
          class:active={categoryFilter === null}
          on:click={() => (categoryFilter = null)}
        >
          すべて
        </button>
        {#each sortedCategories as category (category.category)}
          {@const color = categoryColors[category.category] || "#95a5a6"}
          <button
            class="filter-button"
            class:active={categoryFilter === category.category}
            style="--filter-color: {color};"
            on:click={() => handleCategoryFilter(category.category)}
          >
            {getCategoryLabel(category.category)}
          </button>
        {/each}
      </div>
    </div>

    <!-- カテゴリ別スコア表示 -->
    <div class="category-scores" data-show-details="true">
      <h3>カテゴリ別スコア</h3>

      {#each filteredCategories as category, index (category.category)}
        {@const normalizedScore = category.score / category.maxScore}
        {@const color = categoryColors[category.category] || "#95a5a6"}

        <div
          class="category-item"
          class:hovered={hoveredCategory === category.category}
          class:selected={selectedCategory === category.category}
          on:mouseenter={() => (hoveredCategory = category.category)}
          on:mouseleave={() => (hoveredCategory = null)}
          on:click={() => handleCategoryClick(category.category)}
          role="button"
          tabindex="0"
          in:scale={{ duration: 300, delay: index * 50 }}
        >
          <div class="category-header">
            <span class="category-name">
              {getCategoryLabel(category.category)}
            </span>
            <span class="category-score">
              {formatScore(normalizedScore)}%
            </span>
          </div>

          <div class="progress-bar">
            <div class="progress-background"></div>
            <div
              class="progress-fill"
              style="width: {normalizedScore *
                100}%; background-color: {color};"
            ></div>
          </div>

          <div class="category-details">
            <span class="confidence">
              信頼度: {formatConfidence(category.confidence)}%
            </span>
            <span class="applied-rules">
              適用ルール: {category.appliedRules.length}個
            </span>
          </div>

          <!-- 選択されたカテゴリの詳細表示 -->
          {#if selectedCategory === category.category}
            <div class="category-expanded" transition:fade={{ duration: 200 }}>
              <div class="score-breakdown">
                <div class="breakdown-item">
                  <span>実際スコア: {category.score.toFixed(2)}</span>
                </div>
                <div class="breakdown-item">
                  <span>最大スコア: {category.maxScore.toFixed(2)}</span>
                </div>
                <div class="breakdown-item">
                  <span>正規化率: {formatScore(normalizedScore)}%</span>
                </div>
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>

    <!-- 詳細情報 -->
    <div class="score-breakdown">
      <h4>スコア詳細</h4>
      <div class="breakdown-grid">
        <div class="breakdown-item">
          <span class="label">合計スコア:</span>
          <span class="value">{scoringResult.totalScore.toFixed(2)}</span>
        </div>
        <div class="breakdown-item">
          <span class="label">最大可能スコア:</span>
          <span class="value">{scoringResult.maxPossibleScore.toFixed(2)}</span>
        </div>
        <div class="breakdown-item">
          <span class="label">正規化スコア:</span>
          <span class="value"
            >{formatScore(scoringResult.normalizedScore)}%</span
          >
        </div>
      </div>

      <!-- 適用されたルール -->
      <div class="applied-rules-section">
        <h4>適用されたルール</h4>
        <div class="applied-rules-list">
          {#each [...new Set(scoringResult.categoryScores.flatMap((cat) => cat.appliedRules))].filter((rule) => rule !== undefined && rule !== null && rule !== "") as rule}
            <span class="rule-tag {getRuleType(rule)}"
              >{getRuleLabel(rule)}</span
            >
          {/each}
        </div>
      </div>
    </div>
  {:else}
    <!-- showDetails=falseの場合は総合スコアのみ表示（ドーナツチャートのみ） -->
    <!-- この場合、上の.overall-scoreのみが表示される -->
  {/if}

  <!-- ツールチップ -->
  {#if tooltipCategory && hoveredCategory}
    <ScoreTooltip
      categoryScore={tooltipCategory}
      visible={true}
      x={mouseX}
      y={mouseY}
      containerWidth={window.innerWidth}
      containerHeight={window.innerHeight}
    />
  {/if}
</div>

<style>
  .score-display {
    margin: 20px auto;
    font-family: "Hiragino Sans", "Yu Gothic", sans-serif;
    background: white;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  /* showDetails=falseの場合のスタイリング */
  .score-display:not(:has([data-show-details="true"])) {
    background: none;
    box-shadow: none;
    padding: 0;
    margin: 0;
  }

  .score-display:not(:has([data-show-details="true"])) .overall-score {
    margin-bottom: 0;
  }

  .overall-score {
    display: flex;
    justify-content: center;
    margin-bottom: 30px;
  }

  .chart-container {
    position: relative;
    width: 100%;
    margin: 0 auto;
    aspect-ratio: 1 / 1;
  }

  .donut-chart {
    width: 100%;
    height: 100%;
  }

  .score-circle {
    transition: stroke-dashoffset 0.8s ease-in-out;
  }

  .score-text {
    font-size: 32px;
    font-weight: bold;
    fill: #2c3e50;
  }

  .score-label {
    font-size: 14px;
    fill: #7f8c8d;
  }

  .confidence-text {
    font-size: 12px;
    fill: #95a5a6;
  }

  /* Category Filters */
  .category-filters {
    margin-bottom: 20px;
  }

  .category-filters h3 {
    margin: 0 0 12px 0;
    font-size: 16px;
    color: #2c3e50;
    border-bottom: 2px solid #ecf0f1;
    padding-bottom: 6px;
  }

  .filter-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
  }

  .filter-button {
    background: #f8f9fa;
    border: 2px solid #e9ecef;
    color: #495057;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .filter-button:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .filter-button.active {
    background: var(--filter-color, #3498db);
    color: white;
    border-color: var(--filter-color, #3498db);
  }

  .category-scores {
    margin-bottom: 20px;
  }

  .category-scores h3 {
    margin: 0 0 20px 0;
    font-size: 18px;
    color: #2c3e50;
    border-bottom: 2px solid #ecf0f1;
    padding-bottom: 8px;
  }

  .category-item {
    margin-bottom: 16px;
    padding: 12px;
    border-radius: 8px;
    transition: all 0.2s ease;
    cursor: pointer;
  }

  .category-item:hover,
  .category-item.hovered {
    background-color: #f8f9fa;
    transform: translateX(4px);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .category-item.selected {
    background-color: #e3f2fd;
    border-left: 4px solid #2196f3;
    transform: translateX(8px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  .category-expanded {
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #e0e0e0;
  }

  .category-expanded h4 {
    margin: 0 0 8px 0;
    font-size: 12px;
    font-weight: 600;
    color: #2c3e50;
  }

  .applied-rules-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 8px;
  }

  .rule-tag {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 0.8rem;
    font-weight: 500;
    border: 1px solid transparent;
  }

  .rule-tag.consonant {
    background: #dbeafe;
    color: #1e40af;
    border-color: #bfdbfe;
  }

  .rule-tag.vowel {
    background: #fef3c7;
    color: #d97706;
    border-color: #fde68a;
  }

  .rule-tag.special {
    background: #ecfdf5;
    color: #065f46;
    border-color: #a7f3d0;
  }

  .rule-tag.structure {
    background: #f3e8ff;
    color: #7c3aed;
    border-color: #ddd6fe;
  }

  .score-breakdown {
    display: grid;
    gap: 4px;
  }

  .score-breakdown .breakdown-item {
    background: #f5f5f5;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 11px;
    color: #424242;
  }

  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .category-name {
    font-weight: 600;
    color: #2c3e50;
    font-size: 14px;
  }

  .category-score {
    font-weight: bold;
    color: #27ae60;
    font-size: 16px;
  }

  .progress-bar {
    position: relative;
    height: 8px;
    margin-bottom: 8px;
  }

  .progress-background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #ecf0f1;
    border-radius: 4px;
  }

  .progress-fill {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    border-radius: 4px;
    transition: width 0.6s ease-in-out;
  }

  .category-details {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #7f8c8d;
  }

  .score-breakdown {
    border-top: 1px solid #ecf0f1;
    padding-top: 16px;
  }

  .score-breakdown h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    color: #2c3e50;
  }

  .breakdown-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 12px;
  }

  .breakdown-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 12px;
    background-color: #f8f9fa;
    border-radius: 6px;
    font-size: 12px;
  }

  .breakdown-item .label {
    color: #7f8c8d;
  }

  .breakdown-item .value {
    font-weight: 600;
    color: #2c3e50;
  }

  .applied-rules-section {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #ecf0f1;
  }

  .applied-rules-section h4 {
    margin: 0 0 12px 0;
    font-size: 14px;
    color: #2c3e50;
  }

  /* PC表示用の調整 */
  @media (min-width: 1024px) {
    .score-display {
      max-width: none;
      min-width: 400px;
      max-height: none;
      overflow: visible;
      height: auto;
    }

    .overall-score {
      margin-bottom: 20px;
    }

    .category-filters {
      margin-bottom: 16px;
      display: block;
    }

    .category-scores {
      margin-bottom: 16px;
      display: block;
    }

    .category-item {
      margin-bottom: 12px;
    }

    .filter-buttons {
      justify-content: flex-start;
      display: flex;
    }

    .breakdown-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    /* カテゴリフィルターとスコアセクションの強制表示 */
    .category-filters,
    .category-scores,
    .score-breakdown {
      opacity: 1 !important;
      visibility: visible !important;
      height: auto !important;
      overflow: visible !important;
    }

    /* デバッグ用：data属性のある要素を強制表示 */
    [data-show-details="true"] {
      display: block !important;
      opacity: 1 !important;
      visibility: visible !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      position: relative !important;
    }
  }

  /* タブレット対応 */
  @media (min-width: 768px) {
    .filter-buttons {
      justify-content: flex-start;
    }

    .breakdown-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  /* レスポンシブ対応 */
  @media (max-width: 480px) {
    .score-display {
      padding: 16px;
    }

    .breakdown-grid {
      grid-template-columns: 1fr;
    }

    .category-header {
      flex-direction: column;
      align-items: flex-start;
    }

    .category-score {
      margin-top: 4px;
    }
  }

  /* ダークモード対応 */
  @media (prefers-color-scheme: dark) {
    .rule-tag.consonant {
      background: #1e3a8a;
      color: #93c5fd;
      border-color: #3b82f6;
    }

    .rule-tag.vowel {
      background: #92400e;
      color: #fbbf24;
      border-color: #f59e0b;
    }

    .rule-tag.special {
      background: #064e3b;
      color: #6ee7b7;
      border-color: #10b981;
    }

    .rule-tag.structure {
      background: #581c87;
      color: #c4b5fd;
      border-color: #8b5cf6;
    }
  }
</style>
