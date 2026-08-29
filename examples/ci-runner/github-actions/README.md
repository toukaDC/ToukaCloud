# GitHub Actions self-hosted runner (テスト用途限定)

> **本番の CI 用ではありません。** 制約は [共通の README](../README.md) を
> 読んでください。**イメージのビルドはできません。**

## ⚠️ この経路は動作未確認です

**公式の runner は glibc 前提**で、musl (Alpine) 向けのビルドは配布されて
いません。`Dockerfile` では `gcompat` で互換層を入れていますが、runner は
.NET ランタイムを含むため**動く保証がありません**。

動かなかった場合、現状この経路は使えません。**確実に動かしたいなら
[Gitea act_runner](../gitea-act-runner)** を使ってください (Go の静的バイナリで
互換層が不要)。

なお runner 本体は **root で動かすと起動を拒否する**ので、非 root で動かすこと
自体は元から想定されています。そこは相性が良い部分です。

## 手順

1. `Dockerfile` を GitHub.com などでビルドしてレジストリへ push
   (設定例は [`../../ci`](../../ci))
2. Settings → Actions → Runners → **New self-hosted runner** でトークンを控える
3. アプリを作る

| 項目 | 値 |
|---|---|
| イメージ | 1 で push したもの |
| ポート | `3000` (**待ち受けません**) |
| 環境変数 | [`env.example.yaml`](env.example.yaml) |
| **ストレージ** | **必須。** `/home/runner` にマウント (登録情報 `.runner` の置き場) |

## トークンの有効期限に注意

**登録トークンは 1 時間で失効します。** 一度登録できれば PVC 上の `.runner`
が使われるので以後は不要ですが、**PVC を消して作り直すときは新しいトークンを
発行し直してください**。

## ワークフローの書き方

```yaml
on: [push]
jobs:
  test:
    runs-on: [self-hosted, toukacloud]
    steps:
      - run: echo "hello from ToukaCloud"
```

**`container:` と `services:` は使えません** (コンテナを起動できないため)。
`uses:` の action も、内部で Docker を使うものは動きません。
