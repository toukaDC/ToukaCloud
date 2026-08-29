# CI 設定のサンプル

> **これは「自分の CI に置く設定」です。** アプリ側の設定 (環境変数) とは
> 別物なので混同しないでください。
>
> | 何の設定か | どこに書くか | サンプル |
> |---|---|---|
> | **CI** (イメージをビルドして push する) | **自分の repo** | このディレクトリ |
> | **アプリ** (環境変数) | ToukaCloud の設定画面 | [`../web-hello/env.example.yaml`](../web-hello/env.example.yaml) |
>
> ToukaCloud では **Kubernetes のマニフェストを書きません。** 指定できるのは
> イメージ・ポート・環境変数・ストレージ (PVC) だけで、あとはプラット
> フォームが組み立てます。
>
> **CI の runner 自体を ToukaCloud 上で動かしたい**場合は
> [`../ci-runner`](../ci-runner) を見てください (テスト用途限定)。

**タグを push したら自動でイメージをビルドして ToukaCloud のレジストリへ
push する**、という CI の設定例です。

自分のリポジトリにコピーして使ってください。**どのアプリでも共通**で、
[`web-hello`](../web-hello) のような Web サービスでも Bot でも同じ形です。

| CI | サンプル | コピー先 |
|---|---|---|
| GitHub Actions | [`github/publish.yml`](github/publish.yml) | `.github/workflows/publish.yml` |
| GitLab CI | [`gitlab/gitlab-ci.yml`](gitlab/gitlab-ci.yml) | `.gitlab-ci.yml` (repo 直下) |
| Gitea Actions | [`gitea/publish.yml`](gitea/publish.yml) | `.gitea/workflows/publish.yml` |

> **ここに置いてあるファイルはそのままでは動きません。** 意図的です。
> `.github/workflows/` のような「CI が自動で読む場所」に置くとこのリポジトリ
> 自身で実行されてしまうので、**コピー元**として別の場所に置いてあります。

他の CI を使う場合も、やることは同じ 3 つ (下記) です。ログイン →
ビルド → push を、その CI の書き方に置き換えてください。

## ⚠️ イメージは linux/amd64 で作ってください

**ToukaCloud のノードは amd64 のみ**です。arm64 のイメージを上げると
`exec format error` で起動しません。

サンプルはすべて `linux/amd64` を明示してあるので、そのまま使えば問題ありません。
**気をつけるのは手元でビルドするとき**です:

```
# Apple Silicon (M1/M2/...) でこれをやると arm64 のイメージができます
docker build -t myapp .

# 正しくはこう
docker build --platform linux/amd64 -t myapp .
```

手元が amd64 の PC なら意識する必要はありません。

## 前提: Docker が使える CI であること

サンプルはすべて **`docker build` / `docker push` で組んで**あります。

**GitHub.com / GitLab.com をそのまま使う場合は、コピーすれば動きます。**
ホストランナーには Docker があり、必要な権限も揃っています。

自前の runner を使う場合は、Docker が動く構成にしてください。

## 用意するもの

どちらの CI でも同じ 3 つです。

| 名前 | 種別 | 中身 |
|---|---|---|
| `REGISTRY_USERNAME` | Secret | ログインに使う名前 (任意。メールアドレスなど) |
| `REGISTRY_TOKEN` | **Secret** | レジストリ画面で発行したアクセストークン |
| `IMAGE_PATH` | Variable | `registry.max3584.net/<tenantId>/<userId>/<projectName>/<アプリ名>` |

**トークンは必ず Secret に置いてください。** Variable は設定画面にもジョブログにも
平文で出ます。GitLab では **Masked** を有効にしてください
(base64 のような 1 行の値でないと mask できない点にも注意)。

`IMAGE_PATH` の形式はレジストリ画面の Project カードに表示されています。

### GitHub Actions

Settings → Secrets and variables → Actions

- **Secrets** タブに `REGISTRY_USERNAME` / `REGISTRY_TOKEN`
- **Variables** タブに `IMAGE_PATH`

### Gitea Actions

Settings → Actions → Secrets / Variables

`runs-on` は **runner の登録時に付けたラベル**です。`ubuntu-latest` のままでは
動かないことがあるので、自前 runner のラベルに合わせてください。
action (`uses:`) を取得できない閉じた環境向けに、**素の docker コマンドで書く
版**をサンプルの末尾にコメントで載せてあります。

### GitLab CI

Settings → CI/CD → Variables

- `REGISTRY_TOKEN` は **Masked** にする
- **Protected を付けるのは、保護タグ / 保護ブランチでしか使わない場合だけ**に
  してください。付けたまま通常のタグで動かすと変数が空のまま login に失敗し、
  「認証情報が違う」ように見えます

## 使い方

```
git tag v1.0.0
git push origin v1.0.0
# → registry.max3584.net/.../<アプリ名>:v1.0.0 が push される
```

あとはアプリの設定画面でイメージの tag を `v1.0.0` に変えれば入れ替わります。

## この設計にした理由

- **タグのときだけ動かす。** ブランチへの push ごとにビルドすると、デプロイ画面で
  選ぶべき tag が分からなくなります
- **`latest` でデプロイしない。** 同じ名前で中身が変わるため、「今どれが動いて
  いるか」が追えなくなります。`latest` も一緒に push していますが、これは手元で
  pull して確かめる用です
- **パスワードは標準入力から渡す** (GitLab 版)。コマンドライン引数に書くと、
  ジョブログとプロセス一覧の両方に残ります

## 詰まったら

| 症状 | 原因 |
|---|---|
| `Cannot connect to the Docker daemon` | runner から Docker が使えない。CI 側の構成を確認する |
| `exec format error` (デプロイ後) | arm64 でビルドしている。`--platform linux/amd64` を付ける |
| `denied: requested access to the resource is denied` | login のパスワードがアクセストークンになっていない |
| push が `403 Forbidden` | トークンを発行した Project と、イメージのパスが違う |
| 変数が空のまま login に失敗 | (GitLab) Protected を付けたまま、保護されていないタグで動かしている |
