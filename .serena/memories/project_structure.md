# プロジェクト構造

## ディレクトリ構造
```
sound_symbolism_app/
├── .serena/              # Serena設定
├── .claude/              # Claude設定
├── public/               # 静的ファイル
│   └── rules.json       # 音象徴分析ルール設定
├── src/                  # ソースコード
│   ├── App.svelte       # メインコンポーネント
│   └── analyzer.ts      # 分析ロジック
├── package.json         # NPM設定・依存関係
├── tsconfig.json        # TypeScript設定
├── svelte.config.js     # Svelte設定
├── vite.config.ts       # Vite設定
└── .gitignore           # Git除外設定
```

## 主要ファイルの役割

### コアファイル
- **`src/App.svelte`**: UIコンポーネント、レーダーチャート描画、ユーザーインタラクション
- **`src/analyzer.ts`**: 音象徴分析エンジン、印象軸計算、コメント生成
- **`public/rules.json`**: 音韻・構造分析ルール（子音、母音、特殊音素、語構造）

### 設定ファイル
- **`package.json`**: プロジェクト設定、依存関係、NPMスクリプト
- **`tsconfig.json`**: TypeScript厳密設定
- **`vite.config.ts`**: Viteビルド設定、Svelteプラグイン設定

### 分析ルールの構造（rules.json）
- `phoneme`: 音素別印象（子音、母音、特殊音）
- `structure`: 語構造別印象（繰り返し、語尾、長さ）
- `start`: 語頭音による印象
- `rhyme`: 押韻パターン

### 印象軸システム
- **明るさ軸**: bright値による明るい↔暗い印象
- **重さ軸**: heavy値による軽快↔重厚印象  
- **柔らかさ軸**: soft値による柔らかい↔硬い印象