<script lang="ts">
  import type { CategoryScore } from "../analyzer";

  // 従来の印象分析データ型
  export let data: {
    bright?: number;
    heavy?: number;
    soft?: number;
    sharp?: number;
    light?: number;
  } | null = null;

  // 新しいスコアリング結果データ型
  export let scoringData: CategoryScore[] | null = null;

  export let confidence: number = 1;
  export let size: number = 300;

  let hoveredAxis: string | null = null;

  // カテゴリ名の日本語マッピング
  const categoryLabels: Record<string, string> = {
    bright: "明るさ",
    heavy: "重厚さ",
    soft: "柔らかさ",
    sharp: "鋭さ",
    light: "軽やかさ",
    brightness: "明るさ",
    heaviness: "重厚さ",
    softness: "柔らかさ",
    sharpness: "鋭さ",
    hardness_softness: "硬さ",
    size: "大きさ",
  };

  // 動的軸生成：スコアリングデータがある場合はそれを使用、なければ従来の5軸
  $: axes = (() => {
    if (scoringData && scoringData.length > 0) {
      // スコアリングデータから軸を生成（指定された順序で）
      const orderedCategories = [
        "brightness",
        "size",
        "heaviness",
        "sharpness",
        "hardness_softness",
      ];
      const orderedScoringData = orderedCategories
        .map((category) =>
          scoringData.find((item) => item.category === category),
        )
        .filter(Boolean);

      const angleStep = 360 / orderedScoringData.length;
      return orderedScoringData.map((category, index) => ({
        key: category.category,
        label: categoryLabels[category.category] || category.category,
        angle: index * angleStep,
        scoreData: category,
      }));
    } else if (data) {
      // 従来の5軸設定
      return [
        { key: "bright", label: "明るさ", angle: 0 }, // 12時
        { key: "sharp", label: "鋭さ", angle: 72 }, // 2時24分
        { key: "light", label: "軽やかさ", angle: 144 }, // 4時48分
        { key: "soft", label: "柔らかさ", angle: 216 }, // 7時12分
        { key: "heavy", label: "重厚さ", angle: 288 }, // 9時36分
      ];
    } else {
      return [];
    }
  })();

  const center = size / 2;
  const maxRadius = center * 0.8;

  // 角度をラジアンに変換し、座標を計算
  function getCoordinates(angle: number, radius: number) {
    const rad = ((angle - 90) * Math.PI) / 180; // 12時を0度にするために-90度
    return {
      x: center + radius * Math.cos(rad),
      y: center + radius * Math.sin(rad),
    };
  }

  // データポイントの座標を計算
  $: dataPoints = axes.map((axis) => {
    let value: number;
    let normalizedValue: number;

    if (scoringData && "scoreData" in axis) {
      // スコアリングデータの場合：0-1の正規化スコアを使用
      value = axis.scoreData.score / axis.scoreData.maxScore;
      normalizedValue = Math.max(0, Math.min(1, value)); // 0から1にクランプ
    } else if (data && axis.key in data) {
      // 従来のデータの場合：-1から1の範囲
      value = data[axis.key as keyof typeof data] || 0;
      normalizedValue = Math.max(-1, Math.min(1, value)); // -1から1にクランプ
      normalizedValue = (normalizedValue + 1) / 2; // 0から1に変換
    } else {
      value = 0;
      normalizedValue = 0;
    }

    const radius = maxRadius * normalizedValue;
    return {
      ...axis,
      value: scoringData ? value : value || 0, // 元の値を保持
      normalizedValue,
      ...getCoordinates(axis.angle, radius),
    };
  });

  // グリッドライン用の座標
  $: gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0].map((level) =>
    axes.map((axis) => getCoordinates(axis.angle, maxRadius * level)),
  );

  // データパスを生成
  $: dataPath =
    dataPoints
      .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
      .join(" ") + " Z";

  // 軸ラベルの座標
  $: axisLabels = axes.map((axis) => ({
    ...axis,
    ...getCoordinates(axis.angle, maxRadius + 30),
  }));
</script>

