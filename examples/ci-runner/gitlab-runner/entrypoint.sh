#!/bin/bash
# GitLab Runner の起動スクリプト (テスト用途限定)。
#
# 未登録なら登録してから起動します。**設定が PVC 上にあれば 2 回目以降は
# 登録をやり直しません** (毎回登録すると GitLab 側に runner が増え続けます)。
set -eu

CONFIG_DIR="${CONFIG_DIR:-/home/runner/config}"
CONFIG="$CONFIG_DIR/config.toml"
mkdir -p "$CONFIG_DIR" "$CONFIG_DIR/builds"

if [ ! -f "$CONFIG" ]; then
  : "${CI_SERVER_URL:?CI_SERVER_URL が要ります}"
  : "${CI_SERVER_TOKEN:?CI_SERVER_TOKEN が要ります (glrt- で始まる runner authentication token)}"

  echo "[entrypoint] 未登録なので登録します"
  # **executor は shell 固定。** docker executor はコンテナを起動するので
  # この環境では動きません (特権が無い)。
  gitlab-runner register \
    --non-interactive \
    --config "$CONFIG" \
    --url "$CI_SERVER_URL" \
    --token "$CI_SERVER_TOKEN" \
    --executor shell \
    --shell bash \
    --builds-dir "$CONFIG_DIR/builds" \
    --name "${RUNNER_NAME:-toukacloud-test-runner}"
else
  echo "[entrypoint] 既存の設定を使います: $CONFIG"
fi

exec gitlab-runner run --config "$CONFIG" --working-directory "$CONFIG_DIR"
