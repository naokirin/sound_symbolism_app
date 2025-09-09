# コードスタイルと規約

## TypeScript設定
- **Strict mode**: 有効（厳密な型チェック）
- **ESModule**: 有効（import/export構文）
- **Node resolution**: Node.js形式のモジュール解決

## コーディング規約

### ファイル構造
- `src/`: メインのソースコード
  - `App.svelte`: メインのSvelteコンポーネント
  - `analyzer.ts`: 音象徴分析ロジック
- `public/`: 静的ファイル
  - `rules.json`: 分析ルール設定

### 命名規則
- **変数・関数**: camelCase（例: `impressionComment`, `analyzeWord`）
- **型定義**: PascalCase（例: `Rules`, `AnalysisResult`）
- **定数オブジェクト**: camelCase（例: `impressionAxis`）

### Svelte固有の規約
- `<script lang="ts">`: TypeScript使用を明示
- `bind:value`: 双方向データバインディング
- `{#if} {/if}`: 条件付きレンダリング
- `{#each} {/each}`: 配列のレンダリング

### CSS/スタイル
- Tailwind CSS風のユーティリティクラス使用
- CSS animationsの活用（fadeIn効果）
- レスポンシブデザインの考慮

### データ構造
- Record型の積極的活用（例: `Record<string, string[]>`）
- インターフェース定義による型安全性確保
- JSONデータによる設定の外部化