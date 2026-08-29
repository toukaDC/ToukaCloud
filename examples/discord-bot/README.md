# Discord bot (ToukaCloud Bot サンプル)

`ping` と発言すると `pong` と返すだけの Discord bot。ToukaCloud の
**Bot (worker)** で動かすための最小構成です。

## このサンプルが示していること

- リポジトリ直下の `index.js` が起動される (`/app/src/index.js` にマウントされる)
- `package.json` があれば依存が自動 install される
- トークンのような秘密は**コードに書かず環境変数で渡す**
- 設定漏れ (`DISCORD_TOKEN` 未設定) は**理由をログに出して終了する** —
  Bot には URL も probe も無いので、黙って落ちると画面には「再起動を
  繰り返している」ことしか出ません

## 使い方

### 1. Discord 側の準備

1. https://discord.com/developers/applications で Application を作る
2. Bot タブでトークンを発行する (これが `DISCORD_TOKEN`)
3. `MESSAGE CONTENT INTENT` を有効にする (メッセージ本文を読むため)
4. OAuth2 → URL Generator で `bot` スコープを選び、生成された URL でサーバに招待

### 2-A. Git から取得する場合 (推奨)

このディレクトリの内容を**自分の公開リポジトリ**にコピーして push します。

```
your-repo/
├── index.js
└── package.json
```

ToukaCloud の Bot 作成画面で:

1. 取得元 = **Git から取得**
2. リポジトリ URL = `https://github.com/<あなた>/<repo>`
3. 環境変数に `DISCORD_TOKEN=...` を設定
4. 作成

非公開リポジトリの場合は、先に画面の **Git アクセストークン**
(`/worker/git-credentials`) でトークンを登録してください。
詳しくは利用ガイドの「Bot (常駐プロセス)」→ 非公開リポジトリ を参照。

> **社内 GitLab (`gitlab.max3584.net`) からは取得できません。**
> テナントの egress が IPv6 に届かないため、GitHub などの公開ホストを
> 使ってください。

### 2-B. コードを貼る場合

作成画面で取得元 = **直接編集** を選び、雛形から「Discord bot」を選ぶと
ほぼ同じコードが入ります。`index.js` と `package.json` の内容を
このディレクトリのもので置き換えても構いません。

### 3. 動作確認

- ステータスタブが「稼働中」になる
- ログタブ (Bot 本体) に `logged in as <名前>#0000` が出る
- Discord で `ping` と発言すると `pong` が返る

## 環境変数

| 名前 | 必須 | 既定 | 説明 |
|---|---|---|---|
| `DISCORD_TOKEN` | ✅ | — | Bot トークン。未設定なら起動時に終了する |
| `PING_REPLY` | | `pong` | `ping` への返信文 |

## 制約 (ToukaCloud の Bot 共通)

- **外向き通信のみ。** 外部からの接続は受けられません (公開 URL は無い)
- 依存の install は `--ignore-scripts`。ビルドが要る native モジュール
  (`zlib-sync` など) は使えません。discord.js 本体は純 JS なので動きます
- 直接編集の場合はファイルがフラット構成のみ (`src/foo.js` は不可)。
  **Git 取得ならディレクトリを作れます**が、起動されるのは直下の `index.js` です
- レプリカは 0 か 1。同じ Bot が二重に起動することはありません

## 更新のしかた

- **Git 取得**: リポジトリを更新しただけでは動作は変わりません。設定タブの
  「Git から取り直す」を押すと、その時点の commit で起動し直します
  (どの commit が動いているかを画面から追えるようにするため)
- **直接編集**: 設定タブでコードを保存すると再起動します
