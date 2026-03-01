# CLAUDE.md

## Project

Tsumugu（紡ぐ） - 会話を記事に紡ぐWebアプリ。AIインタビュワーと音声/テキストで会話し、Markdown形式のブログ記事を生成する。

## Tech Stack

- **Framework**: Nuxt 3 (TypeScript)
- **LLM**: OpenAI GPT-4o
- **STT**: Browser Web Speech API (`SpeechRecognition`, `lang: 'ja-JP'`)
- **TTS**: OpenAI `gpt-4o-mini-tts`
- **DB**: better-sqlite3 (data/ ディレクトリ)
- **Markdown**: marked
- **Package Manager**: yarn

## Commands

- `yarn dev` — 開発サーバー起動
- `yarn build` — プロダクションビルド
- `yarn preview` — ビルド結果のプレビュー

## Setup

```bash
cp .env.example .env
# .env に OPENAI_API_KEY を設定
yarn install
yarn dev
```

## Architecture

- `server/utils/db.ts` — SQLiteシングルトン (sessions, messages テーブル)
- `server/utils/openai.ts` — OpenAIクライアント
- `server/utils/prompts.ts` — システムプロンプト (インタビュワー/記事生成)
- `server/api/chat.post.ts` — SSEストリーミングチャット
- `server/api/article.post.ts` — 記事生成
- `composables/useChat.ts` — ReadableStreamでストリーミング受信
- `composables/useVoice.ts` — Web Speech API (STT)
- `composables/useSession.ts` — セッションCRUD
