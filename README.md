# ToukaCloud

[ToukaCloud](https://xaas.max3584.net) のサンプルコードと公開リリースノートです。

このリポジトリは **自動生成されたコピー**です。中身は ToukaCloud 本体の
リポジトリで管理されていて、リリースのたびに同期されます。
直接編集しても次の同期で上書きされます。

## サンプル

| ディレクトリ | 用途 |
|---|---|
| [`examples/web-hello`](examples/web-hello) | **Web サービス**の最小サンプル。公開 URL を持つアプリ |
| [`examples/worker-hello`](examples/worker-hello) | **Bot (worker)** の最小サンプル。依存も環境変数も無し |
| [`examples/worker-webhook-notify`](examples/worker-webhook-notify) | 定期実行して Webhook に通知する Bot |
| [`examples/discord-bot`](examples/discord-bot) | Discord bot |

### Bot の取得元に指定する

Bot は Git リポジトリから直接デプロイできます。作成画面で:

- **リポジトリ URL**: `https://github.com/toukaDC/ToukaCloud`
- **サブディレクトリ**: `examples/worker-hello` (使いたいサンプルのパス)

サブディレクトリを指定すると、**その階層より上のファイルはコンテナに入りません**。

### Web サービスとして使う

`examples/web-hello` の README に、イメージのビルドからレジストリへの push、
CI での自動化までの手順があります。

## リリースノート

[`release-notes/`](release-notes) に版ごとのノートがあります。
運用手順など利用者に関係しない部分は除いてあります。

## サポート

- ドキュメント: https://xaas.max3584.net/document
- 不具合の報告: このリポジトリの Issues
