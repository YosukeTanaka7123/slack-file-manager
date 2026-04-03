# Slack File Manager

Slack ワークスペース内のファイルを一覧表示・削除するための開発者向けツールです。\
パブリック／プライベートチャンネルを選択し、不要なファイルをまとめて削除できます。

***

## Slack アプリの作成とトークン取得

### なぜ User Token が必要か

このツールは **User Token（`xoxp-`** **始まり）** を使用します。\
Bot Token（`xoxb-`）はボットが招待されたチャンネルしか参照できないため、\
プライベートチャンネルを含む全チャンネルの一覧取得には User Token が必要です。

### 手順

1. <https://api.slack.com/apps> を開き、**"Create New App"** → **"From scratch"** をクリック

2. App Name（任意）とインストール先のワークスペースを選択して作成

3. 左サイドバーの **"OAuth & Permissions"** を開く

4. **"User Token Scopes"** セクションまでスクロール（"Bot Token Scopes" は使わない）

5. **"Add an OAuth Scope"** で以下の 4 つのスコープを追加:

   | スコープ        | 用途                             | 使用 API             |
   | --------------- | -------------------------------- | -------------------- |
   | `channels:read` | パブリックチャンネル一覧の取得   | `conversations.list` |
   | `groups:read`   | プライベートチャンネル一覧の取得 | `conversations.list` |
   | `files:read`    | ファイル一覧の取得               | `files.list`         |
   | `files:write`   | ファイルの削除                   | `files.delete`       |

6. ページ上部の **"Install to Workspace"** ボタンをクリックし、OAuth 画面で承認

7. **"User OAuth Token"**（`xoxp-` で始まる文字列）をコピーする\
   ※ "Bot User OAuth Token"（`xoxb-`）と間違えないよう注意

***

## セットアップ

### 1. 環境変数の設定

```bash
cp .env.example .env
```

`.env` を開き、コピーしたトークンを設定:

```
SLACK_TOKEN=xoxp-your-token-here
```

### 2. 依存パッケージのインストール

```bash
bun install
# または
npm install
```

### 3. 開発サーバーの起動

```bash
bun run dev
# または
npm run dev
```

ブラウザで <http://localhost:5173> を開くとアプリが表示されます。

***

## 仕組み

Vite の開発サーバーが `/api/slack/*` へのリクエストを `https://slack.com/api/*` にプロキシし、\
`Authorization: Bearer <token>` ヘッダをサーバーサイドで付与します。\
トークンはブラウザに露出せず、`.env` ファイルにのみ存在します。

***

## トラブルシューティング

| エラー                   | 原因                                       | 対処                                                                  |
| ------------------------ | ------------------------------------------ | --------------------------------------------------------------------- |
| `missing_scope`          | 必要なスコープが追加されていない           | "User Token Scopes" に 4 つのスコープを追加してアプリを再インストール |
| `invalid_auth`           | トークンが誤り、または `.env` が未設定     | `.env` の `SLACK_TOKEN` の値を確認                                    |
| `not_authed`             | `SLACK_TOKEN` 環境変数が空                 | `.env` ファイルが存在するか、値が正しく設定されているか確認           |
| `token_revoked`          | アプリ再インストールにより旧トークンが失効 | 新しい User OAuth Token をコピーして `.env` を更新                    |
| チャンネルが表示されない | プライベートチャンネルに参加していない     | Slack でチャンネルに参加してから再読み込み                            |
