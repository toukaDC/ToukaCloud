# GitLab Runner (テスト用途限定)

> **本番の CI 用ではありません。** 制約は [共通の README](../README.md) を
> 読んでください。**イメージのビルドはできません。**

## 1. イメージを用意する

公式イメージは root 前提なので使えません。ここの `Dockerfile` を
**GitHub.com などのホストランナーでビルド**して、ToukaCloud のレジストリへ
push してください (設定例は [`../../ci`](../../ci))。

```
docker build --platform linux/amd64 -t <IMAGE_PATH>:v1 .
docker push <IMAGE_PATH>:v1
```

## 2. GitLab 側で runner を作る

Settings → CI/CD → Runners → **New project runner**

- **Run untagged jobs** を有効にするか、タグを決めておく
- 作成後に出る `glrt-` で始まるトークンを控える

## 3. アプリを作る

| 項目 | 値 |
|---|---|
| イメージ | 1 で push したもの |
| ポート | `3000` (**待ち受けません**。公開 URL は応答しません) |
| 環境変数 | [`env.example.yaml`](env.example.yaml) |
| **ストレージ** | **必須。** `/home/runner/config` にマウント |

ストレージを付けないと、**再起動のたびに GitLab 側に runner が増えます**。

## 4. 動作確認

GitLab の Runners 画面で online になれば成功です。試すジョブは
**コンテナを使わないもの**にしてください:

```yaml
test:
  script:
    - echo "hello from ToukaCloud"
    - node --version || true
```

## 動かないもの

| | 理由 |
|---|---|
| `image:` を指定したジョブ | docker executor が使えない (shell 固定) |
| `services:` | 同上 |
| `docker build` / kaniko | 特権が無い ([共通 README](../README.md)) |
| SSH での clone | 22 番が塞がっている。HTTPS を使う |

## 必要なツールを足すには

shell executor はイメージに入っているものしか使えません。`node` や `go` が
要るなら、`Dockerfile` の `apk add` に足してビルドし直してください。
