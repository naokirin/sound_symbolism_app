# 推奨開発コマンド

## 基本的な開発コマンド

### 依存関係管理
```bash
npm install              # 依存関係をインストール
npm list                # インストール済みパッケージ一覧
```

### 開発・ビルド
```bash
npm run dev             # 開発サーバー起動（Vite）
npm run build           # プロダクションビルド
npm run preview         # ビルド結果のプレビュー
```

### システムコマンド（macOS/Darwin）
```bash
ls -la                  # ファイル一覧（詳細）
find . -name "*.svelte" # Svelteファイル検索
grep -r "pattern" src/  # ソースコード内検索
```

### Git操作
```bash
git status              # 変更状況確認
git add .               # 全変更をステージング
git commit -m "message" # コミット
git log --oneline       # コミット履歴
```

### 開発に便利なコマンド
```bash
cat src/App.svelte      # ファイル内容表示
head -20 public/rules.json # ファイル先頭20行表示
tail -f logs/app.log    # ログファイル監視
```

## 現在の状況
- **依存関係未インストール**: `npm install`の実行が必要
- **開発サーバー未起動**: まず依存関係をインストールしてから`npm run dev`