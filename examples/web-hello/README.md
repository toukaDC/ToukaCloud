# web-hello (Web サービスの動作確認用サンプル)

ToukaCloud の **Web サービス**が動くことを確認するための最小サンプルです。

- **依存ゼロ** — Node の標準モジュールだけ。`npm install` が要らないので
  ビルドが速く、依存の脆弱性でイメージが弾かれることもありません
- **環境変数ゼロ** — 何も設定しなくても起動します
- **非 root で動く** — プラットフォームの要求 (uid 1000) に合わせてあります

Bot (worker) のサンプルは [worker-hello](../worker-hello) です。こちらは
**公開 URL を持つ**アプリ用です。

## イメージ不要で公開する (コードデプロイ)

このサンプルは **Docker イメージをビルドしなくても** Web サービスにデプロイ
できます。`index.js` が `process.env.PORT` を listen し、依存ゼロなので
そのまま動きます。**まず試すだけなら、下の「1〜5」(イメージ版) よりこちらが
速い**です。

### A. Git から公開する (推奨)

作成画面で **デプロイ方法 = コード** → ランタイム **Node.js** → 取得元
**Git から取得** を選び、次を指定します。

| 項目 | 値 |
|---|---|
| リポジトリ URL | `https://github.com/toukaDC/ToukaCloud` |
| サブディレクトリ | `examples/web-hello` |
| listen ポート | `3000` |

自分のリポジトリに置くなら、`index.js` (依存があれば `package.json` も)
を **リポジトリ直下**に置いてその URL を指定します。作成時に commit が
固定されるので、リポジトリを更新しても動作は変わりません。

> **公開リポジトリのみ**です。社内 GitLab (`gitlab.max3584.net`) や
> 非公開リポジトリからは取得できません。

### B. コードを貼って公開する

作成画面で **デプロイ方法 = コード** → ランタイム **Node.js** → 取得元
**直接編集** を選び、`index.js` の中身を貼ります。1 ファイルで動くので
そのまま貼れます (貼り付けは 1 ファイルのみ。複数ファイルや依存が要るなら A)。

どちらも公開先は `https://<アプリ名>.<テナントID>.tenant.max3584.net` で、
イメージ版と同じです。ビルド・push・レジストリは要りません。

静的サイト (HTML/CSS/JS) のサンプルは
[web-static-hello](../web-static-hello) にあります。


## 1. 手元で動かす

```
node index.js
# → http://localhost:3000
```

Docker で確かめるなら:

```
docker build --platform linux/amd64 -t web-hello .
docker run --rm -p 3000:3000 web-hello
```

> **`--platform linux/amd64` を付けてください。** ToukaCloud のノードは
> amd64 のみで、arm64 のイメージは `exec format error` で起動しません。
> Apple Silicon の Mac では付けないと arm64 になります。

## 2. レジストリに push する

イメージの置き場所はレジストリ画面の Project カードに表示されます。
`<tenantId>` などは実際の値に置き換えてください。

```
docker login registry.max3584.net
# Username: 任意 (メールアドレスなど)
# Password: レジストリ画面で発行したアクセストークン

docker tag web-hello \
  registry.max3584.net/<tenantId>/<userId>/<projectName>/web-hello:v1.0.0

docker push \
  registry.max3584.net/<tenantId>/<userId>/<projectName>/web-hello:v1.0.0
```

> **`latest` でデプロイしないでください。** 同じ名前で中身が変わるため、
> 「今どれが動いているか」が追えなくなります。`v1.0.0` のように
> 変わらない tag を付けて、それを指定してデプロイします。

## 3. アプリを作る

Web サービスの作成画面で指定します。**マニフェストを書く必要はありません** —
指定できるのは次の項目だけで、あとはプラットフォームが組み立てます。

| 項目 | 値 | 備考 |
|---|---|---|
| イメージ | `registry.max3584.net/<tenantId>/<userId>/<projectName>/web-hello:v1.0.0` | |
| ポート | `3000` | 公開の経路はここ宛に作られます |
| 環境変数 | (無くても動きます) | [`env.example.yaml`](env.example.yaml) 参照 |
| ストレージ | (不要) | 必要なら PVC を 1 つ付けられます |

作成すると `https://<アプリ名>.<テナントID>.tenant.max3584.net` で公開されます。

### 3.1 環境変数を設定する

設定画面の環境変数欄は **YAML と `KEY=value` (dotenv) の両方**を受け付けます。
書き方の例を [`env.example.yaml`](env.example.yaml) に置いてあります。

制約が 2 つあります:

- **値は文字列だけ。** ネストした構造は書けません
- **`valueFrom` は使えません。** Secret / ConfigMap の参照はプラットフォーム側が
  管理します

DB を連携すると `DATABASE_*` が自動で入ります。**それらの名前は手では編集
できません** (衝突するとエラーになります)。

## 4. 確認できること

| 見る場所 | 期待 |
|---|---|
| `/` | 起動時刻と稼働時間が出る |
| `/healthz` | `ok` が返る |
| `/env` | 渡っている環境変数 (パスワード類は伏字) |
| ステータス | 稼働中 / 再起動回数 0 |

**DB を連携した場合**は `/env` に `DATABASE_HOST` などが出ます。連携が効いて
いるかはここで確認できます。

## 5. CI で自動化する

タグを push したら自動でビルド & push する設定のサンプルが
**[`examples/ci`](../ci)** にあります (GitHub Actions / GitLab CI / Gitea Actions)。

用意するのは 3 つだけです — `REGISTRY_USERNAME` / `REGISTRY_TOKEN` (どちらも
Secret) と `IMAGE_PATH` (Variable)。詳細と詰まったときの対処は
[ci の README](../ci/README.md) にまとめてあります。

使い方:

```
git tag v1.0.0
git push origin v1.0.0
# → registry.max3584.net/.../web-hello:v1.0.0 が push される
```

あとは作成画面 (または設定タブ) でイメージの tag を `v1.0.0` に変えれば
新しい版に入れ替わります。

## よくある詰まり方

| 症状 | 原因 |
|---|---|
| 起動しているのに応答しない | `localhost` で待ち受けている。**`0.0.0.0`** にする |
| 停止・更新に 30 秒かかる | `SIGTERM` を受けていない。受け取って終了する |
| 起動直後に落ちる | root を要求するイメージ。`USER` を非 root にする |
| push が `403 Forbidden` | トークンの Project が違う。イメージのパスと発行元を合わせる |
| `denied: requested access...` | login のパスワードがトークンになっていない |