<div class="radar-chart-container">
  <svg
    viewBox="0 0 {size} {size}"
    preserveAspectRatio="xMidYMid meet"
    class="radar-chart-svg"
  >
    <!-- グリッドライン -->
    {#each gridLevels as level, levelIndex}
      <polygon
        points={level.map((point) => `${point.x},${point.y}`).join(" ")}
        class="grid-line grid-level-{levelIndex + 1}"
        fill="none"
        stroke="var(--grid-color, #e0e0e0)"
        stroke-width="1"
        opacity={0.3 + levelIndex * 0.1}
      />
    {/each}

    <!-- 軸線 -->
    {#each axes as axis}
      {@const axisEnd = getCoordinates(axis.angle, maxRadius)}
      <line
        x1={center}
        y1={center}
        x2={axisEnd.x}
        y2={axisEnd.y}
        stroke="var(--axis-color, #666)"
        stroke-width="1"
        opacity="0.5"
      />
    {/each}

    <!-- データエリア -->
    <path
      d={dataPath}
      fill="var(--data-fill, rgba(59, 130, 246, 0.3))"
      stroke="var(--data-stroke, rgb(59, 130, 246))"
      stroke-width="2"
      opacity={confidence}
    />

    <!-- データポイント -->
    {#each dataPoints as point}
      <circle
        cx={point.x}
        cy={point.y}
        r="4"
        fill="var(--data-stroke, rgb(59, 130, 246))"
        stroke="white"
        stroke-width="2"
        class="data-point"
        class:hovered={hoveredAxis === point.key}
        role="button"
        tabindex="0"
        aria-label="{point.label}: {point.value.toFixed(2)}"
        on:mouseenter={() => (hoveredAxis = point.key)}
        on:mouseleave={() => (hoveredAxis = null)}
        on:focus={() => (hoveredAxis = point.key)}
        on:blur={() => (hoveredAxis = null)}
      />
    {/each}

    <!-- 軸ラベル -->
    {#each axisLabels as label}
      <text
        x={label.x}
        y={label.y}
        text-anchor="middle"
        dominant-baseline="central"
        class="axis-label"
        class:hovered={hoveredAxis === label.key}
        font-size="12"
        fill="var(--label-color, #333)"
        role="button"
        tabindex="0"
        aria-label="軸ラベル: {label.label}"
        on:mouseenter={() => (hoveredAxis = label.key)}
        on:mouseleave={() => (hoveredAxis = null)}
        on:focus={() => (hoveredAxis = label.key)}
        on:blur={() => (hoveredAxis = null)}
      >
        {label.label}
      </text>
    {/each}

    <!-- 中心のスコア値表示 -->
    {#if hoveredAxis}
      {@const hoveredData = dataPoints.find((p) => p.key === hoveredAxis)}
      {#if hoveredData}
        <text
          x={center}
          y={center}
          text-anchor="middle"
          dominant-baseline="central"
          class="center-value"
          font-size="16"
          font-weight="bold"
          fill="var(--data-stroke, rgb(59, 130, 246))"
        >
          {hoveredData.value.toFixed(2)}
        </text>
      {/if}
    {/if}
  </svg>

  <!-- ツールチップ -->
  {#if hoveredAxis}
    {@const hoveredPoint = dataPoints.find((p) => p.key === hoveredAxis)}
    {#if hoveredPoint}
      <div class="tooltip" style="--confidence: {confidence}">
        <strong>{hoveredPoint.label}</strong><br />
        {#if scoringData && "scoreData" in hoveredPoint}
          スコア: {(hoveredPoint.value * 100).toFixed(1)}%<br />
          信頼度: {(hoveredPoint.scoreData.confidence * 100).toFixed(0)}%<br />
          適用ルール: {hoveredPoint.scoreData.appliedRules.length}個
        {:else}
          スコア: {hoveredPoint.value.toFixed(2)}<br />
          信頼度: {(confidence * 100).toFixed(0)}%
        {/if}
      </div>
    {/if}
  {/if}
</div>

<style>
  .radar-chart-container {
    position: relative;
    display: block;
    width: 100%;
    max-width: 400px;
    margin: 20px auto;
    padding: 20px;
    background: white;
  }

  /* IE11 フォールバック */
  .radar-chart-container {
    position: relative;
    width: 100%;
    height: 0;
    padding-bottom: 100%; /* 1:1 アスペクト比 */
  }

  .radar-chart-svg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: block;
    overflow: visible;
  }

  /* aspect-ratio サポート時 */
  @supports (aspect-ratio: 1) {
    .radar-chart-container {
      height: auto;
      padding-bottom: 0;
      aspect-ratio: 1 / 1;
    }

    .radar-chart-svg {
      position: static;
    }
  }

  .data-point {
    cursor: pointer;
    transition: r 0.2s ease;
  }

  .data-point:hover,
  .data-point.hovered {
    r: 6;
  }

  .axis-label {
    cursor: pointer;
    transition: font-size 0.2s ease;
  }

  .axis-label:hover,
  .axis-label.hovered {
    font-size: 14px;
    font-weight: bold;
  }

  .center-value {
    pointer-events: none;
  }

  .tooltip {
    position: absolute;
    top: 10px;
    right: 10px;
    background: white;
    border: 1px solid var(--data-stroke, rgb(59, 130, 246));
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    opacity: var(--confidence, 1);
    pointer-events: none;
    z-index: 10;
  }

  /* モバイル対応 */
  @media (max-width: 767px) {
    .radar-chart-container {
      max-width: 100%;
      padding: 16px;
      margin: 16px auto;
    }

    .axis-label {
      font-size: 10px;
    }

    .tooltip {
      font-size: 10px;
      padding: 6px 8px;
    }
  }

  /* タブレット対応 */
  @media (min-width: 768px) {
    .radar-chart-container {
      max-width: 350px;
      padding: 20px;
      margin: 20px auto;
    }

    .axis-label {
      font-size: 12px;
    }

    .tooltip {
      font-size: 12px;
      padding: 8px 12px;
    }
  }

  /* PC対応 */
  @media (min-width: 1024px) {
    .radar-chart-container {
      padding: 24px;
      margin: 24px auto;
    }

    .axis-label {
      font-size: 12px;
    }

    .axis-label:hover,
    .axis-label.hovered {
      font-size: 14px;
      font-weight: bold;
    }

    .tooltip {
      font-size: 12px;
      padding: 8px 12px;
    }
  }

  /* カラーテーマのサポート */
  .radar-chart-container {
    --grid-color: #e0e0e0;
    --axis-color: #666;
    --data-fill: rgba(59, 130, 246, 0.3);
    --data-stroke: rgb(59, 130, 246);
    --label-color: #333;
  }

  @media (prefers-color-scheme: dark) {
    .radar-chart-container {
      background: #1f2937;
      border-color: #374151;
      --grid-color: #404040;
      --axis-color: #888;
      --data-fill: rgba(96, 165, 250, 0.3);
      --data-stroke: rgb(96, 165, 250);
      --label-color: #e5e5e5;
    }

    .tooltip {
      background: #1f2937;
      color: #e5e5e5;
      border-color: var(--data-stroke);
    }
  }
</style>
