# CI runner を ToukaCloud 上で動かす (テスト用途限定)

> ## ⚠️ これは検証・テスト用のサンプルです
>
> **本番の CI をここに載せることは想定していません。** 後述のとおり
> **コンテナイメージのビルドができない**など制約が大きく、通常の CI として
> 使うには足りません。
>
> 「軽いジョブを自前の runner で回してみる」「runner が常駐できるか試す」
> といった用途に限って使ってください。

CI の runner (GitLab Runner / GitHub Actions self-hosted / Gitea act_runner) を
**Web サービス**としてデプロイするサンプルです。

| runner | ディレクトリ |
|---|---|
| GitLab Runner | [`gitlab-runner/`](gitlab-runner) |
| GitHub Actions self-hosted | [`github-actions/`](github-actions) |
| Gitea act_runner | [`gitea-act-runner/`](gitea-act-runner) |

## できること / できないこと

ToukaCloud のコンテナは次の条件で動きます。**これが runner の能力をそのまま
決めます。**

```
runAsNonRoot: true,  runAsUser: 1000     ← root になれない
capabilities: drop ALL                   ← 特権を 1 つも持たない
allowPrivilegeEscalation: false          ← 取り返すこともできない
seccompProfile: RuntimeDefault
```

| やらせたいこと | 可否 |
|---|---|
| ジョブを受けてシェルコマンドを実行 (テスト / lint / 静的解析) | ✅ |
| CI サーバへの polling・API 呼び出し (HTTPS) | ✅ |
| 成果物のアップロード | ✅ |
| **コンテナイメージのビルド** | ❌ **できません** |
| **コンテナを起動するジョブ** (docker executor / `container:`) | ❌ できません |
| SSH での clone / デプロイ | ❌ **22 番が塞がっています** (HTTPS なら可) |

## なぜビルドができないのか

「daemon が無いから」ではありません。**どのツールでも共通して root 相当の
権限が要る**からです。

| ツール | 必要なもの | この環境 |
|---|---|---|
| docker (dind) | 特権コンテナ | ❌ |
| kaniko | コンテナ内 root + `CAP_CHOWN` / `FOWNER` / `DAC_OVERRIDE` | ❌ |
| Buildah rootless | user namespace + `newuidmap` (setuid) | ❌ `no_new_privs` で setuid が効かない |
| BuildKit rootless | 同上 + `/dev/fuse` | ❌ デバイスが無い |

共通して必要なのは「**非特権ユーザーが他 UID 所有のファイルを作れること**」で、
それを可能にするのが user namespace か capability です。**両方落としてある**ので、
ツールを替えても通りません。

## それでも作れるイメージはあります

**`RUN` を実行しない**タイプなら、権限ゼロで作れます。ベースイメージに
レイヤを足して push するだけなので、展開も実行もしないためです。

| 方法 | 用途 |
|---|---|
| [`crane append`](https://github.com/google/go-containerregistry) | 汎用。成果物の tar をベースイメージに載せる |
| [`ko`](https://ko.build) | Go アプリ |
| [`jib`](https://github.com/GoogleContainerTools/jib) | Java アプリ |

流れはこうです:

```
runner 上で普通にビルド      npm ci / go build / mvn package  (ただのプロセス)
        ↓
成果物を tar にまとめる
        ↓
crane append --base node:22-alpine --new_layer app.tar --new_tag <IMAGE>:<tag>
crane mutate <IMAGE>:<tag> --entrypoint "node,index.js"
```

**`apt-get install` のような `RUN` が要るイメージは作れません。** 成果物を
載せるだけで済むアプリ (Go / Java / Node など) が対象です。

## 共通の制約

**ポートの指定が必須です。** Web サービスはポートを 1 つ指定する必要があり
ますが、runner は待ち受けません。**公開 URL は付きますが応答しません**
(害はありませんが、そういうものだと思ってください)。

**ストレージ (PVC) を付けてください。** runner の登録情報とジョブの作業
ディレクトリを置きます。無いと再起動のたびに登録が消えます。

**イメージは自分で用意します。** 公式の runner イメージはどれも root 前提
なので、そのままでは起動しません。各ディレクトリに **uid 1000 で動く
Dockerfile** を置いてあります。

## イメージのビルドはどこでやるか

**この runner ではビルドできない**ので、GitHub.com などのホストランナーで
焼いて ToukaCloud のレジストリへ push してください。設定例は
[`../ci`](../ci) にあります。
