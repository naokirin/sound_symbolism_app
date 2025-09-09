# Project Structure

## Directory Organization

```
sound_symbolism_app/
├── src/                    # TypeScriptソースコード
│   ├── App.svelte         # メインアプリケーションコンポーネント
│   └── analyzer.ts        # 音象徴分析エンジン
├── public/                # 静的アセット
│   └── rules.json         # 音象徴ルール定義データ
├── .spec-workflow/        # spec-workflow管理ディレクトリ
│   ├── specs/            # 仕様書
│   ├── steering/         # ステアリング文書
│   └── approvals/        # 承認管理
├── .serena/              # Serena（MCP）管理ディレクトリ
│   └── memories/         # プロジェクト記憶
├── .claude/              # Claude設定
├── package.json          # 依存関係とスクリプト定義
├── tsconfig.json         # TypeScript設定
├── vite.config.ts        # Viteビルド設定
└── svelte.config.js      # Svelte設定
```

## Naming Conventions

### Files
- **Svelteコンポーネント**: `PascalCase.svelte` (例: `App.svelte`, `RadarChart.svelte`)
- **TypeScriptモジュール**: `camelCase.ts` (例: `analyzer.ts`, `soundProcessor.ts`)
- **設定ファイル**: 各ツールの標準命名規則に従う
- **テストファイル**: `[filename].test.ts` (例: `analyzer.test.ts`)

### Code
- **インターフェース/タイプ**: `PascalCase` (例: `Rules`, `AnalysisResult`)
- **関数**: `camelCase` (例: `analyzeWord`, `generateImpressionComment`)
- **定数**: `UPPER_SNAKE_CASE` (例: `MAX_INPUT_LENGTH`, `DEFAULT_RULES`)
- **変数**: `camelCase` (例: `inputText`, `analysisResult`)

## Import Patterns

### Import Order
1. 外部ライブラリ（Svelte等）
2. 内部モジュール（相対パス）
3. 型定義のみのインポート

### Module Organization
```typescript
// 外部ライブラリ
import { onMount } from 'svelte';

// 内部モジュール
import { analyzeWord, type Rules, type AnalysisResult } from './analyzer';

// 型のみインポート
import type { ComponentProps } from 'svelte';
```

## Code Structure Patterns

### Module/File Organization
```typescript
// 1. 型定義
export interface Rules {
  // ...
}

// 2. 定数
const DEFAULT_MAPPING = {
  // ...
};

// 3. メイン関数
export function analyzeWord(word: string, rules: Rules): AnalysisResult {
  // ...
}

// 4. ヘルパー関数
function toRomaji(text: string): string {
  // ...
}

// 5. ユーティリティ関数
function computeImpressionScores(details: Record<string, string[]>): Record<string, number> {
  // ...
}
```

### Function Organization
```typescript
function analyzeWord(word: string, rules: Rules): AnalysisResult {
  // 1. 入力バリデーション
  if (!word || word.length === 0) {
    throw new Error('Input word is required');
  }

  // 2. データ初期化
  const details: Record<string, string[]> = {
    start: [],
    end: [],
    length: [],
    repetition: []
  };

  // 3. メイン処理
  // 分析ロジック...

  // 4. 結果生成
  return { summary, details };
}
```

### File Organization Principles
- 1ファイル1メイン責任（analyzer.ts = 分析エンジン、App.svelte = UI制御）
- 公開APIを先頭で定義（export文を上部に配置）
- 実装詳細は下部に配置
- 型定義は使用箇所の近くまたは上部で定義

## Code Organization Principles

1. **Single Responsibility**: 
   - `analyzer.ts`: 音象徴分析ロジック専用
   - `App.svelte`: UI制御とイベントハンドリング専用
   - `rules.json`: 音象徴ルール定義専用

2. **Modularity**: 
   - 分析エンジンはUIから独立
   - ルールデータは設定ファイルとして外部化
   - 各機能は再利用可能な関数として設計

3. **Testability**: 
   - 純粋関数による分析ロジック設計
   - 副作用の最小化
   - モック可能な外部依存関係

4. **Consistency**: 
   - TypeScript strict modeによる一貫性保証
   - Svelteの標準パターンに準拠

## Module Boundaries

### Core vs UI
- **Core** (`analyzer.ts`): ビジネスロジック、外部依存なし
- **UI** (`App.svelte`): プレゼンテーション層、分析エンジンを利用

### Data vs Logic
- **Data** (`rules.json`): 音象徴ルール、静的設定データ
- **Logic** (`analyzer.ts`): データを使った動的分析処理

### Public API vs Internal
- **Public**: `analyzeWord`, `Rules`, `AnalysisResult`
- **Internal**: `toRomaji`, `computeImpressionScores`, `mapping`

### Dependencies direction
```
App.svelte → analyzer.ts → rules.json
     ↑           ↑
   User Input  Data Load
```

## Code Size Guidelines

- **File size**: 300行以下を目標（現在analyzer.ts: ~120行、App.svelte: ~100行）
- **Function size**: 50行以下、複雑な処理は分割
- **Class/Module complexity**: サイクロマティック複雑度10以下
- **Nesting depth**: 3レベル以下、早期return推奨

## Dashboard/Monitoring Structure

### Single Page Application構造
```
src/
├── App.svelte              # メインコンポーネント
│   ├── Input section      # テキスト入力フィールド
│   ├── Analysis section   # 分析実行ボタン
│   ├── Results section    # レーダーチャート + コメント
│   └── Footer section     # 説明・リンク
└── analyzer.ts            # 分析エンジン（UI非依存）
```

### Separation of Concerns
- UI制御: Svelteコンポーネント（リアクティブ変数、イベントハンドリング）
- ビジネスロジック: TypeScriptモジュール（純粋関数、データ変換）
- データ層: JSON設定ファイル（ルール定義、設定値）
- 表示ロジック: SVG/CSS（レーダーチャート、スタイリング）

## Documentation Standards
- 全てのpublic関数にJSDocコメント必須
- 複雑な分析ロジックにインラインコメント
- 型定義に説明コメント
- README.mdでプロジェクト全体の概要説明
- spec-workflowによる仕様書管理

### JSDocコメント例
```typescript
/**
 * 日本語文字列の音象徴分析を実行
 * @param word - 分析対象の文字列（ひらがな・カタカナ）
 * @param rules - 音象徴分析ルール定義
 * @returns 分析結果（サマリーコメントと詳細データ）
 */
export function analyzeWord(word: string, rules: Rules): AnalysisResult {
  // ...
}
```