# Gitea act_runner (テスト用途限定)

> **本番の CI 用ではありません。** 制約は [共通の README](../README.md) を
> 読んでください。**イメージのビルドはできません。**

3 つの中では**一番素直に動く**はずです。act_runner は Go の静的バイナリで、
`host` モードならコンテナを起動しないためです。

## 1. イメージを用意する

`Dockerfile` を GitHub.com などでビルドして、ToukaCloud のレジストリへ
push してください (設定例は [`../../ci`](../../ci))。

## 2. Gitea 側で登録トークンを発行

Settings → Actions → Runners → 登録トークンを控える

## 3. アプリを作る

| 項目 | 値 |
|---|---|
| イメージ | 1 で push したもの |
| ポート | `3000` (**待ち受けません**) |
| 環境変数 | [`env.example.yaml`](env.example.yaml) |
| **ストレージ** | **必須。** `/home/runner/config` にマウント |

## 4. ワークフローの書き方

**`runs-on` はラベルに合わせ、`container:` は使わないでください。**

```yaml
on: [push]
jobs:
  test:
    runs-on: toukacloud        # 登録時のラベル
    steps:
      - run: echo "hello from ToukaCloud"
```

`uses:` の action は **Gitea が GitHub から取得します**。取得できない環境なら
`run:` だけで組んでください。

## 動かないもの

| | 理由 |
|---|---|
| `container:` を使うジョブ | コンテナを起動できない (`:host` で登録している) |
| `docker build` | 特権が無い |
| SSH での clone | 22 番が塞がっている |
