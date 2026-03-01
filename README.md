# Tsumugu — 会話を記事に紡ぐ

AIインタビュワーと会話するだけで、Markdown形式のブログ記事を自動生成するWebアプリです。

## 特徴

- **会話から記事生成** — AIが質問を投げかけ、5〜10往復の自然な会話からブログ記事を構成
- **音声入力** — Spaceキー長押し or マイクボタンで push-to-talk 方式の音声入力（Chrome/Edge対応）
- **音声読み上げ** — AIの応答をOpenAI TTSで自然な日本語音声で読み上げ
- **ストリーミング応答** — SSEによるリアルタイムのチャット表示
- **Markdownエクスポート** — 生成された記事をコピー or `.md` ファイルとしてダウンロード

## 技術スタック

| 区分 | 技術 |
|------|------|
| フレームワーク | Nuxt 3 (TypeScript) |
| LLM | OpenAI GPT-4o |
| 音声入力 (STT) | Web Speech API (`SpeechRecognition`) |
| 音声出力 (TTS) | OpenAI `gpt-4o-mini-tts` |
| DB | better-sqlite3 |
| Markdown描画 | marked |
| パッケージマネージャ | yarn |

## セットアップ

```bash
# 依存パッケージのインストール
yarn install

# 環境変数の設定
cp .env.example .env
# .env を編集して OPENAI_API_KEY を設定

# 開発サーバーの起動
yarn dev
```

http://localhost:3000 でアプリにアクセスできます。

## 使い方

1. トップページでトピック（例：「パリ旅行」「Vue.js 3のComposition API」）を入力
2. AIインタビュワーが最初の質問を投げかける
3. テキスト入力 or Spaceキー長押しで音声入力して回答
4. AIが深掘り質問を繰り返し、素材を収集（5〜10往復）
5. 「記事を生成」ボタンでMarkdownブログ記事を生成
6. プレビューを確認し、コピー or ダウンロード

## コマンド

| コマンド | 説明 |
|----------|------|
| `yarn dev` | 開発サーバー起動 |
| `yarn build` | プロダクションビルド |
| `yarn preview` | ビルド結果のプレビュー |

## プロジェクト構成

```
├── pages/
│   ├── index.vue                 # セッション一覧 / 新規作成
│   └── session/[id].vue          # チャット画面
├── components/
│   ├── ChatMessage.vue           # メッセージバブル
│   ├── ChatMessageList.vue       # メッセージ一覧（自動スクロール）
│   ├── ChatInput.vue             # テキスト入力 + 送信ボタン
│   ├── VoiceRecordButton.vue     # マイクボタン（push-to-talk）
│   ├── ArticlePreview.vue        # 記事プレビュー / コピー / DL
│   ├── SessionList.vue           # セッション一覧
│   └── SessionCard.vue           # セッションカード
├── composables/
│   ├── useChat.ts                # ストリーミングチャット
│   ├── useVoice.ts               # Web Speech API (STT)
│   └── useSession.ts             # セッションCRUD
├── server/
│   ├── api/
│   │   ├── chat.post.ts          # SSEストリーミング応答
│   │   ├── article.post.ts       # 記事生成
│   │   ├── tts.post.ts           # 音声合成
│   │   └── sessions/             # セッションCRUD (5ルート)
│   └── utils/
│       ├── db.ts                 # SQLiteシングルトン
│       ├── openai.ts             # OpenAIクライアント
│       └── prompts.ts            # システムプロンプト
├── types/
│   ├── index.ts                  # 型定義
│   └── speech.d.ts               # Web Speech API 型宣言
└── data/                         # SQLite DB（gitignore対象）
```

## 動作要件

- Node.js 18+
- macOS: Xcode Command Line Tools（better-sqlite3のビルドに必要）
- 音声入力: Chrome / Edge（Web Speech API対応ブラウザ）

## ライセンス

MIT
